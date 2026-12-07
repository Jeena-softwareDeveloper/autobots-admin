'use client';

import {
  useInfiniteQuery,
  useMutation,
  useQueryClient
} from '@tanstack/react-query';
import { Activity, Copy, RefreshCw, RotateCcw } from 'lucide-react';
import { useSearchParams } from 'next/navigation';
import React, { Suspense, useMemo, useState } from 'react';
import { JobPayloadModal } from '../../../components/admin/JobPayloadModal';
import { Button } from '../../../components/ui/Button';
import { DataTable, type DataTableColumn } from '../../../components/ui/DataTable';
import { EmptyState } from '../../../components/ui/EmptyState';
import { Loader } from '../../../components/ui/Loader';
import { Select } from '../../../components/ui/Select';
import { StatusPill } from '../../../components/ui/StatusPill';
import { PageHeader } from '../../../providers/HeaderContext';
import { adminService } from '../../../services/adminService';
import { useToastStore } from '../../../store/toastStore';
import type { PgBossJobItem, PgBossJobState } from '../../../types/admin.types';
import { formatDateTime } from '../../../utils/date';
import { truncateId } from '../../../utils/formatters';

const JOB_STATES: PgBossJobState[] = [
  'failed',
  'active',
  'retry',
  'created',
  'completed'
];

const QUEUE_OPTIONS = [
  { value: '', label: 'All Queues' },
  { value: 'otp.dispatch', label: 'otp.dispatch' },
  { value: 'knowledge.ingest', label: 'knowledge.ingest' },
  { value: 'leads.discover', label: 'leads.discover' },
  { value: 'leads.meta_ingest', label: 'leads.meta_ingest' },
  { value: 'leads.outreach', label: 'leads.outreach' },
  { value: 'inbox.ai_reply', label: 'inbox.ai_reply' },
  { value: 'billing.dispatch_invoice', label: 'billing.dispatch_invoice' },
  { value: 'recovery.daily_sweep', label: 'recovery.daily_sweep' },
  { value: 'recovery.send_payment_link', label: 'recovery.send_payment_link' },
  { value: 'recovery.send_receipt', label: 'recovery.send_receipt' }
];

function JobsMonitorContent(): React.JSX.Element {
  const searchParams = useSearchParams();
  const initialParam = searchParams.get('state') as PgBossJobState | null;
  const initialState: PgBossJobState =
    initialParam && JOB_STATES.includes(initialParam) ? initialParam : 'failed';

  const queryClient = useQueryClient();
  const showToast = useToastStore((s) => s.showToast);

  const [stateFilter, setStateFilter] = useState<PgBossJobState>(initialState);
  const [queueFilter, setQueueFilter] = useState('');
  const [retryingJobId, setRetryingJobId] = useState<string | null>(null);
  const [inspectJob, setInspectJob] = useState<PgBossJobItem | null>(null);

  const jobsQuery = useInfiniteQuery({
    queryKey: ['admin-jobs', stateFilter, queueFilter],
    queryFn: ({ pageParam }) =>
      adminService.listJobs({
        cursor: pageParam,
        limit: 25,
        state: stateFilter,
        ...(queueFilter ? { name: queueFilter } : {})
      }),
    initialPageParam: undefined as string | undefined,
    getNextPageParam: (lastPage) => lastPage.nextCursor ?? undefined
  });

  const jobs = useMemo(
    () => jobsQuery.data?.pages.flatMap((p) => p.items) ?? [],
    [jobsQuery.data]
  );

  const retryMutation = useMutation({
    mutationFn: (jobId: string) => adminService.retryJob(jobId),
    onSuccess: (res) => {
      setRetryingJobId(null);
      void queryClient.invalidateQueries({ queryKey: ['admin-jobs'] });
      void queryClient.invalidateQueries({ queryKey: ['admin-overview'] });
      void queryClient.invalidateQueries({ queryKey: ['admin-overview-sidebar'] });
      showToast({
        type: 'success',
        message: `Job ${truncateId(res.jobId)} requeued on ${res.queueName}`
      });
    },
    onError: (error: Error) => {
      setRetryingJobId(null);
      showToast({ type: 'error', message: error.message });
    }
  });

  const headerActions = useMemo(
    () => (
      <Button
        variant="outline"
        size="sm"
        loading={jobsQuery.isFetching}
        leftIcon={<RefreshCw className="h-3.5 w-3.5" />}
        onClick={() => void jobsQuery.refetch()}
      >
        Refresh
      </Button>
    ),
    [jobsQuery]
  );

  const handleCopyId = async (jobId: string): Promise<void> => {
    if (typeof navigator !== 'undefined' && navigator.clipboard) {
      await navigator.clipboard.writeText(jobId);
      showToast({ type: 'info', message: 'Job ID copied' });
    }
  };

  const columns: DataTableColumn<PgBossJobItem>[] = [
    {
      key: 'id',
      header: 'Job ID',
      render: (row) => (
        <button
          type="button"
          onClick={() => void handleCopyId(row.id)}
          className="inline-flex items-center gap-1.5 font-mono text-xs text-ink hover:text-primary"
          title={row.id}
        >
          {truncateId(row.id)}
          <Copy className="h-3 w-3 text-muted" />
        </button>
      )
    },
    {
      key: 'queue',
      header: 'Queue Name',
      render: (row) => (
        <span className="font-mono text-xs font-semibold text-primary">
          {row.name}
        </span>
      )
    },
    {
      key: 'state',
      header: 'State',
      render: (row) => <StatusPill status={row.state} />
    },
    {
      key: 'retries',
      header: 'Retries',
      render: (row) => (
        <span className="font-medium text-ink">{row.retryCount}</span>
      )
    },
    {
      key: 'created',
      header: 'Created On',
      render: (row) => (
        <span className="text-xs text-secondary">
          {formatDateTime(row.createdOn)}
        </span>
      )
    },
    {
      key: 'output',
      header: 'Output',
      render: (row) =>
        row.output ? (
          <Button
            size="sm"
            variant="ghost"
            onClick={() => setInspectJob(row)}
          >
            Inspect
          </Button>
        ) : (
          <span className="text-xs text-muted">—</span>
        )
    },
    {
      key: 'action',
      header: 'Action',
      className: 'text-right',
      render: (row) => (
        <div className="flex justify-end">
          {row.state === 'failed' || row.state === 'retry' ? (
            <Button
              size="sm"
              variant="outline"
              leftIcon={<RotateCcw className="h-3.5 w-3.5" />}
              loading={retryingJobId === row.id && retryMutation.isPending}
              onClick={() => {
                setRetryingJobId(row.id);
                retryMutation.mutate(row.id);
              }}
            >
              Retry
            </Button>
          ) : null}
        </div>
      )
    }
  ];

  return (
    <div className="flex flex-1 min-h-0 flex-col gap-4">
      <PageHeader
        title="pg-boss Job Monitor"
        subtitle="Inspect background worker queues and retry failed executions"
        actions={headerActions}
      />

      <div className="flex shrink-0 flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex flex-wrap gap-1.5">
          {JOB_STATES.map((state) => {
            const active = stateFilter === state;
            return (
              <button
                key={state}
                type="button"
                onClick={() => setStateFilter(state)}
                className={`h-9 rounded-xl border px-3.5 text-xs font-semibold capitalize transition-colors ${
                  active
                    ? 'border-primary bg-primary text-white'
                    : 'border-border bg-surface text-secondary hover:bg-canvas'
                }`}
              >
                {state}
              </button>
            );
          })}
        </div>

        <div className="w-full sm:w-64">
          <Select
            value={queueFilter}
            onChange={(e) => setQueueFilter(e.target.value)}
            options={QUEUE_OPTIONS}
          />
        </div>
      </div>

      {jobsQuery.isLoading ? (
        <div className="flex flex-1 items-center justify-center rounded-2xl border border-border bg-surface">
          <Loader label="Loading pg-boss jobs..." />
        </div>
      ) : (
        <DataTable
          columns={columns}
          data={jobs}
          rowKey={(row) => row.id}
          emptyState={
            <EmptyState
              icon={<Activity className="h-6 w-6" />}
              title={`No ${stateFilter} jobs`}
              description="Background queue jobs matching the selected state and queue will appear here."
            />
          }
          footer={
            <div className="flex items-center justify-between text-xs text-secondary">
              <span>{jobs.length} jobs loaded</span>
              {jobsQuery.hasNextPage ? (
                <Button
                  size="sm"
                  variant="outline"
                  loading={jobsQuery.isFetchingNextPage}
                  onClick={() => void jobsQuery.fetchNextPage()}
                >
                  Load More Jobs
                </Button>
              ) : null}
            </div>
          }
        />
      )}

      <JobPayloadModal
        open={inspectJob !== null}
        title={inspectJob ? `Job Output — ${inspectJob.name}` : 'Job Output'}
        payload={inspectJob?.output}
        onClose={() => setInspectJob(null)}
      />
    </div>
  );
}

export default function JobsMonitorPage(): React.JSX.Element {
  return (
    <Suspense fallback={<Loader label="Loading job monitor..." />}>
      <JobsMonitorContent />
    </Suspense>
  );
}
