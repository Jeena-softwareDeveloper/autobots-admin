'use client';

import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { Edit3 } from 'lucide-react';
import { useParams } from 'next/navigation';
import React, { useMemo, useState } from 'react';
import { JobPayloadModal } from '../../../../components/admin/JobPayloadModal';
import { OAuthStatusList } from '../../../../components/admin/OAuthStatusList';
import { QuotaEditorForm } from '../../../../components/admin/QuotaEditorForm';
import { TenantEditModal } from '../../../../components/admin/TenantEditModal';
import { Badge } from '../../../../components/ui/Badge';
import { Button } from '../../../../components/ui/Button';
import { Card } from '../../../../components/ui/Card';
import { Loader } from '../../../../components/ui/Loader';
import { StatusPill } from '../../../../components/ui/StatusPill';
import { PageHeader } from '../../../../providers/HeaderContext';
import { adminService } from '../../../../services/adminService';
import { useToastStore } from '../../../../store/toastStore';
import type {
  UpdateTenantFullPayload,
  UpdateTenantQuotaPayload
} from '../../../../types/admin.types';
import { formatDateTime, formatShortDate } from '../../../../utils/date';
import { formatDisplayPhone } from '../../../../utils/formatters';

export default function TenantDetailPage(): React.JSX.Element {
  const params = useParams<{ tenantId: string }>();
  const tenantId = params.tenantId;
  const queryClient = useQueryClient();
  const showToast = useToastStore((s) => s.showToast);

  const [editModalOpen, setEditModalOpen] = useState(false);
  const [inspectPayload, setInspectPayload] = useState<{
    title: string;
    payload: unknown;
  } | null>(null);

  const tenantQuery = useQuery({
    queryKey: ['admin-tenant-detail', tenantId],
    queryFn: () => adminService.getTenantDetail(tenantId),
    enabled: Boolean(tenantId)
  });

  const updateMutation = useMutation({
    mutationFn: (payload: UpdateTenantFullPayload) =>
      adminService.updateTenant(tenantId, payload),
    onSuccess: () => {
      setEditModalOpen(false);
      void queryClient.invalidateQueries({
        queryKey: ['admin-tenant-detail', tenantId]
      });
      void queryClient.invalidateQueries({ queryKey: ['admin-tenants'] });
      void queryClient.invalidateQueries({ queryKey: ['admin-overview'] });
      void queryClient.invalidateQueries({
        queryKey: ['admin-overview-sidebar']
      });
      showToast({ type: 'success', message: 'Tenant profile, plan & quotas saved' });
    },
    onError: (error: Error) => {
      showToast({ type: 'error', message: error.message });
    }
  });

  const quotaMutation = useMutation({
    mutationFn: (payload: UpdateTenantQuotaPayload) =>
      adminService.updateTenantQuota(tenantId, payload),
    onSuccess: () => {
      void queryClient.invalidateQueries({
        queryKey: ['admin-tenant-detail', tenantId]
      });
      void queryClient.invalidateQueries({ queryKey: ['admin-tenants'] });
      showToast({ type: 'success', message: 'Tenant quota limits saved' });
    },
    onError: (error: Error) => {
      showToast({ type: 'error', message: error.message });
    }
  });

  const tenant = tenantQuery.data;

  const headerSubtitle = useMemo(() => {
    if (!tenant) {
      return 'Loading tenant workspace...';
    }
    const parts = [
      tenant.businessCategory,
      tenant.gstin ? `GSTIN: ${tenant.gstin}` : null,
      `Expires: ${formatShortDate(tenant.quota?.planExpiresAt)}`
    ].filter(Boolean);
    return parts.join(' • ');
  }, [tenant]);

  const headerActions = useMemo(() => {
    if (!tenant) {
      return undefined;
    }
    return (
      <>
        <StatusPill status={tenant.planStatus} />
        <Button
          size="sm"
          variant={tenant.planStatus === 'SUSPENDED' ? 'primary' : 'outline'}
          leftIcon={<Edit3 className="h-4 w-4" />}
          onClick={() => setEditModalOpen(true)}
        >
          Edit Tenant & Plan
        </Button>
      </>
    );
  }, [tenant]);

  if (tenantQuery.isLoading || !tenant) {
    return (
      <>
        <PageHeader
          title="Tenant Inspector"
          subtitle="Loading tenant workspace..."
          backHref="/tenants"
        />
        <Loader label="Loading tenant workspace details..." />
      </>
    );
  }

  const latestUsage = tenant.usages[0] ?? null;

  return (
    <div className="space-y-6">
      <PageHeader
        title={tenant.businessName}
        subtitle={headerSubtitle}
        backHref="/tenants"
        actions={headerActions}
      />

      <QuotaEditorForm
        quota={tenant.quota}
        currentUsage={latestUsage}
        loading={quotaMutation.isPending}
        onSave={async (payload) => {
          await quotaMutation.mutateAsync(payload);
        }}
      />

      <OAuthStatusList connections={tenant.oauthConnections} />

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <Card>
          <h3 className="font-heading text-base font-semibold text-ink">
            Owner & Workspace Team
          </h3>
          <div className="mt-3 rounded-xl border border-border bg-canvas p-3 text-xs">
            <p className="font-semibold text-ink">
              Owner: {tenant.ownerProfile.fullName || 'Unnamed Owner'}
            </p>
            <p className="text-secondary">
              {[
                tenant.ownerProfile.phone
                  ? formatDisplayPhone(tenant.ownerProfile.phone)
                  : null,
                tenant.ownerProfile.email
              ]
                .filter(Boolean)
                .join(' • ') || '—'}
            </p>
            {tenant.businessAddress ? (
              <p className="mt-1 text-muted">{tenant.businessAddress}</p>
            ) : null}
          </div>

          <div className="mt-4 overflow-x-auto">
            <table className="min-w-full divide-y divide-border text-left text-xs">
              <thead>
                <tr className="text-secondary">
                  <th className="py-2 pr-3 font-semibold">Member</th>
                  <th className="py-2 pr-3 font-semibold">Phone</th>
                  <th className="py-2 font-semibold">Role</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {tenant.members.map((member) => (
                  <tr key={member.id}>
                    <td className="py-2.5 pr-3 font-medium text-ink">
                      {member.profile.fullName || 'Unnamed'}
                    </td>
                    <td className="py-2.5 pr-3 text-secondary">
                      {member.profile.phone
                        ? formatDisplayPhone(member.profile.phone)
                        : member.profile.email ?? '—'}
                    </td>
                    <td className="py-2.5">
                      <Badge label={member.role} tone="primary" />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Card>

        <Card>
          <h3 className="font-heading text-base font-semibold text-ink">
            Bot Configuration Flags
          </h3>
          {tenant.botConfig ? (
            <div className="mt-4 grid grid-cols-2 gap-3 text-xs">
              <div className="rounded-xl border border-border bg-canvas p-3">
                <p className="text-muted">Bot 1 Auto Outreach</p>
                <p className="mt-1 font-semibold text-ink">
                  {tenant.botConfig.autoOutreachEnabled ? 'Enabled' : 'Disabled'}
                </p>
              </div>
              <div className="rounded-xl border border-border bg-canvas p-3">
                <p className="text-muted">Bot 2 AI Closer</p>
                <p className="mt-1 font-semibold text-ink">
                  {tenant.botConfig.aiCloserEnabled ? 'Enabled' : 'Disabled'}
                </p>
              </div>
              <div className="rounded-xl border border-border bg-canvas p-3">
                <p className="text-muted">Bot 4 Auto Recovery</p>
                <p className="mt-1 font-semibold text-ink">
                  {tenant.botConfig.autoRecoveryEnabled ? 'Enabled' : 'Disabled'}
                </p>
              </div>
              <div className="rounded-xl border border-border bg-canvas p-3">
                <p className="text-muted">Pre-Due Reminder Lead</p>
                <p className="mt-1 font-semibold text-ink">
                  {tenant.botConfig.reminderDaysBefore} days before due
                </p>
              </div>
            </div>
          ) : (
            <p className="mt-3 text-xs text-muted">No BotConfig recorded.</p>
          )}
        </Card>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <Card>
          <h3 className="font-heading text-base font-semibold text-ink">
            6-Month Usage History
          </h3>
          <div className="mt-3 overflow-x-auto">
            <table className="min-w-full divide-y divide-border text-left text-xs">
              <thead>
                <tr className="text-secondary">
                  <th className="py-2 pr-3 font-semibold">Month</th>
                  <th className="py-2 pr-3 font-semibold">Leads</th>
                  <th className="py-2 pr-3 font-semibold">AI Replies</th>
                  <th className="py-2 pr-3 font-semibold">Voice Bills</th>
                  <th className="py-2 font-semibold">SMS</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {tenant.usages.length === 0 ? (
                  <tr>
                    <td colSpan={5} className="py-4 text-center text-muted">
                      No metered usage recorded yet.
                    </td>
                  </tr>
                ) : (
                  tenant.usages.map((u) => (
                    <tr key={u.id}>
                      <td className="py-2.5 pr-3 font-semibold text-ink">
                        {u.periodKey}
                      </td>
                      <td className="py-2.5 pr-3 text-secondary">
                        {u.leadScrapesUsed}
                      </td>
                      <td className="py-2.5 pr-3 text-secondary">
                        {u.aiRepliesUsed}
                      </td>
                      <td className="py-2.5 pr-3 text-secondary">
                        {u.voiceBillsUsed}
                      </td>
                      <td className="py-2.5 text-secondary">{u.smsSentUsed}</td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </Card>

        <Card>
          <h3 className="font-heading text-base font-semibold text-ink">
            Recent Admin Actions
          </h3>
          <div className="mt-3 space-y-2.5">
            {tenant.recentAuditLogs.length === 0 ? (
              <p className="py-4 text-center text-xs text-muted">
                No admin actions recorded for this tenant.
              </p>
            ) : (
              tenant.recentAuditLogs.map((log) => (
                <div
                  key={log.id}
                  className="flex items-center justify-between rounded-xl border border-border bg-canvas px-3 py-2.5 text-xs"
                >
                  <div>
                    <Badge label={log.action} tone="primary" />
                    <p className="mt-1 text-secondary">
                      By {log.adminProfile.fullName || 'Super Admin'} •{' '}
                      {formatDateTime(log.createdAt)}
                    </p>
                  </div>
                  {log.payloadJson ? (
                    <Button
                      size="sm"
                      variant="ghost"
                      onClick={() =>
                        setInspectPayload({
                          title: log.action,
                          payload: log.payloadJson
                        })
                      }
                    >
                      JSON
                    </Button>
                  ) : null}
                </div>
              ))
            )}
          </div>
        </Card>
      </div>

      <TenantEditModal
        open={editModalOpen}
        tenant={tenant}
        loading={updateMutation.isPending}
        onClose={() => setEditModalOpen(false)}
        onSave={async (_id, payload) => {
          await updateMutation.mutateAsync(payload);
        }}
      />

      <JobPayloadModal
        open={inspectPayload !== null}
        title={inspectPayload?.title ?? 'Payload'}
        payload={inspectPayload?.payload}
        onClose={() => setInspectPayload(null)}
      />
    </div>
  );
}
