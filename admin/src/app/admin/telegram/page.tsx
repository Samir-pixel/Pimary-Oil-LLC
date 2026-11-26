'use client';

import { useEffect, useState } from 'react';
import {
  Send,
  CheckCircle2,
  AlertCircle,
  RefreshCw,
  ShieldCheck,
  Check,
} from 'lucide-react';
import { ru } from '@/i18n';

interface NotificationLogItem {
  id: string;
  channel: string;
  recipientChatId: string;
  status: 'PENDING' | 'SENT' | 'FAILED';
  attempts: number;
  lastError: string | null;
  createdAt: string;
  lead?: { id: string; name: string; phone: string } | null;
}

interface DiscoveredChat {
  chatId: string;
  title: string;
  username: string;
  seenAt: string;
}

export default function AdminTelegramPage() {
  const [enabled, setEnabled] = useState(true);
  const [hasToken, setHasToken] = useState(false);
  const [tokenSource, setTokenSource] = useState<'db' | 'env' | 'none'>('none');
  const [newBotToken, setNewBotToken] = useState('');
  const [chatIdsText, setChatIdsText] = useState('');
  const [logs, setLogs] = useState<NotificationLogItem[]>([]);
  const [discovered, setDiscovered] = useState<DiscoveredChat[]>([]);
  const [addingId, setAddingId] = useState<string | null>(null);

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [testing, setTesting] = useState(false);
  const [retrying, setRetrying] = useState(false);
  const [message, setMessage] = useState<{ type: 'ok' | 'err'; text: string } | null>(null);

  async function loadConfig() {
    setLoading(true);
    try {
      const res = await fetch('/api/admin/telegram', { cache: 'no-store' });
      if (res.ok) {
        const data = await res.json();
        setEnabled(Boolean(data.enabled));
        setHasToken(Boolean(data.hasToken));
        setTokenSource(data.tokenSource || 'none');
        setChatIdsText(data.chatIdsText || '');
        setLogs(data.logs || []);
        setDiscovered(data.discoveredChats || []);
      }
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadConfig();
  }, []);

  async function handleSave(e: React.FormEvent) {
    e.preventDefault();
    setMessage(null);
    setSaving(true);
    try {
      const res = await fetch('/api/admin/telegram', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          enabled,
          newBotToken: newBotToken.trim() || undefined,
          chatIdsText,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setMessage({ type: 'err', text: data.error || ru.common.genericError });
        return;
      }
      setNewBotToken('');
      setMessage({ type: 'ok', text: ru.common.saved });
      await loadConfig();
    } finally {
      setSaving(false);
    }
  }

  async function handleSendTest() {
    setMessage(null);
    setTesting(true);
    try {
      // Если введён новый токен или новые chat_id — сначала сохраним их
      if (newBotToken.trim()) {
        const saveRes = await fetch('/api/admin/telegram', {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            enabled,
            newBotToken: newBotToken.trim(),
            chatIdsText,
          }),
        });
        if (!saveRes.ok) {
          const saveErr = await saveRes.json();
          setMessage({ type: 'err', text: saveErr.error || ru.common.genericError });
          return;
        }
        setNewBotToken('');
      }

      const res = await fetch('/api/admin/telegram', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action: 'sendTest', chatIdsText }),
      });
      const data = await res.json();
      if (!res.ok || !data.ok) {
        setMessage({ type: 'err', text: data.error || 'Не удалось отправить тестовое сообщение' });
      } else {
        setMessage({
          type: 'ok',
          text: 'Тестовое сообщение успешно отправлено всем получателям!',
        });
      }
      await loadConfig();
    } finally {
      setTesting(false);
    }
  }

  async function handleAddDiscovered(chatId: string) {
    setMessage(null);
    setAddingId(chatId);
    try {
      const res = await fetch('/api/admin/telegram', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action: 'addDiscovered', chatId }),
      });
      const data = await res.json();
      if (!res.ok) {
        setMessage({ type: 'err', text: data.error || ru.common.genericError });
        return;
      }
      setChatIdsText(data.chatIdsText || chatIdsText);
      setMessage({ type: 'ok', text: 'Получатель добавлен. Можно отправить тестовое сообщение.' });
      await loadConfig();
    } finally {
      setAddingId(null);
    }
  }

  async function handleRetryFailed() {
    setMessage(null);
    setRetrying(true);
    try {
      const res = await fetch('/api/admin/telegram', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action: 'retryFailed' }),
      });
      const data = await res.json();
      if (res.ok) {
        setMessage({
          type: 'ok',
          text: `Повторная отправка выполнена: доставлено ${data.sent}, ошибок ${data.failed}`,
        });
        await loadConfig();
      }
    } finally {
      setRetrying(false);
    }
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="heading-industrial text-2xl sm:text-3xl font-bold">
          {ru.telegram.title}
        </h1>
        <p className="mt-1 text-sm text-slate-600">{ru.telegram.subtitle}</p>
      </div>

      {message && (
        <div
          className={`flex items-start gap-2.5 rounded-xl border p-4 text-sm ${
            message.type === 'ok'
              ? 'border-emerald-200 bg-emerald-50 text-emerald-900'
              : 'border-red-200 bg-red-50 text-red-800'
          }`}
        >
          {message.type === 'ok' ? (
            <CheckCircle2 className="h-5 w-5 shrink-0 text-emerald-600 mt-0.5" />
          ) : (
            <AlertCircle className="h-5 w-5 shrink-0 text-red-600 mt-0.5" />
          )}
          <span>{message.text}</span>
        </div>
      )}

      {loading ? (
        <div className="card-panel p-8 text-center text-slate-500">{ru.common.loading}</div>
      ) : (
        <>
          <form onSubmit={handleSave} className="card-panel p-4 sm:p-6 space-y-5">
            <label className="flex items-center justify-between gap-3 rounded-xl border border-slate-200 bg-slate-50 p-3.5 cursor-pointer">
              <div>
                <div className="font-semibold text-sm text-slate-900">
                  {ru.telegram.enabledLabel}
                </div>
                <div className="text-xs text-slate-500">
                  Даже если Telegram временно недоступен, все заявки всегда сохраняются в базе данных
                </div>
              </div>
              <input
                type="checkbox"
                checked={enabled}
                onChange={(e) => setEnabled(e.target.checked)}
                className="h-6 w-6 accent-amber-500 rounded shrink-0"
              />
            </label>

            <div>
              <div className="flex items-center justify-between gap-2 mb-1">
                <label className="text-sm font-semibold text-slate-800">
                  {ru.telegram.tokenLabel}
                </label>
                {hasToken && (
                  <span className="inline-flex items-center gap-1 rounded-full bg-emerald-100 px-2.5 py-0.5 text-xs font-semibold text-emerald-800">
                    <ShieldCheck className="h-3.5 w-3.5" />
                    {tokenSource === 'env' ? 'Задан в .env' : 'Зашифрован в базе'}
                  </span>
                )}
              </div>
              <p className="text-xs text-slate-500 mb-2">{ru.telegram.tokenHint}</p>
              <input
                type="password"
                autoComplete="new-password"
                value={newBotToken}
                onChange={(e) => setNewBotToken(e.target.value)}
                placeholder={
                  hasToken
                    ? ru.telegram.tokenPlaceholderSaved
                    : ru.telegram.tokenPlaceholderEmpty
                }
                className="input-field"
              />
            </div>

            <div>
              <label className="block text-sm font-semibold text-slate-800 mb-1">
                {ru.telegram.chatIdsLabel}
              </label>
              <p className="text-xs text-slate-500 mb-2">{ru.telegram.chatIdsHint}</p>
              <textarea
                rows={4}
                value={chatIdsText}
                onChange={(e) => setChatIdsText(e.target.value)}
                placeholder={ru.telegram.chatIdsPlaceholder}
                className="input-field py-2.5 font-mono text-sm"
              />
            </div>

            {/* Короткая памятка для владельца */}
            <div className="rounded-xl bg-amber-50/80 border border-amber-200 p-3.5 text-xs text-slate-700 space-y-1">
              <div className="font-bold text-slate-900">Как подключить за 1 минуту:</div>
              <div>1. Откройте в Telegram бота <strong>@BotFather</strong> → отправьте команду <code>/newbot</code> и вставьте токен выше, затем сохраните настройки.</div>
              <div>2. Откройте своего бота и нажмите <strong>Запустить</strong>. Появится список позиций. Chat ID показывает команда <code>/id</code>.</div>
              <div>3. Этот чат появится в списке ниже — нажмите <strong>Добавить</strong>, затем «Отправить тестовое сообщение».</div>
            </div>

            {discovered.length > 0 && (
              <div className="rounded-xl border border-slate-200 p-3.5 space-y-2">
                <div className="text-sm font-semibold text-slate-900">Написали боту</div>
                <p className="text-xs text-slate-500">
                  Эти чаты ещё не получают заявки. Добавьте только своих менеджеров.
                </p>
                <div className="space-y-2">
                  {discovered.map((chat) => (
                    <div key={chat.chatId} className="flex items-center justify-between gap-3">
                      <div className="min-w-0">
                        <div className="text-sm font-medium text-slate-900 truncate">
                          {chat.title}
                          {chat.username ? ` · @${chat.username}` : ''}
                        </div>
                        <div className="text-xs text-slate-500 font-mono">{chat.chatId}</div>
                      </div>
                      <button
                        type="button"
                        className="btn-secondary shrink-0"
                        disabled={addingId === chat.chatId}
                        onClick={() => handleAddDiscovered(chat.chatId)}
                      >
                        {addingId === chat.chatId ? 'Добавляем...' : 'Добавить'}
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            )}

            <div className="flex flex-col sm:flex-row flex-wrap gap-2.5 pt-1">
              <button type="submit" disabled={saving} className="btn-gold">
                <Check className="h-4 w-4" aria-hidden="true" />
                <span>{saving ? ru.common.saving : 'Сохранить настройки Telegram'}</span>
              </button>

              <button
                type="button"
                disabled={testing}
                onClick={handleSendTest}
                className="btn-secondary"
              >
                <Send className="h-4 w-4 text-brand-navy" aria-hidden="true" />
                <span>
                  {testing ? ru.telegram.sendingTest : ru.telegram.sendTestButton}
                </span>
              </button>

              <button
                type="button"
                disabled={retrying}
                onClick={handleRetryFailed}
                className="btn-secondary"
              >
                <RefreshCw className="h-4 w-4 text-brand-goldDark" aria-hidden="true" />
                <span>{ru.telegram.retryFailedButton}</span>
              </button>
            </div>
          </form>

          {/* Журнал доставки уведомлений */}
          <section className="card-panel overflow-hidden">
            <div className="border-b border-slate-200 px-4 py-3.5 sm:px-5">
              <h2 className="font-bold text-slate-900">{ru.telegram.logsTitle}</h2>
            </div>

            {logs.length === 0 ? (
              <div className="p-6 text-center text-sm text-slate-500">
                Отправленных уведомлений пока нет.
              </div>
            ) : (
              <div className="divide-y divide-slate-100">
                {logs.map((log) => (
                  <div
                    key={log.id}
                    className="p-4 sm:px-5 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-sm"
                  >
                    <div className="space-y-0.5">
                      <div className="font-medium text-slate-900">
                        Получатель: <code className="text-xs bg-slate-100 px-1.5 py-0.5 rounded">{log.recipientChatId}</code>
                        {log.lead && (
                          <span className="ml-2 text-slate-600">
                            — заявка от {log.lead.name} ({log.lead.phone})
                          </span>
                        )}
                      </div>
                      {log.lastError && (
                        <div className="text-xs text-red-600">Причина: {log.lastError}</div>
                      )}
                    </div>

                    <div className="flex items-center gap-3 text-xs shrink-0">
                      <span className="text-slate-400">Попыток: {log.attempts}</span>
                      {log.status === 'SENT' ? (
                        <span className="rounded-full bg-emerald-100 px-2.5 py-1 font-semibold text-emerald-800">
                          {ru.telegram.statusSent}
                        </span>
                      ) : log.status === 'FAILED' ? (
                        <span className="rounded-full bg-red-100 px-2.5 py-1 font-semibold text-red-800">
                          {ru.telegram.statusFailed}
                        </span>
                      ) : (
                        <span className="rounded-full bg-amber-100 px-2.5 py-1 font-semibold text-amber-800">
                          {ru.telegram.statusPending}
                        </span>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </section>
        </>
      )}
    </div>
  );
}
