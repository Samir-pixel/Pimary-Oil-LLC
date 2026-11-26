import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import { prisma } from '@/lib/prisma';
import { requireAdminApi } from '@/lib/require-admin';
import { encryptSecret } from '@/lib/crypto';
import {
  getTelegramConfig,
  listDiscoveredChats,
  parseChatIds,
  retryFailedTelegramNotifications,
  sendTestTelegramBroadcast,
} from '@/lib/telegram';

export const dynamic = 'force-dynamic';

export async function GET() {
  const authCheck = await requireAdminApi();
  if (!authCheck.authorized) return authCheck.response;

  const [config, logs, rawChatsSetting, discovered] = await Promise.all([
    getTelegramConfig(),
    prisma.notificationLog.findMany({
      orderBy: { createdAt: 'desc' },
      take: 25,
      include: {
        lead: { select: { id: true, name: true, phone: true } },
      },
    }),
    prisma.siteSetting.findUnique({ where: { key: 'telegram_chat_ids' } }),
    listDiscoveredChats(),
  ]);

  // ВАЖНО: токен бота НИКОГДА не передаётся на клиент
  return NextResponse.json({
    enabled: config.enabled,
    hasToken: Boolean(config.botToken),
    tokenSource: config.tokenSource,
    chatIdsText: rawChatsSetting?.value || config.chatIds.join('\n'),
    parsedChatIds: config.chatIds,
    logs,
    discoveredChats: discovered.filter((chat) => !config.chatIds.includes(chat.chatId)),
  });
}

const saveTelegramSchema = z.object({
  enabled: z.boolean(),
  newBotToken: z.string().trim().max(200).optional(),
  clearSavedToken: z.boolean().optional(),
  chatIdsText: z.string().max(2000),
});

export async function PUT(req: NextRequest) {
  const authCheck = await requireAdminApi();
  if (!authCheck.authorized) return authCheck.response;

  const parsed = saveTelegramSchema.safeParse(await req.json());
  if (!parsed.success) {
    return NextResponse.json(
      { error: 'Проверьте правильность заполнения настроек Telegram' },
      { status: 400 }
    );
  }

  const { enabled, newBotToken, clearSavedToken, chatIdsText } = parsed.data;
  const validIds = parseChatIds(chatIdsText);

  await prisma.siteSetting.upsert({
    where: { key: 'telegram_enabled' },
    update: { value: enabled ? 'true' : 'false', group: 'telegram' },
    create: { key: 'telegram_enabled', value: enabled ? 'true' : 'false', group: 'telegram' },
  });

  await prisma.siteSetting.upsert({
    where: { key: 'telegram_chat_ids' },
    update: { value: validIds.join('\n'), group: 'telegram' },
    create: { key: 'telegram_chat_ids', value: validIds.join('\n'), group: 'telegram' },
  });

  if (clearSavedToken) {
    await prisma.siteSetting.deleteMany({
      where: { key: 'telegram_bot_token_enc' },
    });
  } else if (newBotToken && newBotToken.length > 10) {
    if (!/^\d{5,}:[A-Za-z0-9_-]{20,}$/.test(newBotToken)) {
      return NextResponse.json(
        { error: 'Формат токена не похож на токен @BotFather (пример: 123456789:AAH...)' },
        { status: 400 }
      );
    }
    const encrypted = encryptSecret(newBotToken);
    await prisma.siteSetting.upsert({
      where: { key: 'telegram_bot_token_enc' },
      update: { value: encrypted, group: 'telegram' },
      create: { key: 'telegram_bot_token_enc', value: encrypted, group: 'telegram' },
    });
  }

  return NextResponse.json({
    ok: true,
    parsedChatIds: validIds,
  });
}

export async function POST(req: NextRequest) {
  const authCheck = await requireAdminApi();
  if (!authCheck.authorized) return authCheck.response;

  const body = await req.json().catch(() => ({}));

  if (body.action === 'sendTest') {
    const customIds =
      typeof body.chatIdsText === 'string' ? parseChatIds(body.chatIdsText) : undefined;
    const result = await sendTestTelegramBroadcast(customIds);
    return NextResponse.json(result, { status: result.ok ? 200 : 400 });
  }

  if (body.action === 'retryFailed') {
    const stats = await retryFailedTelegramNotifications({ forceNow: true });
    return NextResponse.json({ ok: true, ...stats });
  }

  if (body.action === 'addDiscovered' && typeof body.chatId === 'string') {
    const chatId = body.chatId.trim();
    if (!/^-?\d{4,20}$/.test(chatId)) {
      return NextResponse.json({ error: 'Некорректный Chat ID' }, { status: 400 });
    }
    const current = await prisma.siteSetting.findUnique({ where: { key: 'telegram_chat_ids' } });
    const ids = parseChatIds(current?.value || '');
    if (!ids.includes(chatId)) ids.push(chatId);
    const chatIdsText = ids.join('\n');
    await prisma.siteSetting.upsert({
      where: { key: 'telegram_chat_ids' },
      update: { value: chatIdsText, group: 'telegram' },
      create: { key: 'telegram_chat_ids', value: chatIdsText, group: 'telegram' },
    });
    return NextResponse.json({ ok: true, chatIdsText });
  }

  if (body.action === 'retryLead' && typeof body.leadId === 'string') {
    const stats = await retryFailedTelegramNotifications({
      leadId: body.leadId,
      forceNow: true,
    });
    return NextResponse.json({ ok: true, ...stats });
  }

  return NextResponse.json({ error: 'Неизвестное действие' }, { status: 400 });
}
