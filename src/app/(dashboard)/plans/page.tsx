'use client';

import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import {
  CheckCircle2,
  CreditCard,
  Edit3,
  Eye,
  EyeOff,
  Plus,
  Sparkles,
  Users
} from 'lucide-react';
import React, { useMemo, useState } from 'react';
import { PlanFormModal } from '../../../components/admin/PlanFormModal';
import { Badge } from '../../../components/ui/Badge';
import { Button } from '../../../components/ui/Button';
import { Card } from '../../../components/ui/Card';
import { EmptyState } from '../../../components/ui/EmptyState';
import { Loader } from '../../../components/ui/Loader';
import { PageHeader } from '../../../providers/HeaderContext';
import { planService } from '../../../services/planService';
import { useToastStore } from '../../../store/toastStore';
import type {
  CreateSubscriptionPlanPayload,
  SubscriptionPlanItem,
  UpdateSubscriptionPlanPayload
} from '../../../types/plan.types';
import { formatPaiseToInr } from '../../../utils/currency';

const LEGACY_HIDDEN_CODES = new Set([
  'STARTER_MONTHLY',
  'GROWTH_MONTHLY',
  'SCALE_MONTHLY'
]);

export default function PlansManagementPage(): React.JSX.Element {
  const queryClient = useQueryClient();
  const showToast = useToastStore((s) => s.showToast);

  const [modalOpen, setModalOpen] = useState(false);
  const [editingPlan, setEditingPlan] = useState<SubscriptionPlanItem | null>(
    null
  );
  const [togglingId, setTogglingId] = useState<string | null>(null);
  const [showArchived, setShowArchived] = useState(false);

  const plansQuery = useQuery({
    queryKey: ['admin-plans'],
    queryFn: () => planService.listPlans()
  });

  const createMutation = useMutation({
    mutationFn: (payload: CreateSubscriptionPlanPayload) =>
      planService.createPlan(payload),
    onSuccess: () => {
      setModalOpen(false);
      setEditingPlan(null);
      void queryClient.invalidateQueries({ queryKey: ['admin-plans'] });
      showToast({ type: 'success', message: 'Plan created' });
    },
    onError: (error: Error) => {
      showToast({ type: 'error', message: error.message });
    }
  });

  const updateMutation = useMutation({
    mutationFn: ({
      planId,
      payload
    }: {
      planId: string;
      payload: UpdateSubscriptionPlanPayload;
    }) => planService.updatePlan(planId, payload),
    onSuccess: () => {
      setModalOpen(false);
      setEditingPlan(null);
      setTogglingId(null);
      void queryClient.invalidateQueries({ queryKey: ['admin-plans'] });
      showToast({ type: 'success', message: 'Plan updated' });
    },
    onError: (error: Error) => {
      setTogglingId(null);
      showToast({ type: 'error', message: error.message });
    }
  });

  const headerActions = useMemo(
    () => (
      <Button
        size="sm"
        leftIcon={<Plus className="h-4 w-4" />}
        onClick={() => {
          setEditingPlan(null);
          setModalOpen(true);
        }}
      >
        Create Plan
      </Button>
    ),
    []
  );

  const allPlans = plansQuery.data ?? [];
  const primaryPlans = allPlans.filter(
    (plan) => !(!plan.isActive && LEGACY_HIDDEN_CODES.has(plan.code))
  );
  const archivedPlans = allPlans.filter(
    (plan) => !plan.isActive && LEGACY_HIDDEN_CODES.has(plan.code)
  );
  const visiblePlans = showArchived ? allPlans : primaryPlans;

  return (
    <div className="flex flex-1 min-h-0 flex-col">
      <PageHeader
        title="Plans & Pricing"
        subtitle="Manage live subscription tiers, pricing, badges, and quotas for the mobile app"
        actions={headerActions}
      />

      {plansQuery.isLoading ? (
        <div className="flex flex-1 items-center justify-center rounded-2xl border border-border bg-surface">
          <Loader label="Loading subscription plans..." />
        </div>
      ) : plansQuery.isError ? (
        <div className="flex flex-1 flex-col items-center justify-center gap-3 rounded-2xl border border-border bg-surface p-8 text-center">
          <p className="font-heading text-base font-semibold text-ink">
            Unable to load plans
          </p>
          <p className="text-xs text-secondary">
            Check backend server connectivity and try again.
          </p>
          <Button size="sm" onClick={() => void plansQuery.refetch()}>
            Retry
          </Button>
        </div>
      ) : visiblePlans.length === 0 ? (
        <div className="flex flex-1 items-center justify-center rounded-2xl border border-border bg-surface">
          <EmptyState
            icon={<CreditCard className="h-6 w-6" />}
            title="No subscription plans configured"
            description="Seed Monthly, 3 Months, and 1 Year plans or create one here."
          />
        </div>
      ) : (
        <div className="flex-1 min-h-0 overflow-y-auto pr-1">
          <div className="grid grid-cols-1 gap-5 pb-4 md:grid-cols-2 xl:grid-cols-3">
            {visiblePlans.map((plan) => {
              const displayInr =
                plan.priceInr > 0
                  ? formatPaiseToInr(String(plan.priceInr * 100))
                  : formatPaiseToInr(plan.pricePaise);
              const badge =
                plan.badgeText ?? (plan.isPopular ? 'Popular' : null);
              const features =
                Array.isArray(plan.features) && plan.features.length > 0
                  ? plan.features
                  : Array.isArray(plan.featuresJson)
                    ? plan.featuresJson
                    : [];
              const duration = plan.durationDays || plan.billingCycleDays;
              const leads =
                plan.quotasJson?.leads ?? plan.monthlyLeadScrapeLimit;
              const aiReplies =
                plan.quotasJson?.aiReplies ?? plan.monthlyAiReplyLimit;
              const invoices =
                plan.quotasJson?.invoices ?? plan.monthlyVoiceBillLimit;
              const reminders =
                plan.quotasJson?.reminders ?? plan.monthlySmsLimit;

              return (
                <Card
                  key={plan.id}
                  className={`flex flex-col justify-between ${
                    badge ? 'border-primary/40 ring-1 ring-primary/15' : ''
                  } ${!plan.isActive ? 'opacity-75' : ''}`}
                >
                  <div>
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <div className="flex flex-wrap items-center gap-2">
                          <h2 className="font-heading text-lg font-bold text-ink">
                            {plan.name}
                          </h2>
                          {badge ? (
                            <span className="inline-flex items-center gap-1 rounded-full border border-blue-200 bg-blue-50 px-2.5 py-0.5 text-[11px] font-semibold text-primary">
                              <Sparkles className="h-3 w-3" /> {badge}
                            </span>
                          ) : null}
                        </div>
                        <p className="mt-0.5 font-mono text-[11px] text-muted">
                          {plan.code} · {plan.billingCycle} · Order #{plan.sortOrder}
                        </p>
                      </div>

                      <Badge
                        label={plan.isActive ? 'Active' : 'Hidden'}
                        tone={plan.isActive ? 'success' : 'neutral'}
                      />
                    </div>

                    {plan.description ? (
                      <p className="mt-2.5 text-xs text-secondary">
                        {plan.description}
                      </p>
                    ) : null}

                    <div className="mt-4 flex items-baseline justify-between rounded-xl border border-border bg-canvas px-3.5 py-3">
                      <div className="flex items-baseline gap-1.5">
                        <span className="font-heading text-2xl font-bold text-ink">
                          {displayInr}
                        </span>
                        <span className="text-xs font-medium text-secondary">
                          / {duration} days
                        </span>
                        {plan.priceUsd ? (
                          <span className="ml-1 text-xs font-medium text-muted">
                            (${plan.priceUsd})
                          </span>
                        ) : null}
                      </div>

                      <span className="inline-flex items-center gap-1 text-xs font-medium text-secondary">
                        <Users className="h-3.5 w-3.5 text-muted" />
                        {plan._count?.tenants ?? 0}
                      </span>
                    </div>

                    <div className="mt-4 grid grid-cols-2 gap-2 text-xs">
                      <div className="rounded-xl border border-border bg-surface px-3 py-2">
                        <p className="text-[11px] text-muted">New Leads</p>
                        <p className="font-semibold text-ink">
                          {leads.toLocaleString('en-IN')}
                        </p>
                      </div>
                      <div className="rounded-xl border border-border bg-surface px-3 py-2">
                        <p className="text-[11px] text-muted">AI Replies</p>
                        <p className="font-semibold text-ink">
                          {aiReplies.toLocaleString('en-IN')}
                        </p>
                      </div>
                      <div className="rounded-xl border border-border bg-surface px-3 py-2">
                        <p className="text-[11px] text-muted">Invoices</p>
                        <p className="font-semibold text-ink">
                          {invoices.toLocaleString('en-IN')}
                        </p>
                      </div>
                      <div className="rounded-xl border border-border bg-surface px-3 py-2">
                        <p className="text-[11px] text-muted">Reminders</p>
                        <p className="font-semibold text-ink">
                          {reminders.toLocaleString('en-IN')}
                        </p>
                      </div>
                    </div>

                    {features.length > 0 ? (
                      <ul className="mt-4 space-y-1.5 text-xs text-secondary">
                        {features.map((feat, idx) => (
                          <li key={idx} className="flex items-start gap-2">
                            <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-success" />
                            <span>{feat}</span>
                          </li>
                        ))}
                      </ul>
                    ) : null}
                  </div>

                  <div className="mt-5 flex items-center justify-between gap-2 border-t border-border pt-3.5">
                    <Button
                      size="sm"
                      variant="outline"
                      leftIcon={
                        plan.isActive ? (
                          <EyeOff className="h-3.5 w-3.5" />
                        ) : (
                          <Eye className="h-3.5 w-3.5" />
                        )
                      }
                      loading={togglingId === plan.id && updateMutation.isPending}
                      onClick={() => {
                        setTogglingId(plan.id);
                        updateMutation.mutate({
                          planId: plan.id,
                          payload: { isActive: !plan.isActive }
                        });
                      }}
                    >
                      {plan.isActive ? 'Hide Plan' : 'Show Plan'}
                    </Button>

                    <Button
                      size="sm"
                      variant="primary"
                      leftIcon={<Edit3 className="h-3.5 w-3.5" />}
                      onClick={() => {
                        setEditingPlan(plan);
                        setModalOpen(true);
                      }}
                    >
                      Edit
                    </Button>
                  </div>
                </Card>
              );
            })}
          </div>

          {archivedPlans.length > 0 ? (
            <div className="pb-4">
              <button
                type="button"
                onClick={() => setShowArchived((prev) => !prev)}
                className="text-xs font-semibold text-secondary underline hover:text-ink"
              >
                {showArchived
                  ? 'Hide archived legacy plans'
                  : `Show archived legacy plans (${archivedPlans.length})`}
              </button>
            </div>
          ) : null}
        </div>
      )}

      <PlanFormModal
        open={modalOpen}
        plan={editingPlan}
        loading={createMutation.isPending || updateMutation.isPending}
        onClose={() => {
          setModalOpen(false);
          setEditingPlan(null);
        }}
        onCreate={async (payload) => {
          await createMutation.mutateAsync(payload);
        }}
        onUpdate={async (planId, payload) => {
          await updateMutation.mutateAsync({ planId, payload });
        }}
      />
    </div>
  );
}
