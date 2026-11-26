'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { signOut } from 'next-auth/react';
import {
  LayoutDashboard,
  Package,
  BookOpen,
  Inbox,
  Globe,
  Send,
  LogOut,
  Menu,
  X,
} from 'lucide-react';
import { ru } from '@/i18n';

interface AdminShellProps {
  children: React.ReactNode;
  userName: string;
  initialUnviewedLeads: number;
}

export default function AdminShell({
  children,
  userName,
  initialUnviewedLeads,
}: AdminShellProps) {
  const pathname = usePathname();
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [unviewedCount, setUnviewedCount] = useState(initialUnviewedLeads);

  useEffect(() => {
    setUnviewedCount(initialUnviewedLeads);
  }, [initialUnviewedLeads]);

  useEffect(() => {
    if (!drawerOpen) return;
    function onKeyDown(e: KeyboardEvent) {
      if (e.key === 'Escape') setDrawerOpen(false);
    }
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [drawerOpen]);

  useEffect(() => {
    let active = true;
    async function pollCounter() {
      try {
        const res = await fetch('/api/admin/leads/unread-count', { cache: 'no-store' });
        if (res.ok && active) {
          const data = await res.json();
          if (typeof data.count === 'number') {
            setUnviewedCount(data.count);
          }
        }
      } catch {
        // ignore transient network errors
      }
    }

    const timer = setInterval(pollCounter, 15000);
    window.addEventListener('leads-updated', pollCounter);
    return () => {
      active = false;
      clearInterval(timer);
      window.removeEventListener('leads-updated', pollCounter);
    };
  }, []);

  const navItems = [
    { href: '/admin', label: ru.nav.dashboard, icon: LayoutDashboard, exact: true },
    { href: '/admin/products', label: ru.nav.products, icon: Package },
    { href: '/admin/dictionaries', label: ru.nav.dictionaries, icon: BookOpen },
    {
      href: '/admin/leads',
      label: ru.nav.leads,
      icon: Inbox,
      badge: unviewedCount > 0 ? unviewedCount : undefined,
    },
    { href: '/admin/content', label: ru.nav.content, icon: Globe },
    { href: '/admin/telegram', label: ru.nav.telegram, icon: Send },
  ];

  const isActive = (href: string, exact?: boolean) => {
    if (exact) return pathname === href;
    return pathname === href || pathname.startsWith(href + '/');
  };

  return (
    <div className="min-h-screen flex flex-col lg:flex-row bg-[#F6F7F8]">
      {/* Desktop Sidebar */}
      <aside className="hidden lg:flex lg:w-64 lg:flex-col lg:fixed lg:inset-y-0 bg-[#0A0C0F] border-r border-white/10 text-white z-30">
        <div className="flex items-center gap-3 px-5 h-16 border-b border-white/10">
          <img src="/logo-mark.webp" alt="" className="h-9 w-16 shrink-0 object-contain" />
          <div className="min-w-0">
            <div className="font-heading text-base font-bold tracking-tight text-white truncate">
              Primary Oil
            </div>
            <div className="text-[11px] text-slate-400 truncate">
              Консоль склада · TJS
            </div>
          </div>
        </div>

        <nav aria-label="Основная навигация" className="flex-1 px-3 py-4 space-y-1 overflow-y-auto">
          {navItems.map((item) => {
            const Icon = item.icon;
            const active = isActive(item.href, item.exact);
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`flex items-center justify-between rounded-[3px] px-3 py-2.5 text-sm transition-colors min-h-[44px] ${
                  active
                    ? 'bg-white/10 text-white font-semibold shadow-[inset_2px_0_0_#D89B22]'
                    : 'text-slate-400 hover:bg-white/5 hover:text-slate-200'
                }`}
              >
                <span className="flex items-center gap-3 min-w-0">
                  <Icon className="h-4 w-4 shrink-0" aria-hidden="true" />
                  <span className="truncate">{item.label}</span>
                </span>
                {item.badge !== undefined && (
                  <span className="ml-2 inline-flex min-w-[22px] h-5 items-center justify-center rounded-[2px] bg-[#D89B22] px-1.5 font-mono text-xs font-semibold tabular-nums text-[#0A0C0F]">
                    {item.badge}
                  </span>
                )}
              </Link>
            );
          })}
        </nav>

        <div className="border-t border-white/10 p-4">
          <div className="mb-2.5 px-2 text-xs text-slate-400 truncate">
            {userName}
          </div>
          <button
            type="button"
            onClick={() => signOut({ callbackUrl: '/login' })}
            className="flex w-full items-center gap-2.5 rounded-[3px] border border-white/10 px-3 py-2 text-sm text-slate-300 hover:bg-white/5 hover:text-white transition-colors min-h-[44px]"
          >
            <LogOut className="h-4 w-4" aria-hidden="true" />
            <span>{ru.nav.logout}</span>
          </button>
        </div>
      </aside>

      {/* Mobile Header */}
      <header className="sticky top-0 z-30 flex items-center justify-between bg-[#0A0C0F] border-b border-white/10 px-4 h-14 text-white lg:hidden">
        <Link href="/admin" className="flex items-center gap-2.5 min-w-0 min-h-[44px]">
          <img src="/logo-mark.webp" alt="" className="h-8 w-14 shrink-0 object-contain" />
          <span className="font-heading text-base font-bold tracking-tight truncate">
            Primary Oil
          </span>
        </Link>

        <div className="flex items-center gap-2">
          <Link
            href="/admin/leads"
            className="relative inline-flex items-center justify-center rounded-[3px] border border-white/15 px-3 py-1.5 text-xs font-medium text-white min-h-[40px]"
          >
            <span>Заявки</span>
            {unviewedCount > 0 && (
              <span className="ml-1.5 inline-flex min-w-[18px] h-[18px] items-center justify-center rounded-[2px] bg-[#D89B22] px-1 font-mono text-[11px] font-semibold tabular-nums text-[#0A0C0F]">
                {unviewedCount}
              </span>
            )}
          </Link>

          <button
            type="button"
            onClick={() => setDrawerOpen(true)}
            aria-label={ru.nav.openMenu}
            className="inline-flex h-11 w-11 items-center justify-center rounded-[3px] border border-white/15 text-white"
          >
            <Menu className="h-5 w-5" aria-hidden="true" />
          </button>
        </div>
      </header>

      {/* Mobile Drawer */}
      {drawerOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex" role="dialog" aria-modal="true" aria-label="Меню разделов">
          <div className="fixed inset-0 bg-black/65" onClick={() => setDrawerOpen(false)} />
          <div className="relative ml-auto flex w-72 max-w-[85vw] flex-col bg-[#0A0C0F] border-l border-white/10 text-white">
            <div className="flex items-center justify-between px-4 h-14 border-b border-white/10">
              <span className="font-heading font-semibold text-sm text-slate-200">Разделы консоли</span>
              <button
                type="button"
                aria-label="Закрыть меню"
                onClick={() => setDrawerOpen(false)}
                className="inline-flex h-11 w-11 items-center justify-center rounded-[3px] text-slate-300 hover:bg-white/10"
              >
                <X className="h-5 w-5" aria-hidden="true" />
              </button>
            </div>

            <nav className="flex-1 px-3 py-4 space-y-1 overflow-y-auto">
              {navItems.map((item) => {
                const Icon = item.icon;
                const active = isActive(item.href, item.exact);
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    onClick={() => setDrawerOpen(false)}
                    className={`flex items-center justify-between rounded-[3px] px-3 py-3 text-sm min-h-[44px] ${
                      active
                        ? 'bg-white/10 text-white font-semibold shadow-[inset_2px_0_0_#D89B22]'
                        : 'text-slate-400 hover:bg-white/5 hover:text-white'
                    }`}
                  >
                    <span className="flex items-center gap-3">
                      <Icon className="h-4 w-4 shrink-0" aria-hidden="true" />
                      <span>{item.label}</span>
                    </span>
                    {item.badge !== undefined && (
                      <span className="inline-flex min-w-[20px] h-5 items-center justify-center rounded-[2px] bg-[#D89B22] px-1.5 font-mono text-xs font-semibold tabular-nums text-[#0A0C0F]">
                        {item.badge}
                      </span>
                    )}
                  </Link>
                );
              })}
            </nav>

            <div className="border-t border-white/10 p-4">
              <div className="mb-2 text-xs text-slate-400 truncate">{userName}</div>
              <button
                type="button"
                onClick={() => signOut({ callbackUrl: '/login' })}
                className="flex w-full items-center gap-2.5 rounded-[3px] border border-white/15 px-3.5 py-2.5 text-sm text-white min-h-[44px]"
              >
                <LogOut className="h-4 w-4" aria-hidden="true" />
                <span>{ru.nav.logout}</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Main Content */}
      <main className="flex-1 lg:pl-64 pb-24 lg:pb-10 min-w-0">
        <div className="mx-auto max-w-6xl px-4 py-5 sm:px-8 sm:py-7">
          {children}
        </div>
      </main>

      {/* Mobile Bottom Navigation */}
      <nav
        aria-label="Быстрый доступ"
        className="fixed bottom-0 inset-x-0 z-30 flex items-center justify-around border-t border-[#E2E5EA] bg-white px-1 pt-1.5 pb-[calc(0.375rem+env(safe-area-inset-bottom))] lg:hidden"
      >
        {[
          { href: '/admin', label: 'Обзор', icon: LayoutDashboard, exact: true },
          { href: '/admin/products', label: 'Товары', icon: Package },
          { href: '/admin/leads', label: 'Заявки', icon: Inbox, badge: unviewedCount },
          { href: '/admin/content', label: 'Сайт', icon: Globe },
          { href: '/admin/telegram', label: 'Telegram', icon: Send },
        ].map((item) => {
          const Icon = item.icon;
          const active = isActive(item.href, item.exact);
          return (
            <Link
              key={item.href}
              href={item.href}
              className={`relative flex flex-col items-center justify-center rounded-[3px] px-2 py-1 text-[11px] min-w-[60px] min-h-[46px] ${
                active ? 'text-[#0A0C0F] font-semibold' : 'text-slate-500'
              }`}
            >
              <Icon className="h-4 w-4 mb-1" aria-hidden="true" />
              <span className="truncate max-w-[68px]">{item.label}</span>
              {item.badge !== undefined && item.badge > 0 && (
                <span className="absolute top-0.5 right-2 inline-flex min-w-[16px] h-[16px] items-center justify-center rounded-[2px] bg-[#D89B22] px-1 font-mono text-[10px] font-bold tabular-nums text-[#0A0C0F]">
                  {item.badge}
                </span>
              )}
            </Link>
          );
        })}
      </nav>
    </div>
  );
}
