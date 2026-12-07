import { Bot, Compass, MessageSquareText, Mic } from 'lucide-react';
import React from 'react';
import type { AdminOverview } from '../../types/admin.types';
import { Card } from '../ui/Card';

export interface UsageSummaryCardProps {
  usage: AdminOverview['currentMonthUsage'];
}

export function UsageSummaryCard({
  usage
}: UsageSummaryCardProps): React.JSX.Element {
  const periodLabel = new Date().toISOString().slice(0, 7);

  const metrics = [
    {
      label: 'Lead Scrapes (Serper)',
      value: usage.leadScrapes,
      icon: Compass,
      accent: 'bg-blue-50 text-primary'
    },
    {
      label: 'AI Replies (DeepSeek)',
      value: usage.aiReplies,
      icon: Bot,
      accent: 'bg-orange-50 text-warning'
    },
    {
      label: 'Voice Bills (Whisper / LLM)',
      value: usage.voiceBills,
      icon: Mic,
      accent: 'bg-emerald-50 text-success'
    },
    {
      label: 'DLT SMS (Fast2SMS)',
      value: usage.smsSent,
      icon: MessageSquareText,
      accent: 'bg-slate-100 text-secondary'
    }
  ];

  return (
    <Card>
      <div className="flex items-center justify-between">
        <div>
          <h2 className="font-heading text-base font-semibold text-ink">
            Current Month Paid Pipeline Usage
          </h2>
          <p className="text-xs text-secondary">
            Aggregate metered consumption across all tenants ({periodLabel})
          </p>
        </div>
      </div>

      <div className="mt-5 grid grid-cols-1 gap-3 sm:grid-cols-2">
        {metrics.map((item) => {
          const Icon = item.icon;
          return (
            <div
              key={item.label}
              className="flex items-center gap-3.5 rounded-xl border border-border bg-canvas p-3.5"
            >
              <div
                className={`flex h-10 w-10 items-center justify-center rounded-xl ${item.accent}`}
              >
                <Icon className="h-5 w-5" />
              </div>
              <div>
                <p className="text-xs font-medium text-secondary">{item.label}</p>
                <p className="font-heading text-xl font-bold text-ink">
                  {item.value.toLocaleString('en-IN')}
                </p>
              </div>
            </div>
          );
        })}
      </div>
    </Card>
  );
}
