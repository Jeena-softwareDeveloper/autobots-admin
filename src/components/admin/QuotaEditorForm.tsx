'use client';

import React, { useEffect, useState } from 'react';
import type {
  TenantQuota,
  TenantUsage,
  UpdateTenantQuotaPayload
} from '../../types/admin.types';
import { updateTenantQuotaSchema } from '../../validations/admin.validation';
import { Button } from '../ui/Button';
import { Card } from '../ui/Card';
import { Input } from '../ui/Input';
import { UsageProgressBar } from '../ui/UsageProgressBar';

export interface QuotaEditorFormProps {
  quota: TenantQuota | null;
  currentUsage: TenantUsage | null;
  loading?: boolean;
  onSave: (payload: UpdateTenantQuotaPayload) => Promise<void> | void;
}

export function QuotaEditorForm({
  quota,
  currentUsage,
  loading = false,
  onSave
}: QuotaEditorFormProps): React.JSX.Element {
  const [leadLimit, setLeadLimit] = useState(
    String(quota?.monthlyLeadScrapeLimit ?? 500)
  );
  const [aiLimit, setAiLimit] = useState(String(quota?.monthlyAiReplyLimit ?? 1000));
  const [voiceLimit, setVoiceLimit] = useState(
    String(quota?.monthlyVoiceBillLimit ?? 100)
  );
  const [smsLimit, setSmsLimit] = useState(String(quota?.monthlySmsLimit ?? 200));
  const [errors, setErrors] = useState<Record<string, string>>({});

  useEffect(() => {
    if (quota) {
      setLeadLimit(String(quota.monthlyLeadScrapeLimit));
      setAiLimit(String(quota.monthlyAiReplyLimit));
      setVoiceLimit(String(quota.monthlyVoiceBillLimit));
      setSmsLimit(String(quota.monthlySmsLimit));
    }
  }, [quota]);

  const handleSubmit = async (e: React.FormEvent): Promise<void> => {
    e.preventDefault();
    const parsed = updateTenantQuotaSchema.safeParse({
      monthlyLeadScrapeLimit: leadLimit,
      monthlyAiReplyLimit: aiLimit,
      monthlyVoiceBillLimit: voiceLimit,
      monthlySmsLimit: smsLimit
    });

    if (!parsed.success) {
      const nextErrors: Record<string, string> = {};
      for (const issue of parsed.error.issues) {
        nextErrors[String(issue.path[0] ?? 'form')] = issue.message;
      }
      setErrors(nextErrors);
      return;
    }

    setErrors({});
    await onSave(parsed.data);
  };

  return (
    <Card>
      <div className="mb-4">
        <h2 className="font-heading text-base font-semibold text-ink">
          Monthly Bot Quotas & Cost Protection
        </h2>
        <p className="text-xs text-secondary">
          Live consumption ({currentUsage?.periodKey ?? 'Current Month'}) vs configured caps
        </p>
      </div>

      <form onSubmit={(e) => void handleSubmit(e)} className="space-y-4">
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          <div className="space-y-2 rounded-xl border border-border bg-canvas p-3.5">
            <UsageProgressBar
              label="Lead Scrapes (Serper)"
              used={currentUsage?.leadScrapesUsed ?? 0}
              limit={quota?.monthlyLeadScrapeLimit ?? 500}
            />
            <Input
              label="Monthly Lead Scrape Limit"
              type="number"
              min={1}
              value={leadLimit}
              onChange={(e) => setLeadLimit(e.target.value)}
              error={errors['monthlyLeadScrapeLimit']}
            />
          </div>

          <div className="space-y-2 rounded-xl border border-border bg-canvas p-3.5">
            <UsageProgressBar
              label="AI Closer Replies (DeepSeek)"
              used={currentUsage?.aiRepliesUsed ?? 0}
              limit={quota?.monthlyAiReplyLimit ?? 1000}
            />
            <Input
              label="Monthly AI Reply Limit"
              type="number"
              min={1}
              value={aiLimit}
              onChange={(e) => setAiLimit(e.target.value)}
              error={errors['monthlyAiReplyLimit']}
            />
          </div>

          <div className="space-y-2 rounded-xl border border-border bg-canvas p-3.5">
            <UsageProgressBar
              label="Voice Bills (Whisper / LLM)"
              used={currentUsage?.voiceBillsUsed ?? 0}
              limit={quota?.monthlyVoiceBillLimit ?? 100}
            />
            <Input
              label="Monthly Voice Bill Limit"
              type="number"
              min={1}
              value={voiceLimit}
              onChange={(e) => setVoiceLimit(e.target.value)}
              error={errors['monthlyVoiceBillLimit']}
            />
          </div>

          <div className="space-y-2 rounded-xl border border-border bg-canvas p-3.5">
            <UsageProgressBar
              label="DLT Recovery SMS (Fast2SMS)"
              used={currentUsage?.smsSentUsed ?? 0}
              limit={quota?.monthlySmsLimit ?? 200}
            />
            <Input
              label="Monthly SMS Limit"
              type="number"
              min={1}
              value={smsLimit}
              onChange={(e) => setSmsLimit(e.target.value)}
              error={errors['monthlySmsLimit']}
            />
          </div>
        </div>

        <div className="flex justify-end">
          <Button type="submit" loading={loading}>
            Update Quota Limits
          </Button>
        </div>
      </form>
    </Card>
  );
}
