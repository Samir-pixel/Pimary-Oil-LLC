import { prisma } from '@/lib/prisma';
import { decryptSecret } from '@/lib/crypto';

const MAX_ATTEMPTS = 5;
const DISCOVERED_KEY = 'telegram_discovered_chats';
const OFFSET_KEY = 'telegram_update_offset';

export type DiscoveredTelegramChat = {
  chatId: string;
  title: string;
  username: string;
  seenAt: string;
};

let updateOffset = 0;
let offsetReady = false;
let webhookClearedFor = '';
const repliedChats = new Set<string>();

function sleep(ms: number) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

function computeNextRetry(attempts: number): Date {
  // Экспоненциальная пауза: 1 мин, 5 мин, 15 мин, 60 мин
  const delaysMin = [1, 5, 15, 60, 120];
  const minutes = delaysMin[Math.min(attempts - 1, delaysMin.length - 1)] || 15;
  return new Date(Date.now() + minutes * 60 * 1000);
}

export function parseChatIds(raw: string): string[] {
  return Array.from(
    new Set(
      raw
        .split(/[\n,;]+/)
        .map((s) => s.trim())
        .filter((s) => /^-?\d{4,20}$/.test(s))
    )
  );
}

export async function getTelegramConfig(): Promise<{
  enabled: boolean;
  botToken: string | null;
  tokenSource: 'db' | 'env' | 'none';
  chatIds: string[];
}> {
  const settings = await prisma.siteSetting.findMany({
    where: {
      key: {
        in: ['telegram_enabled', 'telegram_bot_token_enc', 'telegram_chat_ids'],
      },
    },
  });

  const map = new Map(settings.map((s) => [s.key, s.value]));
  const enabled = map.get('telegram_enabled') !== 'false';

  let botToken: string | null = null;
  let tokenSource: 'db' | 'env' | 'none' = 'none';

  const encryptedDbToken = map.get('telegram_bot_token_enc');
  if (encryptedDbToken) {
    try {
      botToken = decryptSecret(encryptedDbToken);
      tokenSource = 'db';
    } catch {
      botToken = null;
    }
  }

  if (!botToken && process.env.TELEGRAM_BOT_TOKEN) {
    botToken = process.env.TELEGRAM_BOT_TOKEN.trim();
    tokenSource = 'env';
  }

  const rawChats = map.get('telegram_chat_ids') || process.env.TELEGRAM_CHAT_IDS || '';
  const chatIds = parseChatIds(rawChats);

  return { enabled, botToken, tokenSource, chatIds };
}

function formatDushanbeTime(date: Date): string {
  try {
    return new Intl.DateTimeFormat('ru-RU', {
      timeZone: 'Asia/Dushanbe',
      day: '2-digit',
      month: '2-digit',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    }).format(date);
  } catch {
    return date.toISOString();
  }
}

export function buildLeadTelegramText(lead: {
  name: string;
  phone: string;
  comment: string | null;
  createdAt: Date;
  items: {
    productName: string;
    variantLabel: string | null;
    quantity: number;
    unitPrice: unknown;
  }[];
}): string {
  const lines: string[] = [
    '🛢 Новая заявка с сайта PRIMARY OIL',
    '',
    `👤 Имя: ${lead.name}`,
    `📞 Телефон: ${lead.phone}`,
    `🕒 Время: ${formatDushanbeTime(lead.createdAt)} (Душанбе)`,
  ];

  if (lead.items.length > 0) {
    lines.push('', '📦 Выбранные товары:');
    for (const item of lead.items) {
      const vol = item.variantLabel ? ` (${item.variantLabel})` : '';
      const pricePart =
        item.unitPrice !== null && item.unitPrice !== undefined
          ? ` — ${Number(item.unitPrice)} TJS`
          : '';
      lines.push(`• ${item.productName}${vol} × ${item.quantity} шт.${pricePart}`);
    }
  }

  if (lead.comment?.trim()) {
    lines.push('', `💬 Комментарий: ${lead.comment.trim()}`);
  }

  return lines.join('\n');
}

async function sendTelegramApiMessage(
  botToken: string,
  chatId: string,
  text: string
): Promise<{ ok: boolean; error?: string }> {
  try {
    const res = await fetch(`https://api.telegram.org/bot${botToken}/sendMessage`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        chat_id: chatId,
        text,
      }),
      signal: AbortSignal.timeout(6500),
    });

    const data = (await res.json().catch(() => ({}))) as {
      ok?: boolean;
      description?: string;
    };

    if (!res.ok || !data.ok) {
      return {
        ok: false,
        error: data.description || `HTTP ${res.status}`,
      };
    }

    return { ok: true };
  } catch (err) {
    return {
      ok: false,
      error: err instanceof Error ? err.message : 'Сетевая ошибка соединения с Telegram',
    };
  }
}

export async function telegramApi(
  method: string,
  body: Record<string, unknown>
): Promise<{ ok: boolean; description?: string; result?: unknown }> {
  const config = await getTelegramConfig();
  if (!config.botToken) return { ok: false, description: 'Нет токена бота' };
  try {
    const res = await fetch(`https://api.telegram.org/bot${config.botToken}/${method}`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(body),
      signal: AbortSignal.timeout(12000),
    });
    const data = (await res.json().catch(() => ({}))) as {
      ok?: boolean;
      description?: string;
      result?: unknown;
    };
    return { ok: Boolean(data.ok), description: data.description, result: data.result };
  } catch (err) {
    return { ok: false, description: err instanceof Error ? err.message : 'Сетевая ошибка' };
  }
}

/**
 * Отправляет уведомления по новой заявке всем получателям и сохраняет статус в NotificationLog.
 * Никогда не выбрасывает исключение наружу, чтобы заявка всегда оставалась сохранённой.
 */
export async function dispatchLeadTelegramNotifications(leadId: string): Promise<void> {
  try {
    const lead = await prisma.lead.findUnique({
      where: { id: leadId },
      include: { items: true, notifications: true },
    });
    if (!lead) return;

    const config = await getTelegramConfig();
    if (!config.enabled || config.chatIds.length === 0) {
      return;
    }

    const messageText = buildLeadTelegramText(lead);

    for (const chatId of config.chatIds) {
      let log = lead.notifications.find((n) => n.recipientChatId === chatId);
      if (!log) {
        log = await prisma.notificationLog.create({
          data: {
            leadId: lead.id,
            channel: 'TELEGRAM',
            recipientChatId: chatId,
            status: 'PENDING',
            attempts: 0,
          },
        });
      }

      if (log.status === 'SENT') continue;

      if (!config.botToken) {
        const nextAttempts = log.attempts + 1;
        await prisma.notificationLog.update({
          where: { id: log.id },
          data: {
            status: 'FAILED',
            attempts: nextAttempts,
            lastError: 'Не указан токен Telegram-бота',
            nextRetryAt: nextAttempts < MAX_ATTEMPTS ? computeNextRetry(nextAttempts) : null,
          },
        });
        continue;
      }

      const sendResult = await sendTelegramApiMessage(config.botToken, chatId, messageText);
      const nextAttempts = log.attempts + 1;

      if (sendResult.ok) {
        await prisma.notificationLog.update({
          where: { id: log.id },
          data: {
            status: 'SENT',
            attempts: nextAttempts,
            sentAt: new Date(),
            lastError: null,
            nextRetryAt: null,
          },
        });
      } else {
        await prisma.notificationLog.update({
          where: { id: log.id },
          data: {
            status: 'FAILED',
            attempts: nextAttempts,
            lastError: sendResult.error || 'Ошибка отправки',
            nextRetryAt: nextAttempts < MAX_ATTEMPTS ? computeNextRetry(nextAttempts) : null,
          },
        });
      }
    }
  } catch (err) {
    console.error('Ошибка отправки Telegram-уведомления:', err);
  }
}

/**
 * Повторяет отправку недоставленных уведомлений (автоматически по расписанию или вручную из админки).
 */
export async function retryFailedTelegramNotifications(options?: {
  leadId?: string;
  forceNow?: boolean;
}): Promise<{ retried: number; sent: number; failed: number }> {
  const config = await getTelegramConfig();
  if (!config.botToken) {
    return { retried: 0, sent: 0, failed: 0 };
  }

  const pendingLogs = await prisma.notificationLog.findMany({
    where: {
      status: { in: ['FAILED', 'PENDING'] },
      ...(options?.leadId ? { leadId: options.leadId } : {}),
      ...(options?.forceNow
        ? {}
        : {
            attempts: { lt: MAX_ATTEMPTS },
            OR: [{ nextRetryAt: null }, { nextRetryAt: { lte: new Date() } }],
          }),
    },
    include: {
      lead: {
        include: { items: true },
      },
    },
    take: 25,
  });

  let sent = 0;
  let failed = 0;

  for (const log of pendingLogs) {
    if (!log.lead) continue;
    const text = buildLeadTelegramText(log.lead);
    const res = await sendTelegramApiMessage(config.botToken, log.recipientChatId, text);
    const nextAttempts = log.attempts + 1;

    if (res.ok) {
      sent += 1;
      await prisma.notificationLog.update({
        where: { id: log.id },
        data: {
          status: 'SENT',
          attempts: nextAttempts,
          sentAt: new Date(),
          lastError: null,
          nextRetryAt: null,
        },
      });
    } else {
      failed += 1;
      await prisma.notificationLog.update({
        where: { id: log.id },
        data: {
          status: 'FAILED',
          attempts: nextAttempts,
          lastError: res.error || 'Ошибка повторной отправки',
          nextRetryAt: nextAttempts < MAX_ATTEMPTS ? computeNextRetry(nextAttempts) : null,
        },
      });
    }
  }

  return { retried: pendingLogs.length, sent, failed };
}

export async function sendTestTelegramBroadcast(
  customChatIds?: string[]
): Promise<{
  ok: boolean;
  error?: string;
  results?: { chatId: string; ok: boolean; error?: string }[];
}> {
  const config = await getTelegramConfig();
  if (!config.botToken) {
    return {
      ok: false,
      error: 'Сначала сохраните токен Telegram-бота (или укажите TELEGRAM_BOT_TOKEN в .env)',
    };
  }

  const targets = customChatIds && customChatIds.length > 0 ? customChatIds : config.chatIds;
  if (targets.length === 0) {
    return {
      ok: false,
      error: 'Укажите хотя бы один числовой Chat ID получателя',
    };
  }

  const text = [
    '✅ Тестовое сообщение PRIMARY OIL L.L.C.',
    '',
    'Связь сайта с Telegram успешно настроена!',
    `Время проверки: ${formatDushanbeTime(new Date())} (Душанбе)`,
  ].join('\n');

  const results: { chatId: string; ok: boolean; error?: string }[] = [];
  for (const chatId of targets) {
    const res = await sendTelegramApiMessage(config.botToken, chatId, text);
    results.push({ chatId, ok: res.ok, error: res.error });

    await prisma.notificationLog.create({
      data: {
        leadId: null,
        channel: 'TELEGRAM_TEST',
        recipientChatId: chatId,
        status: res.ok ? 'SENT' : 'FAILED',
        attempts: 1,
        sentAt: res.ok ? new Date() : null,
        lastError: res.error || null,
      },
    });
  }

  return {
    ok: results.every((r) => r.ok),
    results,
    error: results.every((r) => r.ok)
      ? undefined
      : 'Не удалось доставить сообщение одному или нескольким получателям. Проверьте Chat ID и убедитесь, что получатель нажал /start у бота.',
  };
}

export async function listDiscoveredChats(): Promise<DiscoveredTelegramChat[]> {
  const row = await prisma.siteSetting.findUnique({ where: { key: DISCOVERED_KEY } });
  if (!row?.value) return [];
  try {
    const parsed = JSON.parse(row.value) as DiscoveredTelegramChat[];
    if (!Array.isArray(parsed)) return [];
    return parsed.filter((item) => item && /^-?\d{4,20}$/.test(String(item.chatId)));
  } catch {
    return [];
  }
}

async function rememberDiscoveredChat(chat: DiscoveredTelegramChat) {
  const current = await listDiscoveredChats();
  const next = [chat, ...current.filter((item) => item.chatId !== chat.chatId)].slice(0, 30);
  await prisma.siteSetting.upsert({
    where: { key: DISCOVERED_KEY },
    update: { value: JSON.stringify(next), group: 'telegram' },
    create: { key: DISCOVERED_KEY, value: JSON.stringify(next), group: 'telegram' },
  });
}

async function persistUpdateOffset(nextOffset: number) {
  updateOffset = nextOffset;
  await prisma.siteSetting.upsert({
    where: { key: OFFSET_KEY },
    update: { value: String(nextOffset), group: 'telegram' },
    create: { key: OFFSET_KEY, value: String(nextOffset), group: 'telegram' },
  });
}

/**
 * Слушает бота. /start открывает кнопки склада, /id показывает Chat ID.
 * Обычный текст не повторяет приветствие: номер принимается только после «В заявку».
 * Один вызов либо ждёт обновления до 20 секунд, либо делает паузу, если токена нет.
 */
export async function pollTelegramUpdatesOnce(): Promise<void> {
  const config = await getTelegramConfig();
  if (!config.enabled || !config.botToken) {
    await sleep(15000);
    return;
  }

  const token = config.botToken;

  if (webhookClearedFor !== token) {
    await fetch(`https://api.telegram.org/bot${token}/deleteWebhook`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ drop_pending_updates: false }),
      signal: AbortSignal.timeout(8000),
    }).catch(() => undefined);
    await telegramApi('setMyCommands', {
      commands: [
        { command: 'start', description: 'Витрина склада и заявка' },
        { command: 'id', description: 'Показать Chat ID' },
      ],
    });
    webhookClearedFor = token;
  }

  if (!offsetReady) {
    const row = await prisma.siteSetting.findUnique({ where: { key: OFFSET_KEY } });
    const saved = Number(row?.value || 0);
    updateOffset = Number.isFinite(saved) && saved > 0 ? saved : 0;
    offsetReady = true;
  }

  const res = await fetch(`https://api.telegram.org/bot${token}/getUpdates`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      timeout: 20,
      offset: updateOffset || undefined,
      allowed_updates: ['message', 'callback_query', 'widget_query', 'shared_widget_query'],
    }),
    signal: AbortSignal.timeout(28000),
  });

  const data = (await res.json().catch(() => ({}))) as {
    ok?: boolean;
    result?: Array<{
      update_id: number;
      message?: {
        text?: string;
        chat?: {
          id?: number;
          type?: string;
          title?: string;
          username?: string;
          first_name?: string;
          last_name?: string;
        };
        from?: {
          first_name?: string;
          last_name?: string;
          username?: string;
        };
      };
      callback_query?: {
        id: string;
        data?: string;
        from?: { first_name?: string; last_name?: string; username?: string };
        message?: {
          message_id?: number;
          chat?: { id?: number; type?: string; title?: string; username?: string; first_name?: string; last_name?: string };
        };
      };
      widget_query?: {
        id: string;
        data?: string;
        chat?: { id?: number };
        message_id?: number;
        from?: { first_name?: string; last_name?: string; username?: string };
      };
      shared_widget_query?: { id: string };
    }>;
  };

  if (!res.ok || !data.ok || !Array.isArray(data.result)) return;

  const { handleShelfCallback, handleWidgetQuery, isWaitingForPhone, sendShelfKeyboard, takePhoneForLead } =
    await import('./telegram-widget');

  for (const update of data.result) {
    const nextOffset = update.update_id + 1;
    await persistUpdateOffset(nextOffset);

    if (update.callback_query?.id) {
      const callbackChat = update.callback_query.message?.chat;
      if (callbackChat && typeof callbackChat.id === 'number') {
        const from = update.callback_query.from;
        await rememberDiscoveredChat({
          chatId: String(callbackChat.id),
          title:
            callbackChat.title ||
            [from?.first_name, from?.last_name].filter(Boolean).join(' ') ||
            'Telegram',
          username: from?.username || callbackChat.username || '',
          seenAt: new Date().toISOString(),
        });
      }
      await handleShelfCallback(update.callback_query);
      continue;
    }

    if (update.widget_query?.id) {
      await handleWidgetQuery(update.widget_query);
      continue;
    }
    if (update.shared_widget_query?.id) {
      await telegramApi('answerWidgetQuery', {
        widget_query_id: update.shared_widget_query.id,
        data: 'Откройте бота Primary Oil и нажмите Запустить.',
      });
      continue;
    }

    const message = update.message;
    const chat = message?.chat;
    if (!chat || typeof chat.id !== 'number') continue;

    const text = (message.text || '').trim();
    const command = text.split(/\s+/)[0]?.split('@')[0]?.toLowerCase() || '';
    const isPrivate = chat.type === 'private';
    const isCommand = command === '/start' || command === '/id';
    if (!isCommand && !isPrivate) continue;
    if (!isCommand && !text) continue;

    const person = message.from;
    const title =
      chat.title ||
      [person?.first_name || chat.first_name, person?.last_name || chat.last_name]
        .filter(Boolean)
        .join(' ') ||
      'Telegram';
    const username = person?.username || chat.username || '';
    const chatId = String(chat.id);

    await rememberDiscoveredChat({
      chatId,
      title,
      username,
      seenAt: new Date().toISOString(),
    });

    if (command === '/id') {
      await sendTelegramApiMessage(token, chatId, `Ваш Chat ID: ${chatId}`);
      continue;
    }

    if (command === '/start') {
      await sendShelfKeyboard(
        chatId,
        'Primary Oil, склад в Душанбе. Выберите позицию, нажмите «В заявку» и пришлите телефон.'
      );
      continue;
    }

    if (!isPrivate || !text) continue;
    if (await takePhoneForLead(chatId, text, person)) continue;

    if (isWaitingForPhone(chatId)) {
      await sendTelegramApiMessage(
        token,
        chatId,
        'Нужен номер телефона, например +992 918 61 35 00.'
      );
      continue;
    }

    if (repliedChats.has(chatId)) continue;
    repliedChats.add(chatId);
    await sendTelegramApiMessage(token, chatId, 'Чтобы выбрать позицию, напишите /start.');
  }
}

export function startTelegramBotLoop() {
  const globalRef = globalThis as unknown as { __tgBotLoopStarted?: boolean };
  if (globalRef.__tgBotLoopStarted) return;
  globalRef.__tgBotLoopStarted = true;

  const run = async () => {
    for (;;) {
      try {
        await pollTelegramUpdatesOnce();
      } catch {
        await sleep(5000);
      }
    }
  };

  void run();
}
