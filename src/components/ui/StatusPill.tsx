import React from 'react';
import { Badge, type BadgeTone } from './Badge';

const STATUS_MAP: Record<string, { label: string; tone: BadgeTone }> = {
  ACTIVE: { label: 'Active', tone: 'success' },
  TRIAL: { label: 'Trial', tone: 'warning' },
  SUSPENDED: { label: 'Suspended', tone: 'danger' },
  CONNECTED: { label: 'Connected', tone: 'success' },
  EXPIRED: { label: 'Expired', tone: 'warning' },
  DISCONNECTED: { label: 'Disconnected', tone: 'neutral' },
  completed: { label: 'Completed', tone: 'success' },
  active: { label: 'Active', tone: 'primary' },
  created: { label: 'Queued', tone: 'neutral' },
  retry: { label: 'Retry', tone: 'warning' },
  failed: { label: 'Failed', tone: 'danger' },
  cancelled: { label: 'Cancelled', tone: 'neutral' }
};

export function StatusPill({
  status,
  className = ''
}: {
  status: string;
  className?: string;
}): React.JSX.Element {
  const mapped = STATUS_MAP[status] ?? {
    label: status.replace(/_/g, ' '),
    tone: 'neutral' as BadgeTone
  };
  return <Badge label={mapped.label} tone={mapped.tone} className={className} />;
}
