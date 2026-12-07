import React from 'react';

export type BadgeTone = 'neutral' | 'primary' | 'success' | 'warning' | 'danger';

export interface BadgeProps {
  label: string;
  tone?: BadgeTone;
  className?: string;
}

const TONE_CLASSES: Record<BadgeTone, string> = {
  neutral: 'border-slate-200 bg-slate-100 text-secondary',
  primary: 'border-blue-200 bg-blue-50 text-primary',
  success: 'border-emerald-200 bg-emerald-50 text-success',
  warning: 'border-orange-200 bg-orange-50 text-warning',
  danger: 'border-red-200 bg-red-50 text-danger'
};

export function Badge({
  label,
  tone = 'neutral',
  className = ''
}: BadgeProps): React.JSX.Element {
  return (
    <span
      className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-semibold ${TONE_CLASSES[tone]} ${className}`}
    >
      {label}
    </span>
  );
}
