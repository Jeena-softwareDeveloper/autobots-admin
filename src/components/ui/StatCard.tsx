import React from 'react';
import { Card } from './Card';

export type StatTone = 'default' | 'primary' | 'success' | 'warning' | 'danger';

export interface StatCardProps {
  label: string;
  value: string;
  subtitle?: string;
  tone?: StatTone;
  icon?: React.ReactNode;
}

const VALUE_COLORS: Record<StatTone, string> = {
  default: 'text-ink',
  primary: 'text-primary',
  success: 'text-success',
  warning: 'text-warning',
  danger: 'text-danger'
};

export function StatCard({
  label,
  value,
  subtitle,
  tone = 'default',
  icon
}: StatCardProps): React.JSX.Element {
  return (
    <Card>
      <div className="flex items-center justify-between">
        <span className="text-xs font-medium text-secondary">{label}</span>
        {icon ? <span className="text-muted">{icon}</span> : null}
      </div>
      <p className={`mt-2 font-heading text-2xl font-bold ${VALUE_COLORS[tone]}`}>
        {value}
      </p>
      {subtitle ? <p className="mt-1 text-xs text-muted">{subtitle}</p> : null}
    </Card>
  );
}
