'use client';

import { ArrowLeft, LogOut, Menu } from 'lucide-react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import React from 'react';
import { usePageHeaderState } from '../../providers/HeaderContext';
import { useAuthStore } from '../../store/authStore';
import { deriveInitials } from '../../utils/formatters';
import { Button } from '../ui/Button';

export interface TopHeaderProps {
  onOpenMobileMenu: () => void;
}

export function TopHeader({ onOpenMobileMenu }: TopHeaderProps): React.JSX.Element {
  const router = useRouter();
  const header = usePageHeaderState();
  const profile = useAuthStore((s) => s.profile);
  const signOut = useAuthStore((s) => s.signOut);

  const handleSignOut = async (): Promise<void> => {
    await signOut();
    router.replace('/login');
  };

  return (
    <header className="z-30 flex h-16 shrink-0 items-center justify-between gap-4 border-b border-border bg-surface px-4 lg:px-6">
      <div className="flex min-w-0 items-center gap-3">
        <button
          type="button"
          onClick={onOpenMobileMenu}
          className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-border text-ink hover:bg-canvas lg:hidden"
          aria-label="Open menu"
        >
          <Menu className="h-5 w-5" />
        </button>

        {header.backHref ? (
          <Link
            href={header.backHref}
            className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-border text-secondary hover:bg-canvas hover:text-primary"
            aria-label="Go back"
          >
            <ArrowLeft className="h-4 w-4" />
          </Link>
        ) : null}

        <div className="min-w-0">
          <h1 className="truncate font-heading text-base font-semibold text-ink lg:text-lg">
            {header.title}
          </h1>
          {header.subtitle ? (
            <p className="hidden truncate text-xs text-secondary sm:block">
              {header.subtitle}
            </p>
          ) : null}
        </div>
      </div>

      <div className="flex shrink-0 items-center gap-3">
        {header.actions ? (
          <div className="flex items-center gap-2 border-r border-border pr-3">
            {header.actions}
          </div>
        ) : null}

        <div className="hidden items-center gap-2.5 md:flex">
          <div className="flex h-9 w-9 items-center justify-center rounded-full border border-primary/20 bg-blue-50 font-heading text-xs font-semibold text-primary">
            {deriveInitials(profile?.fullName)}
          </div>
          <div className="text-right">
            <p className="text-sm font-medium text-ink">
              {profile?.fullName || 'Super Admin'}
            </p>
            <p className="text-[11px] text-muted">{profile?.phone ?? ''}</p>
          </div>
        </div>

        <Button
          variant="outline"
          size="sm"
          leftIcon={<LogOut className="h-4 w-4 text-danger" />}
          onClick={() => void handleSignOut()}
        >
          Sign Out
        </Button>
      </div>
    </header>
  );
}
