'use client';

import {
  Activity,
  Building2,
  ClipboardList,
  CreditCard,
  LayoutDashboard,
  X
} from 'lucide-react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import React from 'react';

export interface SidebarProps {
  failedJobsCount?: number;
  mobileOpen?: boolean;
  onCloseMobile?: () => void;
}

const NAV_ITEMS = [
  { href: '/', label: 'Overview', icon: LayoutDashboard },
  { href: '/tenants', label: 'Tenants & Plans', icon: Building2 },
  { href: '/plans', label: 'Plans & Pricing', icon: CreditCard },
  { href: '/jobs', label: 'Job Queue', icon: Activity },
  { href: '/audit-logs', label: 'Audit Logs', icon: ClipboardList }
] as const;

export function Sidebar({
  failedJobsCount = 0,
  mobileOpen = false,
  onCloseMobile
}: SidebarProps): React.JSX.Element {
  const pathname = usePathname();

  const isRouteActive = (href: string): boolean => {
    if (href === '/') {
      return pathname === '/';
    }
    return pathname === href || pathname.startsWith(`${href}/`);
  };

  const navContent = (
    <div className="flex h-full w-64 flex-col border-r border-border bg-surface">
      <div className="flex h-16 items-center justify-between border-b border-border px-5">
        <div className="flex items-center gap-2.5">
          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-primary font-heading text-base font-bold text-white">
            T
          </div>
          <div>
            <p className="font-heading text-sm font-bold text-ink">Testing AI — Admin</p>
            <p className="text-[11px] font-medium text-muted">Control Room</p>
          </div>
        </div>

        {onCloseMobile ? (
          <button
            type="button"
            onClick={onCloseMobile}
            className="inline-flex h-8 w-8 items-center justify-center rounded-lg text-secondary hover:bg-canvas lg:hidden"
            aria-label="Close navigation drawer"
          >
            <X className="h-4 w-4" />
          </button>
        ) : null}
      </div>

      <nav className="flex-1 space-y-1 overflow-y-auto px-3 py-4">
        {NAV_ITEMS.map((item) => {
          const active = isRouteActive(item.href);
          const Icon = item.icon;
          const showBadge = item.href === '/jobs' && failedJobsCount > 0;

          return (
            <Link
              key={item.href}
              href={item.href}
              onClick={onCloseMobile}
              className={`flex h-11 items-center justify-between rounded-xl px-3.5 text-sm font-medium transition-colors ${
                active
                  ? 'bg-blue-50 text-primary'
                  : 'text-secondary hover:bg-canvas hover:text-ink'
              }`}
            >
              <span className="flex items-center gap-3">
                <Icon
                  className={`h-4 w-4 ${active ? 'text-primary' : 'text-muted'}`}
                />
                {item.label}
              </span>
              {showBadge ? (
                <span className="inline-flex min-w-[22px] items-center justify-center rounded-full bg-danger px-1.5 py-0.5 text-[11px] font-bold text-white">
                  {failedJobsCount}
                </span>
              ) : null}
            </Link>
          );
        })}
      </nav>
    </div>
  );

  return (
    <>
      <aside className="hidden h-full shrink-0 lg:block">{navContent}</aside>
      {mobileOpen ? (
        <div className="fixed inset-0 z-40 flex lg:hidden">
          <div
            className="fixed inset-0 bg-slate-900/40"
            onClick={onCloseMobile}
            aria-hidden="true"
          />
          <div className="relative z-50 h-full">{navContent}</div>
        </div>
      ) : null}
    </>
  );
}
