'use client';

import React, { useEffect, useState } from 'react';
import type { PlanStatus, UpdateTenantPlanPayload } from '../../types/admin.types';
import { updateTenantPlanSchema } from '../../validations/admin.validation';
import { Button } from '../ui/Button';
import { Input } from '../ui/Input';
import { Modal } from '../ui/Modal';
import { Select } from '../ui/Select';

export interface PlanControlModalProps {
  open: boolean;
  businessName: string;
  currentPlanStatus: PlanStatus;
  currentPlanExpiresAt: string | null;
  loading?: boolean;
  onClose: () => void;
  onSave: (payload: UpdateTenantPlanPayload) => Promise<void> | void;
}

function toDateInputValue(isoString: string | null): string {
  if (!isoString) {
    return '';
  }
  const date = new Date(isoString);
  if (Number.isNaN(date.getTime())) {
    return '';
  }
  return date.toISOString().slice(0, 10);
}

export function PlanControlModal({
  open,
  businessName,
  currentPlanStatus,
  currentPlanExpiresAt,
  loading = false,
  onClose,
  onSave
}: PlanControlModalProps): React.JSX.Element {
  const [planStatus, setPlanStatus] = useState<PlanStatus>(currentPlanStatus);
  const [expiryDate, setExpiryDate] = useState<string>(
    toDateInputValue(currentPlanExpiresAt)
  );
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (open) {
      setPlanStatus(currentPlanStatus);
      setExpiryDate(toDateInputValue(currentPlanExpiresAt));
      setError(null);
    }
  }, [open, currentPlanStatus, currentPlanExpiresAt]);

  const setDaysFromNow = (days: number): void => {
    const next = new Date(Date.now() + days * 24 * 60 * 60 * 1000);
    setExpiryDate(next.toISOString().slice(0, 10));
  };

  const handleConfirm = async (): Promise<void> => {
    const planExpiresAt = expiryDate.trim()
      ? `${expiryDate.trim()}T23:59:59.999Z`
      : null;

    const parsed = updateTenantPlanSchema.safeParse({
      planStatus,
      planExpiresAt
    });

    if (!parsed.success) {
      setError(parsed.error.issues[0]?.message ?? 'Invalid plan settings');
      return;
    }

    setError(null);
    await onSave(parsed.data);
  };

  return (
    <Modal
      open={open}
      title={`Manage Plan — ${businessName}`}
      onClose={onClose}
      footer={
        <>
          <Button variant="outline" onClick={onClose}>
            Cancel
          </Button>
          <Button
            variant={planStatus === 'SUSPENDED' ? 'danger' : 'primary'}
            loading={loading}
            onClick={() => void handleConfirm()}
          >
            {planStatus === 'SUSPENDED' ? 'Suspend Tenant' : 'Save Plan'}
          </Button>
        </>
      }
    >
      <div className="space-y-4">
        <Select
          label="Subscription Status"
          value={planStatus}
          onChange={(e) => setPlanStatus(e.target.value as PlanStatus)}
          options={[
            { value: 'ACTIVE', label: 'ACTIVE (Full Access)' },
            { value: 'TRIAL', label: 'TRIAL (Time-Limited)' },
            { value: 'SUSPENDED', label: 'SUSPENDED (Kill-Switch)' }
          ]}
        />

        <div>
          <Input
            label="Plan Expiry Date (Optional)"
            type="date"
            value={expiryDate}
            onChange={(e) => setExpiryDate(e.target.value)}
            helperText="Leave blank for no automatic expiry cutoff."
          />
          <div className="mt-2 flex flex-wrap gap-2">
            <Button
              size="sm"
              variant="outline"
              onClick={() => setDaysFromNow(14)}
            >
              +14 Days
            </Button>
            <Button
              size="sm"
              variant="outline"
              onClick={() => setDaysFromNow(30)}
            >
              +30 Days
            </Button>
            <Button
              size="sm"
              variant="outline"
              onClick={() => setDaysFromNow(365)}
            >
              +1 Year
            </Button>
            <Button
              size="sm"
              variant="ghost"
              onClick={() => setExpiryDate('')}
            >
              Clear Expiry
            </Button>
          </div>
        </div>

        {planStatus === 'SUSPENDED' ? (
          <div className="rounded-xl border border-red-200 bg-red-50 p-3 text-xs text-red-900">
            Suspending this tenant immediately invalidates the API cache and blocks all mobile and bot operations with HTTP 402.
          </div>
        ) : null}

        {error ? <p className="text-xs text-danger">{error}</p> : null}
      </div>
    </Modal>
  );
}
