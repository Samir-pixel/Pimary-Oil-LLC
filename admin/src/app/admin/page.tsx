import Link from 'next/link';
import {
  Package,
  CheckCircle2,
  Inbox,
  Send,
  Plus,
  Globe,
  Phone,
  ChevronRight,
} from 'lucide-react';
import { prisma } from '@/lib/prisma';
import { ru } from '@/i18n';

export const dynamic = 'force-dynamic';

export default async function AdminDashboardPage() {
  const [
    totalProducts,
    inStockProducts,
    unviewedLeads,
    recentLeads,
    tgTokenSetting,
    tgChatsSetting,
  ] = await Promise.all([
    prisma.product.count(),
    prisma.product.count({ where: { inStock: true, isPublished: true } }),
    prisma.lead.count({ where: { isViewed: false } }),
    prisma.lead.findMany({
      orderBy: { createdAt: 'desc' },
      take: 5,
      include: { items: true },
    }),
    prisma.siteSetting.findUnique({ where: { key: 'telegram_bot_token_enc' } }),
    prisma.siteSetting.findUnique({ where: { key: 'telegram_chat_ids' } }),
  ]);

  const hasTgConfigured =
    Boolean(tgTokenSetting?.value || process.env.TELEGRAM_BOT_TOKEN) &&
    Boolean(tgChatsSetting?.value?.trim() || process.env.TELEGRAM_CHAT_IDS);

  const statusColors: Record<string, string> = {
    NEW: 'bg-amber-100 text-amber-950 border-amber-300',
    IN_PROGRESS: 'bg-sky-100 text-sky-950 border-sky-300',
    COMPLETED: 'bg-emerald-100 text-emerald-950 border-emerald-300',
    CANCELLED: 'bg-slate-100 text-slate-700 border-slate-300',
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="heading-industrial text-2xl sm:text-3xl font-bold">
            {ru.dashboard.title}
          </h1>
          <p className="mt-1 text-sm text-slate-600">{ru.dashboard.subtitle}</p>
        </div>
        <Link href="/admin/products/new" className="btn-gold shrink-0">
          <Plus className="h-5 w-5" aria-hidden="true" />
          <span>{ru.dashboard.quickAddProduct}</span>
        </Link>
      </div>

      {/* Сводная ведомость показателей */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
        <Link
          href="/admin/products"
          className="card-panel p-4 hover:border-brand-navy transition-colors"
        >
          <div className="flex items-center justify-between text-slate-600">
            <span className="text-xs sm:text-sm font-semibold">{ru.dashboard.totalProducts}</span>
            <Package className="h-5 w-5 text-brand-navy shrink-0" aria-hidden="true" />
          </div>
          <div className="mt-2 font-heading text-3xl sm:text-4xl font-bold tabular-nums text-brand-navy">
            {totalProducts}
          </div>
        </Link>

        <Link
          href="/admin/products?inStock=true"
          className="card-panel p-4 hover:border-brand-navy transition-colors"
        >
          <div className="flex items-center justify-between text-slate-600">
            <span className="text-xs sm:text-sm font-semibold">{ru.dashboard.inStockProducts}</span>
            <CheckCircle2 className="h-5 w-5 text-emerald-700 shrink-0" aria-hidden="true" />
          </div>
          <div className="mt-2 font-heading text-3xl sm:text-4xl font-bold tabular-nums text-emerald-800">
            {inStockProducts}
          </div>
        </Link>

        <Link
          href="/admin/leads"
          className="card-panel p-4 hover:border-brand-navy transition-colors"
        >
          <div className="flex items-center justify-between text-slate-600">
            <span className="text-xs sm:text-sm font-semibold">{ru.dashboard.newLeads}</span>
            <Inbox className="h-5 w-5 text-brand-goldDark shrink-0" aria-hidden="true" />
          </div>
          <div className="mt-2 font-heading text-3xl sm:text-4xl font-bold tabular-nums text-brand-goldDark">
            {unviewedLeads}
          </div>
        </Link>

        <Link
          href="/admin/telegram"
          className="card-panel p-4 hover:border-brand-navy transition-colors"
        >
          <div className="flex items-center justify-between text-slate-600">
            <span className="text-xs sm:text-sm font-semibold">{ru.dashboard.telegramStatus}</span>
            <Send className="h-5 w-5 text-brand-navy shrink-0" aria-hidden="true" />
          </div>
          <div className="mt-3 text-sm sm:text-base font-bold">
            {hasTgConfigured ? (
              <span className="text-emerald-800">{ru.dashboard.telegramConnected}</span>
            ) : (
              <span className="text-brand-goldDark">{ru.dashboard.telegramNotConfigured}</span>
            )}
          </div>
        </Link>
      </div>

      {/* Оперативные действия */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
        <Link
          href="/admin/products/new"
          className="card-panel p-4 flex items-center justify-between hover:border-brand-navy transition-colors min-h-[68px]"
        >
          <div className="flex items-center gap-3">
            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-[4px] bg-brand-navy text-brand-warm">
              <Plus className="h-5 w-5" aria-hidden="true" />
            </div>
            <div>
              <div className="font-bold text-sm text-brand-navy">Новая позиция склада</div>
              <div className="text-xs text-slate-600">Масло, фильтр или автохимия</div>
            </div>
          </div>
          <ChevronRight className="h-5 w-5 text-slate-400 shrink-0" aria-hidden="true" />
        </Link>

        <Link
          href="/admin/leads"
          className="card-panel p-4 flex items-center justify-between hover:border-brand-navy transition-colors min-h-[68px]"
        >
          <div className="flex items-center gap-3">
            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-[4px] bg-brand-navy text-brand-warm">
              <Inbox className="h-5 w-5" aria-hidden="true" />
            </div>
            <div>
              <div className="font-bold text-sm text-brand-navy">{ru.dashboard.viewLeads}</div>
              <div className="text-xs text-slate-600">Статусы, звонок в 1 клик, выгрузка CSV</div>
            </div>
          </div>
          <ChevronRight className="h-5 w-5 text-slate-400 shrink-0" aria-hidden="true" />
        </Link>

        <Link
          href="/admin/content"
          className="card-panel p-4 flex items-center justify-between hover:border-brand-navy transition-colors min-h-[68px]"
        >
          <div className="flex items-center gap-3">
            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-[4px] bg-brand-navy text-brand-warm">
              <Globe className="h-5 w-5" aria-hidden="true" />
            </div>
            <div>
              <div className="font-bold text-sm text-brand-navy">Контент и адреса складов</div>
              <div className="text-xs text-slate-600">Баннеры, акции, телефоны, часы работы</div>
            </div>
          </div>
          <ChevronRight className="h-5 w-5 text-slate-400 shrink-0" aria-hidden="true" />
        </Link>
      </div>

      {/* Последние заявки */}
      <div className="card-panel overflow-hidden">
        <div className="flex items-center justify-between border-b border-slate-200 px-4 py-3.5 sm:px-5">
          <h2 className="heading-industrial text-lg font-bold">Последние заявки клиентов</h2>
          <Link
            href="/admin/leads"
            className="text-sm font-semibold text-brand-goldDark hover:underline min-h-[44px] inline-flex items-center"
          >
            Открыть журнал заявок
          </Link>
        </div>

        {recentLeads.length === 0 ? (
          <div className="p-6 text-center text-sm text-slate-600">{ru.leads.emptyLeads}</div>
        ) : (
          <div className="divide-y divide-slate-200">
            {recentLeads.map((lead) => (
              <div
                key={lead.id}
                className={`p-4 sm:px-5 flex flex-col sm:flex-row sm:items-center justify-between gap-3 ${
                  !lead.isViewed ? 'bg-amber-50/75' : ''
                }`}
              >
                <div className="space-y-1 min-w-0">
                  <div className="flex items-center gap-2 flex-wrap">
                    {!lead.isViewed && (
                      <span className="inline-flex items-center rounded-[2px] bg-brand-alert px-2 py-0.5 text-[11px] font-bold uppercase text-white">
                        {ru.leads.newBadge}
                      </span>
                    )}
                    <span className="font-bold text-slate-900">{lead.name}</span>
                    <span
                      className={`inline-flex items-center rounded-[2px] border px-2 py-0.5 text-xs font-semibold ${
                        statusColors[lead.status] || statusColors.NEW
                      }`}
                    >
                      {ru.leads.statuses[lead.status]}
                    </span>
                  </div>
                  <div className="text-xs text-slate-600 truncate">
                    {lead.items.length > 0
                      ? lead.items
                          .map(
                            (i) =>
                              `${i.productName}${i.variantLabel ? ` (${i.variantLabel})` : ''} × ${i.quantity}`
                          )
                          .join(', ')
                      : lead.comment || ru.leads.noItemsSelected}
                  </div>
                </div>

                <div className="flex items-center justify-between sm:justify-end gap-3 shrink-0">
                  <a
                    href={`tel:${lead.phone.replace(/[^\d+]/g, '')}`}
                    className="inline-flex items-center gap-2 rounded-[2px] border border-slate-300 bg-white px-3.5 py-2 font-mono text-sm font-semibold tabular-nums text-brand-navy hover:border-brand-navy min-h-[44px]"
                  >
                    <Phone className="h-4 w-4 text-emerald-700" aria-hidden="true" />
                    <span>{lead.phone}</span>
                  </a>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
