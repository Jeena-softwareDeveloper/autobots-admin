'use client';

import { useQuery } from '@tanstack/react-query';
import React, { useEffect, useState } from 'react';
import { planService } from '../../services/planService';
import type {
  PlanStatus,
  TenantQuota,
  UpdateTenantFullPayload
} from '../../types/admin.types';
import { formatPaiseToInr } from '../../utils/currency';
import { updateTenantFullSchema } from '../../validations/admin.validation';
import { Button } from '../ui/Button';
import { Input } from '../ui/Input';
import { Modal } from '../ui/Modal';
import { Select } from '../ui/Select';

export interface EditableTenantSnapshot {
  id: string;
  businessName: string;
  businessCategory: string;
  gstin: string | null;
  businessAddress?: string | null;
  currentPlanId?: string | null;
  planStatus: PlanStatus;
  quota: TenantQuota | null;
}

export interface TenantEditModalProps {
  open: boolean;
  tenant: EditableTenantSnapshot | null;
  loading?: boolean;
  onClose: () => void;
  onSave: (
    tenantId: string,
    payload: UpdateTenantFullPayload
  ) => Promise<void> | void;
}

function toDateInputValue(isoString: string | null | undefined): string {
  if (!isoString) {
    return '';
  }
  const date = new Date(isoString);
  if (Number.isNaN(date.getTime())) {
    return '';
  }
  return date.toISOString().slice(0, 10);
}

export function TenantEditModal({
  open,
  tenant,
  loading = false,
  onClose,
  onSave
}: TenantEditModalProps): React.JSX.Element {
  const [businessName, setBusinessName] = useState('');
  const [businessCategory, setBusinessCategory] = useState('');
  const [gstin, setGstin] = useState('');
  const [businessAddress, setBusinessAddress] = useState('');
  const [selectedPlanId, setSelectedPlanId] = useState('');
  const [planStatus, setPlanStatus] = useState<PlanStatus>('TRIAL');
  const [expiryDate, setExpiryDate] = useState('');
  const [leadLimit, setLeadLimit] = useState('500');
  const [aiLimit, setAiLimit] = useState('1000');
  const [voiceLimit, setVoiceLimit] = useState('100');
  const [smsLimit, setSmsLimit] = useState('200');
  const [error, setError] = useState<string | null>(null);

  const plansQuery = useQuery({
    queryKey: ['admin-plans'],
    queryFn: () => planService.listPlans(),
    enabled: open
  });

  useEffect(() => {
    if (open && tenant) {
      setBusinessName(tenant.businessName);
      setBusinessCategory(tenant.businessCategory);
      setGstin(tenant.gstin ?? '');
      setBusinessAddress(tenant.businessAddress ?? '');
      setSelectedPlanId(tenant.currentPlanId ?? '');
      setPlanStatus(tenant.planStatus);
      setExpiryDate(toDateInputValue(tenant.quota?.planExpiresAt));
      setLeadLimit(String(tenant.quota?.monthlyLeadScrapeLimit ?? 500));
      setAiLimit(String(tenant.quota?.monthlyAiReplyLimit ?? 1000));
      setVoiceLimit(String(tenant.quota?.monthlyVoiceBillLimit ?? 100));
      setSmsLimit(String(tenant.quota?.monthlySmsLimit ?? 200));
      setError(null);
    }
  }, [open, tenant]);

  const handlePlanPresetChange = (nextPlanId: string): void => {
    setSelectedPlanId(nextPlanId);
    const matched = (plansQuery.data ?? []).find((p) => p.id === nextPlanId);
    if (matched) {
      setLeadLimit(String(matched.monthlyLeadScrapeLimit));
      setAiLimit(String(matched.monthlyAiReplyLimit));
      setVoiceLimit(String(matched.monthlyVoiceBillLimit));
      setSmsLimit(String(matched.monthlySmsLimit));
      setDaysFromNow(matched.billingCycleDays);
    }
  };

  const setDaysFromNow = (days: number): void => {
    const next = new Date(Date.now() + days * 24 * 60 * 60 * 1000);
    setExpiryDate(next.toISOString().slice(0, 10));
  };

  const handleSave = async (): Promise<void> => {
    if (!tenant) {
      return;
    }

    const trimmedGstin = gstin.trim().toUpperCase();
    const trimmedAddress = businessAddress.trim();
    const planExpiresAt = expiryDate.trim()
      ? `${expiryDate.trim()}T23:59:59.999Z`
      : null;

    const parsed = updateTenantFullSchema.safeParse({
      businessName,
      businessCategory,
      gstin: trimmedGstin ? trimmedGstin : null,
      businessAddress: trimmedAddress ? trimmedAddress : null,
      planId: selectedPlanId ? selectedPlanId : null,
      planStatus,
      planExpiresAt,
      monthlyLeadScrapeLimit: leadLimit,
      monthlyAiReplyLimit: aiLimit,
      monthlyVoiceBillLimit: voiceLimit,
      monthlySmsLimit: smsLimit
    });

    if (!parsed.success) {
      setError(parsed.error.issues[0]?.message ?? 'Invalid tenant configuration');
      return;
    }

    setError(null);
    await onSave(tenant.id, parsed.data);
  };

  return (
    <Modal
      open={open && tenant !== null}
      title={tenant ? `Edit Tenant — ${tenant.businessName}` : 'Edit Tenant'}
      onClose={onClose}
      maxWidthClass="max-w-2xl"
      footer={
        <>
          <Button variant="outline" onClick={onClose}>
            Cancel
          </Button>
          <Button
            variant={planStatus === 'SUSPENDED' ? 'danger' : 'primary'}
            loading={loading}
            onClick={() => void handleSave()}
          >
            Save Changes
          </Button>
        </>
      }
    >
      <div className="space-y-4">
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <Input
            label="Business Name"
            value={businessName}
            onChange={(e) => setBusinessName(e.target.value)}
            placeholder="e.g. Apex Steel Traders"
          />
          <Input
            label="Business Category"
            value={businessCategory}
            onChange={(e) => setBusinessCategory(e.target.value)}
            placeholder="e.g. Wholesale / Retail"
          />
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <Input
            label="GSTIN (Optional)"
            value={gstin}
            maxLength={15}
            onChange={(e) => setGstin(e.target.value.toUpperCase())}
            placeholder="22AAAAA0000A1Z5"
          />
          <Input
            label="Business Address (Optional)"
            value={businessAddress}
            onChange={(e) => setBusinessAddress(e.target.value)}
            placeholder="City, State, PIN"
          />
        </div>

        <div className="border-t border-border pt-4">
          <Select
            label="Assign Subscription Plan (Optional Preset)"
            value={selectedPlanId}
            onChange={(e) => handlePlanPresetChange(e.target.value)}
            options={[
              { value: '', label: 'Custom / Unlinked Plan' },
              ...(plansQuery.data ?? []).map((p) => ({
                value: p.id,
                label: `${p.name} (${formatPaiseToInr(p.pricePaise)} / ${p.billingCycleDays}d)`
              }))
            ]}
          />
        </div>

        <div className="grid grid-cols-1 gap-4 border-t border-border pt-4 sm:grid-cols-2">
          <Select
            label="Plan Status"
            value={planStatus}
            onChange={(e) => setPlanStatus(e.target.value as PlanStatus)}
            options={[
              { value: 'ACTIVE', label: 'ACTIVE — Full Production Access' },
              { value: 'TRIAL', label: 'TRIAL — Trial Period' },
              { value: 'SUSPENDED', label: 'SUSPENDED — Block Bot Execution' }
            ]}
          />

          <div className="space-y-1.5">
            <Input
              label="Plan Expiry Date"
              type="date"
              value={expiryDate}
              onChange={(e) => setExpiryDate(e.target.value)}
            />
            <div className="flex flex-wrap gap-1.5">
              <Button
                type="button"
                size="sm"
                variant="outline"
                onClick={() => setDaysFromNow(30)}
              >
                +30d
              </Button>
              <Button
                type="button"
                size="sm"
                variant="outline"
                onClick={() => setDaysFromNow(90)}
              >
                +90d
              </Button>
              <Button
                type="button"
                size="sm"
                variant="outline"
                onClick={() => setDaysFromNow(365)}
              >
                +365d
              </Button>
              <Button
                type="button"
                size="sm"
                variant="ghost"
                onClick={() => setExpiryDate('')}
              >
                Clear
              </Button>
            </div>
          </div>
        </div>

        <div className="border-t border-border pt-4">
          <p className="mb-3 text-xs font-semibold uppercase tracking-wide text-secondary">
            Monthly 4-Autobot Quota Limits
          </p>
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
            <Input
              label="Lead Scrapes"
              type="number"
              min={1}
              value={leadLimit}
              onChange={(e) => setLeadLimit(e.target.value)}
            />
            <Input
              label="AI Replies"
              type="number"
              min={1}
              value={aiLimit}
              onChange={(e) => setAiLimit(e.target.value)}
            />
            <Input
              label="Voice Bills"
              type="number"
              min={1}
              value={voiceLimit}
              onChange={(e) => setVoiceLimit(e.target.value)}
            />
            <Input
              label="SMS Reminders"
              type="number"
              min={1}
              value={smsLimit}
              onChange={(e) => setSmsLimit(e.target.value)}
            />
          </div>
        </div>

        {error ? (
          <p className="text-xs font-medium text-danger">{error}</p>
        ) : null}
      </div>
    </Modal>
  );
}
