'use client';

import { useCallback, useEffect, useState } from 'react';
import {
  Search,
  Download,
  Phone,
  CheckCheck,
  RefreshCw,
  Check,
  Send,
  AlertCircle,
} from 'lucide-react';
import { ru } from '@/i18n';

type LeadStatusKey = 'NEW' | 'IN_PROGRESS' | 'COMPLETED' | 'CANCELLED';

interface LeadNotification {
  id: string;
  recipientChatId: string;
  status: 'PENDING' | 'SENT' | 'FAILED';
  attempts: number;
  lastError: string | null;
}

interface LeadRow {
  id: string;
  name: string;
  phone: string;
  comment: string | null;
  status: LeadStatusKey;
  managerNote: string | null;
  isViewed: boolean;
  createdAt: string;
  items: {
    id: string;
    productName: string;
    variantLabel: string | null;
    unitPrice: number | null;
    quantity: number;
  }[];
  notifications: LeadNotification[];
}

export default function AdminLeadsPage() {
  const [leads, setLeads] = useState<LeadRow[]>([]);
  const [loading, setLoading] = useState(true);

  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [dateFrom, setDateFrom] = useState('');
  const [dateTo, setDateTo] = useState('');
  const [sort, setSort] = useState<'newest' | 'oldest'>('newest');

  const [noteDrafts, setNoteDrafts] = useState<Record<string, string>>({});
  const [savingId, setSavingId] = useState<string | null>(null);
  const [savedNoteId, setSavedNoteId] = useState<string | null>(null);
  const [retryingLeadId, setRetryingLeadId] = useState<string | null>(null);

  const buildQueryString = useCallback(
    (extra?: Record<string, string>) => {
      const qs = new URLSearchParams();
      if (search.trim()) qs.set('q', search.trim());
      if (statusFilter) qs.set('status', statusFilter);
      if (dateFrom) qs.set('dateFrom', dateFrom);
      if (dateTo) qs.set('dateTo', dateTo);
      qs.set('sort', sort);
      if (extra) {
        for (const [k, v] of Object.entries(extra)) {
          qs.set(k, v);
        }
      }
      return qs.toString();
    },
    [search, statusFilter, dateFrom, dateTo, sort]
  );

  const loadLeads = useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetch(`/api/admin/leads?${buildQueryString()}`, {
        cache: 'no-store',
      });
      if (res.ok) {
        const data = await res.json();
        const items: LeadRow[] = data.items || [];
        setLeads(items);
        setNoteDrafts((prev) => {
          const next = { ...prev };
          for (const item of items) {
            if (next[item.id] === undefined) {
              next[item.id] = item.managerNote || '';
            }
          }
          return next;
        });
        window.dispatchEvent(new Event('leads-updated'));
      }
    } finally {
      setLoading(false);
    }
  }, [buildQueryString]);

  useEffect(() => {
    const timer = setTimeout(loadLeads, 200);
    return () => clearTimeout(timer);
  }, [loadLeads]);

  async function handleStatusChange(leadId: string, nextStatus: LeadStatusKey) {
    setSavingId(leadId);
    setLeads((prev) =>
      prev.map((l) =>
        l.id === leadId ? { ...l, status: nextStatus, isViewed: true } : l
      )
    );
    try {
      await fetch(`/api/admin/leads/${leadId}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status: nextStatus }),
      });
      window.dispatchEvent(new Event('leads-updated'));
    } finally {
      setSavingId(null);
    }
  }

  async function handleSaveNote(leadId: string) {
    setSavingId(leadId);
    try {
      const note = noteDrafts[leadId] ?? '';
      const res = await fetch(`/api/admin/leads/${leadId}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ managerNote: note }),
      });
      if (res.ok) {
        setLeads((prev) =>
          prev.map((l) =>
            l.id === leadId ? { ...l, managerNote: note, isViewed: true } : l
          )
        );
        setSavedNoteId(leadId);
        setTimeout(() => setSavedNoteId((curr) => (curr === leadId ? null : curr)), 2000);
        window.dispatchEvent(new Event('leads-updated'));
      }
    } finally {
      setSavingId(null);
    }
  }

  async function handleMarkViewed(leadId: string) {
    setLeads((prev) =>
      prev.map((l) => (l.id === leadId ? { ...l, isViewed: true } : l))
    );
    await fetch(`/api/admin/leads/${leadId}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ isViewed: true }),
    });
    window.dispatchEvent(new Event('leads-updated'));
  }

  async function handleMarkAllViewed() {
    await fetch('/api/admin/leads', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ action: 'markAllViewed' }),
    });
    setLeads((prev) => prev.map((l) => ({ ...l, isViewed: true })));
    window.dispatchEvent(new Event('leads-updated'));
  }

  async function handleRetryTelegram(leadId: string) {
    setRetryingLeadId(leadId);
    try {
      await fetch('/api/admin/telegram', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action: 'retryLead', leadId }),
      });
      await loadLeads();
    } finally {
      setRetryingLeadId(null);
    }
  }

  const statusBadgeStyles: Record<LeadStatusKey, string> = {
    NEW: 'bg-amber-100 text-amber-950 border-amber-300',
    IN_PROGRESS: 'bg-sky-100 text-sky-950 border-sky-300',
    COMPLETED: 'bg-emerald-100 text-emerald-950 border-emerald-300',
    CANCELLED: 'bg-slate-100 text-slate-600 border-slate-300',
  };

  const hasUnviewed = leads.some((l) => !l.isViewed);

  return (
    <div className="space-y-5">
      {/* Шапка раздела */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="heading-industrial text-2xl sm:text-3xl font-bold">
            {ru.leads.title}
          </h1>
          <p className="mt-1 text-sm text-slate-600">{ru.leads.subtitle}</p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {hasUnviewed && (
            <button
              type="button"
              onClick={handleMarkAllViewed}
              className="btn-secondary text-xs sm:text-sm"
            >
              <CheckCheck className="h-4 w-4 text-emerald-700" aria-hidden="true" />
              <span>{ru.leads.markAllViewed}</span>
            </button>
          )}
          <a
            href={`/api/admin/leads?${buildQueryString({ format: 'csv' })}`}
            className="btn-gold text-xs sm:text-sm"
          >
            <Download className="h-4 w-4" aria-hidden="true" />
            <span>{ru.leads.exportCsv}</span>
          </a>
        </div>
      </div>

      {/* Фильтры, поиск, даты и сортировка */}
      <div className="card-panel p-3.5 sm:p-4 space-y-3">
        <div className="relative">
          <Search className="pointer-events-none absolute left-3.5 top-3.5 h-5 w-5 text-slate-400" />
          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder={ru.leads.searchPlaceholder}
            className="input-field pl-11"
          />
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2.5">
          <div>
            <label className="block text-xs font-medium text-slate-500 mb-1">
              {ru.leads.statusFilter}
            </label>
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="input-field text-sm"
            >
              <option value="">{ru.common.all}</option>
              <option value="NEW">{ru.leads.statuses.NEW}</option>
              <option value="IN_PROGRESS">{ru.leads.statuses.IN_PROGRESS}</option>
              <option value="COMPLETED">{ru.leads.statuses.COMPLETED}</option>
              <option value="CANCELLED">{ru.leads.statuses.CANCELLED}</option>
            </select>
          </div>

          <div>
            <label className="block text-xs font-medium text-slate-500 mb-1">
              {ru.leads.dateFrom}
            </label>
            <input
              type="date"
              value={dateFrom}
              onChange={(e) => setDateFrom(e.target.value)}
              className="input-field text-sm"
            />
          </div>

          <div>
            <label className="block text-xs font-medium text-slate-500 mb-1">
              {ru.leads.dateTo}
            </label>
            <input
              type="date"
              value={dateTo}
              onChange={(e) => setDateTo(e.target.value)}
              className="input-field text-sm"
            />
          </div>

          <div>
            <label className="block text-xs font-medium text-slate-500 mb-1">
              Порядок
            </label>
            <select
              value={sort}
              onChange={(e) => setSort(e.target.value as 'newest' | 'oldest')}
              className="input-field text-sm"
            >
              <option value="newest">{ru.leads.sortNewest}</option>
              <option value="oldest">{ru.leads.sortOldest}</option>
            </select>
          </div>
        </div>
      </div>

      {/* Единая таблица на широких экранах + адаптивные карточки для телефона 375px */}
      {loading ? (
        <div className="card-panel p-10 text-center text-slate-500">{ru.common.loading}</div>
      ) : leads.length === 0 ? (
        <div className="card-panel p-10 text-center text-slate-500">{ru.leads.emptyLeads}</div>
      ) : (
        <>
          {/* Десктопная таблица */}
          <div className="hidden lg:block card-panel overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="bg-slate-50 border-b border-slate-200 text-xs font-semibold uppercase text-slate-600">
                <tr>
                  <th className="px-4 py-3">{ru.leads.columns.date}</th>
                  <th className="px-4 py-3">{ru.leads.columns.client}</th>
                  <th className="px-4 py-3">{ru.leads.columns.items}</th>
                  <th className="px-4 py-3 w-44">{ru.leads.columns.status}</th>
                  <th className="px-4 py-3 min-w-[240px]">{ru.leads.columns.managerNote}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 align-top">
                {leads.map((lead) => {
                  const formattedDate = new Intl.DateTimeFormat('ru-RU', {
                    day: '2-digit',
                    month: '2-digit',
                    year: 'numeric',
                    hour: '2-digit',
                    minute: '2-digit',
                  }).format(new Date(lead.createdAt));

                  const hasFailedTg = lead.notifications.some((n) => n.status === 'FAILED');
                  const allSentTg =
                    lead.notifications.length > 0 &&
                    lead.notifications.every((n) => n.status === 'SENT');

                  return (
                    <tr
                      key={lead.id}
                      onClick={() => {
                        if (!lead.isViewed) handleMarkViewed(lead.id);
                      }}
                      className={`transition ${
                        !lead.isViewed
                          ? 'bg-amber-50/90 hover:bg-amber-50'
                          : 'bg-white hover:bg-slate-50/60'
                      }`}
                    >
                      <td className="px-4 py-3.5 whitespace-nowrap">
                        <div className="font-mono text-xs font-semibold tabular-nums text-slate-900">
                          {formattedDate}
                        </div>
                        {!lead.isViewed && (
                          <span className="mt-1 inline-flex items-center rounded-[2px] bg-brand-alert px-2 py-0.5 text-[11px] font-bold uppercase text-white">
                            {ru.leads.newBadge}
                          </span>
                        )}
                        <div className="mt-2 text-xs">
                          {allSentTg && (
                            <span className="inline-flex items-center gap-1 text-emerald-800 font-medium">
                              <Send className="h-3 w-3" aria-hidden="true" /> Telegram: доставлено
                            </span>
                          )}
                          {hasFailedTg && (
                            <button
                              type="button"
                              disabled={retryingLeadId === lead.id}
                              onClick={(e) => {
                                e.stopPropagation();
                                handleRetryTelegram(lead.id);
                              }}
                              className="inline-flex items-center gap-1 text-red-700 font-semibold hover:underline min-h-[36px]"
                            >
                              <RefreshCw className="h-3.5 w-3.5" aria-hidden="true" />
                              <span>Ошибка TG — повторить</span>
                            </button>
                          )}
                        </div>
                      </td>

                      <td className="px-4 py-3.5">
                        <div className="font-bold text-slate-900">{lead.name}</div>
                        <a
                          href={`tel:${lead.phone.replace(/[^\d+]/g, '')}`}
                          onClick={(e) => e.stopPropagation()}
                          className="mt-1 inline-flex items-center gap-1.5 font-mono text-xs font-semibold tabular-nums text-emerald-800 hover:underline min-h-[36px]"
                        >
                          <Phone className="h-3.5 w-3.5" aria-hidden="true" />
                          <span>{lead.phone}</span>
                        </a>
                      </td>

                      <td className="px-4 py-3.5 max-w-xs">
                        {lead.items.length > 0 ? (
                          <ul className="space-y-1 text-xs text-slate-800">
                            {lead.items.map((item) => (
                              <li key={item.id}>
                                <span className="font-semibold">{item.productName}</span>
                                {item.variantLabel && <span> ({item.variantLabel})</span>}
                                <span> × {item.quantity} шт.</span>
                                {item.unitPrice !== null && (
                                  <span className="text-slate-500">
                                    {' '}
                                    ({item.unitPrice} TJS)
                                  </span>
                                )}
                              </li>
                            ))}
                          </ul>
                        ) : (
                          <span className="text-xs text-slate-400">
                            {ru.leads.noItemsSelected}
                          </span>
                        )}
                        {lead.comment && (
                          <div className="mt-2 rounded-lg bg-slate-100 px-2.5 py-1.5 text-xs text-slate-700">
                            {lead.comment}
                          </div>
                        )}
                      </td>

                      <td className="px-4 py-3.5">
                        <select
                          aria-label="Статус заявки"
                          value={lead.status}
                          disabled={savingId === lead.id}
                          onChange={(e) =>
                            handleStatusChange(lead.id, e.target.value as LeadStatusKey)
                          }
                          className={`w-full rounded-[2px] border px-2.5 py-2 text-xs font-bold min-h-[44px] ${
                            statusBadgeStyles[lead.status]
                          }`}
                        >
                          <option value="NEW">{ru.leads.statuses.NEW}</option>
                          <option value="IN_PROGRESS">{ru.leads.statuses.IN_PROGRESS}</option>
                          <option value="COMPLETED">{ru.leads.statuses.COMPLETED}</option>
                          <option value="CANCELLED">{ru.leads.statuses.CANCELLED}</option>
                        </select>
                      </td>

                      <td className="px-4 py-3.5">
                        <div className="flex flex-col gap-2">
                          <textarea
                            rows={2}
                            aria-label="Заметка менеджера"
                            value={noteDrafts[lead.id] ?? ''}
                            onChange={(e) =>
                              setNoteDrafts((prev) => ({
                                ...prev,
                                [lead.id]: e.target.value,
                              }))
                            }
                            placeholder={ru.leads.notePlaceholder}
                            className="w-full rounded-[2px] border border-slate-300 bg-white px-2.5 py-1.5 text-xs text-slate-900 focus:border-brand-navy focus:outline-none"
                          />
                          <div className="flex items-center justify-between">
                            <button
                              type="button"
                              disabled={savingId === lead.id}
                              onClick={() => handleSaveNote(lead.id)}
                              className="inline-flex items-center gap-1.5 rounded-[2px] bg-brand-navy px-3 py-1.5 text-xs font-semibold text-white hover:bg-brand-dark min-h-[38px]"
                            >
                              <Check className="h-3.5 w-3.5 text-brand-warm" aria-hidden="true" />
                              <span>{ru.leads.saveNote}</span>
                            </button>
                            {savedNoteId === lead.id && (
                              <span className="text-xs font-semibold text-emerald-800">
                                Сохранено
                              </span>
                            )}
                          </div>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>

          {/* Мобильный вид для телефона (375px) */}
          <div className="lg:hidden space-y-3">
            {leads.map((lead) => {
              const formattedDate = new Intl.DateTimeFormat('ru-RU', {
                day: '2-digit',
                month: '2-digit',
                year: 'numeric',
                hour: '2-digit',
                minute: '2-digit',
              }).format(new Date(lead.createdAt));

              const hasFailedTg = lead.notifications.some((n) => n.status === 'FAILED');

              return (
                <div
                  key={lead.id}
                  onClick={() => {
                    if (!lead.isViewed) handleMarkViewed(lead.id);
                  }}
                  className={`card-panel p-4 space-y-3 ${
                    !lead.isViewed ? 'border-amber-400 bg-amber-50/70' : ''
                  }`}
                >
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <div className="flex items-center gap-2 flex-wrap">
                        {!lead.isViewed && (
                          <span className="inline-flex items-center rounded-[2px] bg-brand-alert px-2 py-0.5 text-[11px] font-bold uppercase text-white">
                            {ru.leads.newBadge}
                          </span>
                        )}
                        <span className="font-bold text-base text-slate-900">{lead.name}</span>
                      </div>
                      <div className="font-mono text-xs tabular-nums text-slate-600 mt-0.5">
                        {formattedDate}
                      </div>
                    </div>

                    <a
                      href={`tel:${lead.phone.replace(/[^\d+]/g, '')}`}
                      onClick={(e) => e.stopPropagation()}
                      className="inline-flex items-center gap-1.5 rounded-[2px] bg-emerald-700 px-3 py-2 font-mono text-xs font-bold tabular-nums text-white shadow-sm min-h-[44px] shrink-0"
                    >
                      <Phone className="h-4 w-4" aria-hidden="true" />
                      <span>{lead.phone}</span>
                    </a>
                  </div>

                  {lead.items.length > 0 && (
                    <div className="rounded-lg bg-white border border-slate-200 p-2.5 space-y-1 text-xs">
                      <div className="font-semibold text-slate-500">Товары в заявке:</div>
                      {lead.items.map((item) => (
                        <div key={item.id} className="text-slate-900 font-medium">
                          • {item.productName}
                          {item.variantLabel ? ` (${item.variantLabel})` : ''} × {item.quantity} шт.
                        </div>
                      ))}
                    </div>
                  )}

                  {lead.comment && (
                    <div className="rounded-lg bg-slate-100 p-2.5 text-xs text-slate-800">
                      <span className="font-semibold">Комментарий: </span>
                      {lead.comment}
                    </div>
                  )}

                  <div>
                    <label className="block text-xs font-semibold text-slate-600 mb-1">
                      Статус заявки
                    </label>
                    <select
                      value={lead.status}
                      disabled={savingId === lead.id}
                      onChange={(e) =>
                        handleStatusChange(lead.id, e.target.value as LeadStatusKey)
                      }
                      className={`w-full rounded-lg border px-3 py-2.5 text-sm font-bold min-h-[44px] ${
                        statusBadgeStyles[lead.status]
                      }`}
                    >
                      <option value="NEW">{ru.leads.statuses.NEW}</option>
                      <option value="IN_PROGRESS">{ru.leads.statuses.IN_PROGRESS}</option>
                      <option value="COMPLETED">{ru.leads.statuses.COMPLETED}</option>
                      <option value="CANCELLED">{ru.leads.statuses.CANCELLED}</option>
                    </select>
                  </div>

                  <div className="space-y-2">
                    <textarea
                      rows={2}
                      value={noteDrafts[lead.id] ?? ''}
                      onChange={(e) =>
                        setNoteDrafts((prev) => ({
                          ...prev,
                          [lead.id]: e.target.value,
                        }))
                      }
                      placeholder={ru.leads.notePlaceholder}
                      className="input-field text-sm py-2"
                    />
                    <div className="flex items-center justify-between gap-2">
                      <button
                        type="button"
                        onClick={() => handleSaveNote(lead.id)}
                        className="btn-secondary text-xs py-2 px-3 min-h-[44px]"
                      >
                        <Check className="h-4 w-4 text-emerald-700" aria-hidden="true" />
                        <span>{ru.leads.saveNote}</span>
                      </button>

                      {savedNoteId === lead.id && (
                        <span className="text-xs font-semibold text-emerald-800">Сохранено</span>
                      )}

                      {hasFailedTg && (
                        <button
                          type="button"
                          onClick={() => handleRetryTelegram(lead.id)}
                          className="inline-flex items-center gap-1 text-xs font-semibold text-red-700 min-h-[44px]"
                        >
                          <AlertCircle className="h-4 w-4" aria-hidden="true" />
                          <span>Повторить TG</span>
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </>
      )}
    </div>
  );
}
