'use client';

import { useQuery } from '@tanstack/react-query';
import React, { useEffect, useState } from 'react';
import { planService } from '../../services/planService';
import type { CreateTenantAdminPayload, PlanStatus } from '../../types/admin.types';
import { formatPaiseToInr } from '../../utils/currency';
import { stripToTenDigits } from '../../utils/formatters';
import { createTenantAdminSchema } from '../../validations/admin.validation';
import { Button } from '../ui/Button';
import { Input } from '../ui/Input';
import { Modal } from '../ui/Modal';
import { Select } from '../ui/Select';

export interface CreateTenantModalProps {
  open: boolean;
  loading?: boolean;
  onClose: () => void;
  onCreate: (payload: CreateTenantAdminPayload) => Promise<void> | void;
}

export function CreateTenantModal({
  open,
  loading = false,
  onClose,
  onCreate
}: CreateTenantModalProps): React.JSX.Element {
  const [ownerFullName, setOwnerFullName] = useState('');
  const [ownerPhoneDigits, setOwnerPhoneDigits] = useState('');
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
    if (open) {
      const defaultExpiry = new Date(Date.now() + 14 * 24 * 60 * 60 * 1000)
        .toISOString()
        .slice(0, 10);
      setOwnerFullName('');
      setOwnerPhoneDigits('');
      setBusinessName('');
      setBusinessCategory('');
      setGstin('');
      setBusinessAddress('');
      setSelectedPlanId('');
      setPlanStatus('TRIAL');
      setExpiryDate(defaultExpiry);
      setLeadLimit('500');
      setAiLimit('1000');
      setVoiceLimit('100');
      setSmsLimit('200');
      setError(null);
    }
  }, [open]);

  const setDaysFromNow = (days: number): void => {
    const next = new Date(Date.now() + days * 24 * 60 * 60 * 1000);
    setExpiryDate(next.toISOString().slice(0, 10));
  };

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

  const handleSubmit = async (): Promise<void> => {
    const trimmedGstin = gstin.trim().toUpperCase();
    const trimmedAddress = businessAddress.trim();
    const planExpiresAt = expiryDate.trim()
      ? `${expiryDate.trim()}T23:59:59.999Z`
      : null;

    const parsed = createTenantAdminSchema.safeParse({
      ownerFullName,
      ownerPhone: `+91${stripToTenDigits(ownerPhoneDigits)}`,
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
      setError(parsed.error.issues[0]?.message ?? 'Invalid tenant details');
      return;
    }

    setError(null);
    await onCreate(parsed.data);
  };

  return (
    <Modal
      open={open}
      title="Onboard New Tenant Workspace"
      onClose={onClose}
      maxWidthClass="max-w-2xl"
      footer={
        <>
          <Button variant="outline" onClick={onClose}>
            Cancel
          </Button>
          <Button loading={loading} onClick={() => void handleSubmit()}>
            Create Tenant
          </Button>
        </>
      }
    >
      <div className="space-y-4">
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <Input
            label="Owner Full Name"
            value={ownerFullName}
            onChange={(e) => setOwnerFullName(e.target.value)}
            placeholder="Owner full name"
          />
          <Input
            label="Owner Mobile Number"
            type="tel"
            maxLength={10}
            value={ownerPhoneDigits}
            onChange={(e) =>
              setOwnerPhoneDigits(stripToTenDigits(e.target.value))
            }
            placeholder="9876543210"
            prefixNode={
              <span className="border-r border-border pr-2.5 text-sm font-semibold text-ink">
                +91
              </span>
            }
          />
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <Input
            label="Business Name"
            value={businessName}
            onChange={(e) => setBusinessName(e.target.value)}
            placeholder="Registered business name"
          />
          <Input
            label="Business Category"
            value={businessCategory}
            onChange={(e) => setBusinessCategory(e.target.value)}
            placeholder="e.g. Wholesale / Electronics"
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
              { value: '', label: 'Custom / Trial Default Limits' },
              ...(plansQuery.data ?? [])
                .filter((p) => p.isActive)
                .map((p) => ({
                  value: p.id,
                  label: `${p.name} (${formatPaiseToInr(p.pricePaise)} / ${p.billingCycleDays}d)`
                }))
            ]}
          />
        </div>

        <div className="grid grid-cols-1 gap-4 border-t border-border pt-4 sm:grid-cols-2">
          <Select
            label="Initial Plan Status"
            value={planStatus}
            onChange={(e) => setPlanStatus(e.target.value as PlanStatus)}
            options={[
              { value: 'TRIAL', label: 'TRIAL — Trial Period' },
              { value: 'ACTIVE', label: 'ACTIVE — Paid / Live Access' },
              { value: 'SUSPENDED', label: 'SUSPENDED — Disabled' }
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
                onClick={() => setDaysFromNow(14)}
              >
                +14d
              </Button>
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
                onClick={() => setDaysFromNow(365)}
              >
                +365d
              </Button>
            </div>
          </div>
        </div>

        <div className="border-t border-border pt-4">
          <p className="mb-3 text-xs font-semibold uppercase tracking-wide text-secondary">
            Initial Monthly 4-Autobot Quotas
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
