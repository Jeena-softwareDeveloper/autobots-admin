'use client';

import { useQuery } from '@tanstack/react-query';
import {
  Building2,
  FileText,
  IndianRupee,
  RefreshCw,
  Users
} from 'lucide-react';
import React, { useMemo, useState } from 'react';
import { RuntimeHealthCard } from '../../components/admin/RuntimeHealthCard';
import { UsageSummaryCard } from '../../components/admin/UsageSummaryCard';
import { Button } from '../../components/ui/Button';
import { Loader } from '../../components/ui/Loader';
import { StatCard } from '../../components/ui/StatCard';
import { PageHeader } from '../../providers/HeaderContext';
import { adminService } from '../../services/adminService';
import { formatPaiseToInr } from '../../utils/currency';

export default function OverviewDashboardPage(): React.JSX.Element {
  const [autoRefresh, setAutoRefresh] = useState(true);

  const overviewQuery = useQuery({
    queryKey: ['admin-overview'],
    queryFn: () => adminService.getOverview(),
    refetchInterval: autoRefresh ? 30000 : false
  });

  const data = overviewQuery.data;

  const headerActions = useMemo(
    () => (
      <>
        <label className="hidden cursor-pointer items-center gap-2 rounded-xl border border-border bg-canvas px-3 py-1.5 text-xs font-medium text-ink sm:inline-flex">
          <input
            type="checkbox"
            checked={autoRefresh}
            onChange={(e) => setAutoRefresh(e.target.checked)}
            className="h-3.5 w-3.5 rounded border-border text-primary"
          />
          Auto-refresh (30s)
        </label>
        <Button
          variant="outline"
          size="sm"
          loading={overviewQuery.isFetching}
          leftIcon={<RefreshCw className="h-3.5 w-3.5" />}
          onClick={() => void overviewQuery.refetch()}
        >
          Refresh
        </Button>
      </>
    ),
    [autoRefresh, overviewQuery]
  );

  return (
    <div className="space-y-6">
      <PageHeader
        title="Platform Overview"
        subtitle="Real-time aggregates across tenants, 4 Autobots, host telemetry & pg-boss"
        actions={headerActions}
      />

      {overviewQuery.isLoading || !data ? (
        <Loader label="Loading platform overview..." />
      ) : (
        <>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
            <StatCard
              label="Total Tenants"
              value={data.tenants.total.toLocaleString('en-IN')}
              subtitle={`${data.tenants.active} active / ${data.tenants.trial} trial / ${data.tenants.suspended} suspended`}
              tone="primary"
              icon={<Building2 className="h-4 w-4" />}
            />
            <StatCard
              label="Total Leads Processed"
              value={data.bots.totalLeads.toLocaleString('en-IN')}
              subtitle="Across Meta Ads, Maps, WhatsApp & Manual"
              icon={<Users className="h-4 w-4" />}
            />
            <StatCard
              label="Total Invoices Generated"
              value={data.bots.totalInvoices.toLocaleString('en-IN')}
              subtitle="Voice AI & manual GST invoices"
              icon={<FileText className="h-4 w-4" />}
            />
            <StatCard
              label="Total Collected Revenue"
              value={formatPaiseToInr(data.bots.totalCollectedPaise)}
              subtitle="Settled invoices platform-wide"
              tone="success"
              icon={<IndianRupee className="h-4 w-4" />}
            />
          </div>

          <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
            <UsageSummaryCard usage={data.currentMonthUsage} />
            <RuntimeHealthCard runtime={data.runtime} queue={data.queue} />
          </div>
        </>
      )}
    </div>
  );
}
