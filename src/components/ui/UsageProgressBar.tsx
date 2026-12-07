import React from 'react';

export interface UsageProgressBarProps {
  label: string;
  used: number;
  limit: number;
}

export function UsageProgressBar({
  label,
  used,
  limit
}: UsageProgressBarProps): React.JSX.Element {
  const safeLimit = Math.max(limit, 1);
  const pct = Math.min(100, Math.round((used / safeLimit) * 100));
  const barColor =
    pct >= 95 ? 'bg-danger' : pct >= 75 ? 'bg-warning' : 'bg-primary';

  return (
    <div className="space-y-1.5">
      <div className="flex items-center justify-between text-xs">
        <span className="font-medium text-ink">{label}</span>
        <span className="font-semibold text-secondary">
          {used.toLocaleString('en-IN')} / {limit.toLocaleString('en-IN')} ({pct}%)
        </span>
      </div>
      <div className="h-2 w-full overflow-hidden rounded-full bg-slate-100">
        <div
          className={`h-full rounded-full transition-all ${barColor}`}
          style={{ width: `${pct}%` }}
        />
      </div>
    </div>
  );
}
