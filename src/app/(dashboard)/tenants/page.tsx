'use client';

import {
  useInfiniteQuery,
  useMutation,
  useQueryClient
} from '@tanstack/react-query';
import { Building2, Edit3, Eye, Plus, Search } from 'lucide-react';
import Link from 'next/link';
import React, { useEffect, useMemo, useState } from 'react';
import { CreateTenantModal } from '../../../components/admin/CreateTenantModal';
import { OAuthStatusList } from '../../../components/admin/OAuthStatusList';
import { TenantEditModal } from '../../../components/admin/TenantEditModal';
import { Button } from '../../../components/ui/Button';
import { DataTable, type DataTableColumn } from '../../../components/ui/DataTable';
import { EmptyState } from '../../../components/ui/EmptyState';
import { Input } from '../../../components/ui/Input';
import { Loader } from '../../../components/ui/Loader';
import { StatusPill } from '../../../components/ui/StatusPill';
import { PageHeader } from '../../../providers/HeaderContext';
import { adminService } from '../../../services/adminService';
import { useToastStore } from '../../../store/toastStore';
import type {
  AdminTenantListItem,
  CreateTenantAdminPayload,
  PlanStatus,
  UpdateTenantFullPayload
} from '../../../types/admin.types';
import { formatShortDate } from '../../../utils/date';
import { formatDisplayPhone } from '../../../utils/formatters';

type FilterStatus = 'ALL' | PlanStatus;

const STATUS_TABS: FilterStatus[] = ['ALL', 'ACTIVE', 'TRIAL', 'SUSPENDED'];

export default function TenantsPage(): React.JSX.Element {
  const queryClient = useQueryClient();
  const showToast = useToastStore((s) => s.showToast);

  const [statusFilter, setStatusFilter] = useState<FilterStatus>('ALL');
  const [searchInput, setSearchInput] = useState('');
  const [debouncedSearch, setDebouncedSearch] = useState('');
  const [editingTenant, setEditingTenant] =
    useState<AdminTenantListItem | null>(null);
  const [createOpen, setCreateOpen] = useState(false);

  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedSearch(searchInput.trim());
    }, 350);
    return () => clearTimeout(timer);
  }, [searchInput]);

  const tenantsQuery = useInfiniteQuery({
    queryKey: ['admin-tenants', statusFilter, debouncedSearch],
    queryFn: ({ pageParam }) =>
      adminService.listTenants({
        cursor: pageParam,
        limit: 20,
        ...(statusFilter !== 'ALL' ? { planStatus: statusFilter } : {}),
        ...(debouncedSearch ? { search: debouncedSearch } : {})
      }),
    initialPageParam: undefined as string | undefined,
    getNextPageParam: (lastPage) => lastPage.nextCursor ?? undefined
  });

  const tenants = useMemo(
    () => tenantsQuery.data?.pages.flatMap((p) => p.items) ?? [],
    [tenantsQuery.data]
  );

  const updateMutation = useMutation({
    mutationFn: ({
      tenantId,
      payload
    }: {
      tenantId: string;
      payload: UpdateTenantFullPayload;
    }) => adminService.updateTenant(tenantId, payload),
    onSuccess: (result) => {
      setEditingTenant(null);
      void queryClient.invalidateQueries({ queryKey: ['admin-tenants'] });
      void queryClient.invalidateQueries({
        queryKey: ['admin-tenant-detail', result.tenant.id]
      });
      void queryClient.invalidateQueries({ queryKey: ['admin-overview'] });
      void queryClient.invalidateQueries({
        queryKey: ['admin-overview-sidebar']
      });
      showToast({ type: 'success', message: 'Tenant settings saved' });
    },
    onError: (error: Error) => {
      showToast({ type: 'error', message: error.message });
    }
  });

  const createMutation = useMutation({
    mutationFn: (payload: CreateTenantAdminPayload) =>
      adminService.createTenant(payload),
    onSuccess: () => {
      setCreateOpen(false);
      void queryClient.invalidateQueries({ queryKey: ['admin-tenants'] });
      void queryClient.invalidateQueries({ queryKey: ['admin-overview'] });
      void queryClient.invalidateQueries({
        queryKey: ['admin-overview-sidebar']
      });
      showToast({ type: 'success', message: 'New tenant onboarded' });
    },
    onError: (error: Error) => {
      showToast({ type: 'error', message: error.message });
    }
  });

  const headerActions = useMemo(
    () => (
      <Button
        size="sm"
        leftIcon={<Plus className="h-4 w-4" />}
        onClick={() => setCreateOpen(true)}
      >
        Add Tenant
      </Button>
    ),
    []
  );

  const columns: DataTableColumn<AdminTenantListItem>[] = [
    {
      key: 'business',
      header: 'Business & Category',
      render: (row) => (
        <div>
          <Link
            href={`/tenants/${row.id}`}
            className="font-semibold text-primary hover:underline"
          >
            {row.businessName}
          </Link>
          <p className="text-xs text-secondary">{row.businessCategory}</p>
        </div>
      )
    },
    {
      key: 'owner',
      header: 'Owner',
      render: (row) => (
        <div>
          <p className="font-medium text-ink">
            {row.ownerProfile.fullName || 'Unnamed Owner'}
          </p>
          <p className="text-xs text-secondary">
            {row.ownerProfile.phone
              ? formatDisplayPhone(row.ownerProfile.phone)
              : row.ownerProfile.email ?? '—'}
          </p>
        </div>
      )
    },
    {
      key: 'plan',
      header: 'Plan & Expiry',
      render: (row) => (
        <div className="space-y-1">
          <StatusPill status={row.planStatus} />
          <p className="text-xs text-muted">
            Expires: {formatShortDate(row.quota?.planExpiresAt)}
          </p>
        </div>
      )
    },
    {
      key: 'usage',
      header: '4-Bot Usage (L / AI / V / S)',
      render: (row) => {
        const u = row.currentMonthUsage;
        const q = row.quota;
        return (
          <div className="space-y-0.5 text-xs text-secondary">
            <p>
              Leads: <span className="font-semibold text-ink">{u?.leadScrapesUsed ?? 0}</span>/
              {q?.monthlyLeadScrapeLimit ?? 500} • AI:{' '}
              <span className="font-semibold text-ink">{u?.aiRepliesUsed ?? 0}</span>/
              {q?.monthlyAiReplyLimit ?? 1000}
            </p>
            <p>
              Voice: <span className="font-semibold text-ink">{u?.voiceBillsUsed ?? 0}</span>/
              {q?.monthlyVoiceBillLimit ?? 100} • SMS:{' '}
              <span className="font-semibold text-ink">{u?.smsSentUsed ?? 0}</span>/
              {q?.monthlySmsLimit ?? 200}
            </p>
          </div>
        );
      }
    },
    {
      key: 'oauth',
      header: 'OAuth Health',
      render: (row) => (
        <OAuthStatusList connections={row.oauthConnections} compact />
      )
    },
    {
      key: 'actions',
      header: 'Actions',
      className: 'text-right',
      render: (row) => (
        <div className="flex justify-end gap-2">
          <Button
            size="sm"
            variant="outline"
            leftIcon={<Edit3 className="h-3.5 w-3.5" />}
            onClick={() => setEditingTenant(row)}
          >
            Edit
          </Button>
          <Link href={`/tenants/${row.id}`}>
            <Button
              size="sm"
              variant="ghost"
              leftIcon={<Eye className="h-3.5 w-3.5" />}
            >
              Inspect
            </Button>
          </Link>
        </div>
      )
    }
  ];

  return (
    <div className="flex flex-1 min-h-0 flex-col gap-4">
      <PageHeader
        title="Tenants & Subscriptions"
        subtitle="Onboard businesses, edit GST details, plans & monthly quotas"
        actions={headerActions}
      />

      <div className="flex shrink-0 flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex flex-wrap gap-1.5">
          {STATUS_TABS.map((tab) => {
            const active = statusFilter === tab;
            return (
              <button
                key={tab}
                type="button"
                onClick={() => setStatusFilter(tab)}
                className={`h-9 rounded-xl border px-3.5 text-xs font-semibold transition-colors ${
                  active
                    ? 'border-primary bg-primary text-white'
                    : 'border-border bg-surface text-secondary hover:bg-canvas'
                }`}
              >
                {tab}
              </button>
            );
          })}
        </div>

        <div className="w-full sm:w-80">
          <Input
            value={searchInput}
            onChange={(e) => setSearchInput(e.target.value)}
            placeholder="Search business name or owner phone..."
            prefixNode={<Search className="h-4 w-4 text-muted" />}
          />
        </div>
      </div>

      {tenantsQuery.isLoading ? (
        <div className="flex flex-1 items-center justify-center rounded-2xl border border-border bg-surface">
          <Loader label="Loading tenants..." />
        </div>
      ) : (
        <DataTable
          columns={columns}
          data={tenants}
          rowKey={(row) => row.id}
          emptyState={
            <EmptyState
              icon={<Building2 className="h-6 w-6" />}
              title="No tenants match this filter"
              description="Try clearing the search query or onboarding a new tenant workspace."
            />
          }
          footer={
            <div className="flex items-center justify-between text-xs text-secondary">
              <span>{tenants.length} tenants loaded</span>
              {tenantsQuery.hasNextPage ? (
                <Button
                  size="sm"
                  variant="outline"
                  loading={tenantsQuery.isFetchingNextPage}
                  onClick={() => void tenantsQuery.fetchNextPage()}
                >
                  Load More Tenants
                </Button>
              ) : null}
            </div>
          }
        />
      )}

      <TenantEditModal
        open={editingTenant !== null}
        tenant={editingTenant}
        loading={updateMutation.isPending}
        onClose={() => setEditingTenant(null)}
        onSave={async (tenantId, payload) => {
          await updateMutation.mutateAsync({ tenantId, payload });
        }}
      />

      <CreateTenantModal
        open={createOpen}
        loading={createMutation.isPending}
        onClose={() => setCreateOpen(false)}
        onCreate={async (payload) => {
          await createMutation.mutateAsync(payload);
        }}
      />
    </div>
  );
}
