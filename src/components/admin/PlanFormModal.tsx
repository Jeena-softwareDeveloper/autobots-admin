'use client';

import { Plus, Trash2 } from 'lucide-react';
import React, { useEffect, useState } from 'react';
import type {
  BillingCycle,
  CreateSubscriptionPlanPayload,
  SubscriptionPlanItem,
  UpdateSubscriptionPlanPayload
} from '../../types/plan.types';
import { subscriptionPlanFormSchema } from '../../validations/plan.validation';
import { Button } from '../ui/Button';
import { Input } from '../ui/Input';
import { Modal } from '../ui/Modal';

export interface PlanFormModalProps {
  open: boolean;
  plan: SubscriptionPlanItem | null;
  loading?: boolean;
  onClose: () => void;
  onCreate: (payload: CreateSubscriptionPlanPayload) => Promise<void> | void;
  onUpdate: (
    planId: string,
    payload: UpdateSubscriptionPlanPayload
  ) => Promise<void> | void;
}

const BILLING_CYCLES: Array<{ value: BillingCycle; label: string; days: number }> = [
  { value: 'MONTHLY', label: 'Monthly', days: 30 },
  { value: 'QUARTERLY', label: '3 Months', days: 90 },
  { value: 'YEARLY', label: '1 Year', days: 365 }
];

export function PlanFormModal({
  open,
  plan,
  loading = false,
  onClose,
  onCreate,
  onUpdate
}: PlanFormModalProps): React.JSX.Element {
  const isEditing = plan !== null;

  const [name, setName] = useState('');
  const [code, setCode] = useState('');
  const [description, setDescription] = useState('');
  const [billingCycle, setBillingCycle] = useState<BillingCycle>('MONTHLY');
  const [durationDays, setDurationDays] = useState('30');
  const [priceInr, setPriceInr] = useState('499');
  const [priceUsd, setPriceUsd] = useState('');
  const [badgeText, setBadgeText] = useState('');
  const [leadLimit, setLeadLimit] = useState('500');
  const [aiLimit, setAiLimit] = useState('1500');
  const [voiceLimit, setVoiceLimit] = useState('150');
  const [smsLimit, setSmsLimit] = useState('300');
  const [features, setFeatures] = useState<string[]>(['']);
  const [sortOrder, setSortOrder] = useState('1');
  const [isActive, setIsActive] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!open) {
      return;
    }

    if (plan) {
      const resolvedInr =
        plan.priceInr > 0
          ? plan.priceInr
          : Math.round(Number(BigInt(plan.pricePaise)) / 100);
      const resolvedFeatures =
        Array.isArray(plan.features) && plan.features.length > 0
          ? plan.features
          : Array.isArray(plan.featuresJson) && plan.featuresJson.length > 0
            ? plan.featuresJson.map(String)
            : [''];
      setName(plan.name);
      setCode(plan.code);
      setDescription(plan.description ?? '');
      setBillingCycle(plan.billingCycle ?? 'MONTHLY');
      setDurationDays(String(plan.durationDays || plan.billingCycleDays));
      setPriceInr(String(resolvedInr));
      setPriceUsd(plan.priceUsd ? String(plan.priceUsd) : '');
      setBadgeText(plan.badgeText ?? (plan.isPopular ? 'Popular' : ''));
      setLeadLimit(
        String(plan.quotasJson?.leads ?? plan.monthlyLeadScrapeLimit)
      );
      setAiLimit(
        String(plan.quotasJson?.aiReplies ?? plan.monthlyAiReplyLimit)
      );
      setVoiceLimit(
        String(plan.quotasJson?.invoices ?? plan.monthlyVoiceBillLimit)
      );
      setSmsLimit(String(plan.quotasJson?.reminders ?? plan.monthlySmsLimit));
      setFeatures(resolvedFeatures);
      setSortOrder(String(plan.sortOrder));
      setIsActive(plan.isActive);
      setError(null);
      return;
    }

    setName('');
    setCode('');
    setDescription('');
    setBillingCycle('MONTHLY');
    setDurationDays('30');
    setPriceInr('499');
    setPriceUsd('');
    setBadgeText('');
    setLeadLimit('500');
    setAiLimit('1500');
    setVoiceLimit('150');
    setSmsLimit('300');
    setFeatures(['']);
    setSortOrder('1');
    setIsActive(true);
    setError(null);
  }, [open, plan]);

  const handleCycleSelect = (cycle: BillingCycle, days: number): void => {
    setBillingCycle(cycle);
    setDurationDays(String(days));
  };

  const handleFeatureChange = (index: number, value: string): void => {
    setFeatures((prev) => prev.map((item, idx) => (idx === index ? value : item)));
  };

  const handleRemoveFeature = (index: number): void => {
    setFeatures((prev) => {
      if (prev.length <= 1) {
        return [''];
      }
      return prev.filter((_, idx) => idx !== index);
    });
  };

  const handleAddFeature = (): void => {
    setFeatures((prev) => [...prev, '']);
  };

  const handleSubmit = async (): Promise<void> => {
    const cleanedFeatures = features
      .map((item) => item.trim())
      .filter((item) => item.length > 0);
    const cleanedBadge = badgeText.trim() || null;

    const parsed = subscriptionPlanFormSchema.safeParse({
      code,
      name,
      description: description.trim() || null,
      billingCycle,
      durationDays,
      priceInr,
      priceUsd: priceUsd.trim(),
      badgeText: cleanedBadge,
      features: cleanedFeatures,
      quotasJson: {
        leads: leadLimit,
        aiReplies: aiLimit,
        invoices: voiceLimit,
        reminders: smsLimit
      },
      isPopular: Boolean(
        cleanedBadge && cleanedBadge.toLowerCase().includes('popular')
      ),
      isActive,
      sortOrder
    });

    if (!parsed.success) {
      setError(parsed.error.issues[0]?.message ?? 'Invalid plan configuration');
      return;
    }

    setError(null);

    if (plan) {
      await onUpdate(plan.id, {
        name: parsed.data.name,
        description: parsed.data.description ?? null,
        billingCycle: parsed.data.billingCycle,
        durationDays: parsed.data.durationDays,
        priceInr: parsed.data.priceInr,
        priceUsd: parsed.data.priceUsd ?? null,
        badgeText: parsed.data.badgeText ?? null,
        features: parsed.data.features,
        quotasJson: parsed.data.quotasJson,
        isPopular: parsed.data.isPopular,
        isActive: parsed.data.isActive,
        sortOrder: parsed.data.sortOrder
      });
      return;
    }

    await onCreate({
      code: parsed.data.code,
      name: parsed.data.name,
      description: parsed.data.description ?? null,
      billingCycle: parsed.data.billingCycle,
      durationDays: parsed.data.durationDays,
      priceInr: parsed.data.priceInr,
      priceUsd: parsed.data.priceUsd ?? null,
      badgeText: parsed.data.badgeText ?? null,
      features: parsed.data.features,
      quotasJson: parsed.data.quotasJson,
      isPopular: parsed.data.isPopular,
      isActive: parsed.data.isActive,
      sortOrder: parsed.data.sortOrder
    });
  };

  return (
    <Modal
      open={open}
      title={isEditing ? `Edit Plan — ${plan?.name ?? ''}` : 'Create Subscription Plan'}
      onClose={onClose}
      maxWidthClass="max-w-2xl"
      footer={
        <>
          <Button variant="outline" onClick={onClose}>
            Cancel
          </Button>
          <Button loading={loading} onClick={() => void handleSubmit()}>
            {isEditing ? 'Save Changes' : 'Create Plan'}
          </Button>
        </>
      }
    >
      <div className="space-y-4">
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <Input
            label="Plan Name"
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="e.g. Monthly"
          />
          <Input
            label="Plan Code"
            value={code}
            disabled={isEditing}
            onChange={(e) =>
              setCode(e.target.value.toUpperCase().replace(/[^A-Z0-9_]/g, ''))
            }
            placeholder="e.g. PRO_MONTHLY"
          />
        </div>

        <Input
          label="Description (Optional)"
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          placeholder="Concise summary shown in app"
        />

        <div className="space-y-2">
          <p className="text-xs font-semibold text-ink">Billing Cycle</p>
          <div className="flex flex-wrap gap-2">
            {BILLING_CYCLES.map((cycle) => (
              <Button
                key={cycle.value}
                type="button"
                size="sm"
                variant={billingCycle === cycle.value ? 'primary' : 'outline'}
                onClick={() => handleCycleSelect(cycle.value, cycle.days)}
              >
                {cycle.label} ({cycle.days}d)
              </Button>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
          <Input
            label="Price INR (₹)"
            type="number"
            min={1}
            value={priceInr}
            onChange={(e) => setPriceInr(e.target.value)}
            prefixNode={<span className="text-sm font-semibold text-ink">₹</span>}
          />
          <Input
            label="Price USD ($ Optional)"
            type="number"
            min={1}
            value={priceUsd}
            onChange={(e) => setPriceUsd(e.target.value)}
            placeholder="e.g. 9"
            prefixNode={<span className="text-sm font-semibold text-ink">$</span>}
          />
          <Input
            label="Duration (Days)"
            type="number"
            min={1}
            value={durationDays}
            onChange={(e) => setDurationDays(e.target.value)}
          />
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <Input
            label="Badge Text (Optional)"
            value={badgeText}
            onChange={(e) => setBadgeText(e.target.value)}
            placeholder="e.g. Popular or Best Value"
          />
          <Input
            label="Sort Order"
            type="number"
            min={0}
            value={sortOrder}
            onChange={(e) => setSortOrder(e.target.value)}
          />
        </div>

        <div className="border-t border-border pt-4">
          <p className="mb-3 text-xs font-semibold uppercase tracking-wide text-secondary">
            Plan Quota Limits
          </p>
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
            <Input
              label="New Leads"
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
              label="Invoices"
              type="number"
              min={1}
              value={voiceLimit}
              onChange={(e) => setVoiceLimit(e.target.value)}
            />
            <Input
              label="Reminders"
              type="number"
              min={1}
              value={smsLimit}
              onChange={(e) => setSmsLimit(e.target.value)}
            />
          </div>
        </div>

        <div className="border-t border-border pt-4">
          <div className="mb-2 flex items-center justify-between">
            <p className="text-xs font-semibold uppercase tracking-wide text-secondary">
              Features List
            </p>
            <Button
              type="button"
              size="sm"
              variant="outline"
              leftIcon={<Plus className="h-3.5 w-3.5" />}
              onClick={handleAddFeature}
            >
              Add Feature
            </Button>
          </div>
          <div className="space-y-2">
            {features.map((feature, index) => (
              <div key={index} className="flex items-center gap-2">
                <div className="flex-1">
                  <Input
                    value={feature}
                    onChange={(e) => handleFeatureChange(index, e.target.value)}
                    placeholder={`Feature #${index + 1}`}
                  />
                </div>
                <button
                  type="button"
                  onClick={() => handleRemoveFeature(index)}
                  className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-border text-danger hover:bg-red-50"
                  aria-label="Remove feature"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            ))}
          </div>
        </div>

        <div className="flex flex-wrap gap-6 border-t border-border pt-4">
          <label className="inline-flex cursor-pointer items-center gap-2 text-sm font-medium text-ink">
            <input
              type="checkbox"
              checked={isActive}
              onChange={(e) => setIsActive(e.target.checked)}
              className="h-4 w-4 rounded border-border text-primary"
            />
            Active (Visible in Mobile App)
          </label>
        </div>

        {error ? (
          <p className="text-xs font-medium text-danger">{error}</p>
        ) : null}
      </div>
    </Modal>
  );
}
