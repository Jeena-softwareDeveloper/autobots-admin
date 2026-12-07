import React from 'react';
import type { OAuthProvider, SafeOAuthConnection } from '../../types/admin.types';
import { formatShortDate } from '../../utils/date';
import { Card } from '../ui/Card';
import { StatusPill } from '../ui/StatusPill';

const ALL_PROVIDERS: Array<{ provider: OAuthProvider; short: string; label: string }> = [
  { provider: 'WHATSAPP_CLOUD', short: 'WA', label: 'WhatsApp Cloud' },
  { provider: 'META_ADS', short: 'MA', label: 'Meta Ads Leadgen' },
  { provider: 'RAZORPAY', short: 'RP', label: 'Razorpay' },
  { provider: 'CASHFREE', short: 'CF', label: 'Cashfree' }
];

export interface OAuthStatusListProps {
  connections: SafeOAuthConnection[];
  compact?: boolean;
}

export function OAuthStatusList({
  connections,
  compact = false
}: OAuthStatusListProps): React.JSX.Element {
  const byProvider = new Map(connections.map((c) => [c.provider, c]));

  if (compact) {
    return (
      <div className="flex items-center gap-1.5">
        {ALL_PROVIDERS.map((item) => {
          const conn = byProvider.get(item.provider);
          const status = conn?.status ?? 'DISCONNECTED';
          const dotColor =
            status === 'CONNECTED'
              ? 'bg-success'
              : status === 'EXPIRED'
                ? 'bg-warning'
                : 'bg-slate-300';

          return (
            <span
              key={item.provider}
              title={`${item.label}: ${status}`}
              className="inline-flex items-center gap-1 rounded-md border border-border bg-canvas px-1.5 py-0.5 text-[10px] font-semibold text-secondary"
            >
              <span className={`h-1.5 w-1.5 rounded-full ${dotColor}`} />
              {item.short}
            </span>
          );
        })}
      </div>
    );
  }

  return (
    <Card>
      <h2 className="font-heading text-base font-semibold text-ink">
        Connected OAuth Channels
      </h2>
      <p className="mt-0.5 text-xs text-secondary">
        Safe connection metadata only (encrypted tokens remain isolated on the server)
      </p>

      <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2">
        {ALL_PROVIDERS.map((item) => {
          const conn = byProvider.get(item.provider);
          const status = conn?.status ?? 'DISCONNECTED';
          return (
            <div
              key={item.provider}
              className="flex items-start justify-between rounded-xl border border-border bg-canvas p-3.5"
            >
              <div className="min-w-0 pr-2">
                <p className="text-sm font-semibold text-ink">{item.label}</p>
                <p className="mt-0.5 truncate text-xs text-secondary">
                  Account: {conn?.externalAccountId || '—'}
                </p>
                <p className="mt-0.5 text-[11px] text-muted">
                  Expires: {formatShortDate(conn?.expiresAt)}
                </p>
              </div>
              <StatusPill status={status} />
            </div>
          );
        })}
      </div>
    </Card>
  );
}
