'use client';

import { useInfiniteQuery } from '@tanstack/react-query';
import { ClipboardList, RefreshCw } from 'lucide-react';
import Link from 'next/link';
import React, { useMemo, useState } from 'react';
import { JobPayloadModal } from '../../../components/admin/JobPayloadModal';
import { Badge } from '../../../components/ui/Badge';
import { Button } from '../../../components/ui/Button';
import { DataTable, type DataTableColumn } from '../../../components/ui/DataTable';
import { EmptyState } from '../../../components/ui/EmptyState';
import { Loader } from '../../../components/ui/Loader';
import { PageHeader } from '../../../providers/HeaderContext';
import { adminService } from '../../../services/adminService';
import type { AuditLogEntry } from '../../../types/admin.types';
import { formatDateTime } from '../../../utils/date';

export default function AuditLogsPage(): React.JSX.Element {
  const [inspectLog, setInspectLog] = useState<AuditLogEntry | null>(null);

  const logsQuery = useInfiniteQuery({
    queryKey: ['admin-audit-logs'],
    queryFn: ({ pageParam }) =>
      adminService.listAuditLogs({
        cursor: pageParam,
        limit: 25
      }),
    initialPageParam: undefined as string | undefined,
    getNextPageParam: (lastPage) => lastPage.nextCursor ?? undefined
  });

  const logs = useMemo(
    () => logsQuery.data?.pages.flatMap((p) => p.items) ?? [],
    [logsQuery.data]
  );

  const headerActions = useMemo(
    () => (
      <Button
        variant="outline"
        size="sm"
        loading={logsQuery.isFetching}
        leftIcon={<RefreshCw className="h-3.5 w-3.5" />}
        onClick={() => void logsQuery.refetch()}
      >
        Refresh
      </Button>
    ),
    [logsQuery]
  );

  const columns: DataTableColumn<AuditLogEntry>[] = [
    {
      key: 'timestamp',
      header: 'Timestamp',
      render: (row) => (
        <span className="text-xs text-secondary">
          {formatDateTime(row.createdAt)}
        </span>
      )
    },
    {
      key: 'admin',
      header: 'Admin',
      render: (row) => (
        <span className="font-medium text-ink">
          {row.adminProfile.fullName || 'Super Admin'}
        </span>
      )
    },
    {
      key: 'tenant',
      header: 'Target Business',
      render: (row) =>
        row.targetTenant ? (
          <Link
            href={`/tenants/${row.targetTenant.id}`}
            className="font-medium text-primary hover:underline"
          >
            {row.targetTenant.businessName}
          </Link>
        ) : (
          <span className="text-xs text-muted">Platform / Queue</span>
        )
    },
    {
      key: 'action',
      header: 'Action',
      render: (row) => <Badge label={row.action} tone="primary" />
    },
    {
      key: 'payload',
      header: 'Payload',
      className: 'text-right',
      render: (row) =>
        row.payloadJson ? (
          <Button
            size="sm"
            variant="outline"
            onClick={() => setInspectLog(row)}
          >
            View Payload
          </Button>
        ) : (
          <span className="text-xs text-muted">—</span>
        )
    }
  ];

  return (
    <div className="flex flex-1 min-h-0 flex-col">
      <PageHeader
        title="Admin Audit Logs"
        subtitle="Immutable trail of tenant edits, plans, quotas & queue retries"
        actions={headerActions}
      />

      {logsQuery.isLoading ? (
        <div className="flex flex-1 items-center justify-center rounded-2xl border border-border bg-surface">
          <Loader label="Loading audit logs..." />
        </div>
      ) : (
        <DataTable
          columns={columns}
          data={logs}
          rowKey={(row) => row.id}
          emptyState={
            <EmptyState
              icon={<ClipboardList className="h-6 w-6" />}
              title="No audit events yet"
              description="Plan updates, quota overrides, and manual job retries will appear here."
            />
          }
          footer={
            <div className="flex items-center justify-between text-xs text-secondary">
              <span>{logs.length} audit events loaded</span>
              {logsQuery.hasNextPage ? (
                <Button
                  size="sm"
                  variant="outline"
                  loading={logsQuery.isFetchingNextPage}
                  onClick={() => void logsQuery.fetchNextPage()}
                >
                  Load More Logs
                </Button>
              ) : null}
            </div>
          }
        />
      )}

      <JobPayloadModal
        open={inspectLog !== null}
        title={inspectLog ? `Audit Payload — ${inspectLog.action}` : 'Audit Payload'}
        payload={inspectLog?.payloadJson}
        onClose={() => setInspectLog(null)}
      />
    </div>
  );
}
