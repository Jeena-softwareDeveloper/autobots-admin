'use client';

import { Activity, Cpu, Database, Server } from 'lucide-react';
import Link from 'next/link';
import React from 'react';
import type { AdminOverview } from '../../types/admin.types';
import { formatUptime } from '../../utils/date';
import { Button } from '../ui/Button';
import { Card } from '../ui/Card';

export interface RuntimeHealthCardProps {
  runtime: AdminOverview['runtime'];
  queue: AdminOverview['queue'];
}

function barTone(percent: number): string {
  if (percent >= 85) {
    return 'bg-danger';
  }
  if (percent >= 65) {
    return 'bg-warning';
  }
  return 'bg-primary';
}

export function RuntimeHealthCard({
  runtime,
  queue
}: RuntimeHealthCardProps): React.JSX.Element {
  const { host, process: proc } = runtime;
  const totalRamGb = (host.totalMemMb / 1024).toFixed(1);
  const usedRamGb = (host.usedMemMb / 1024).toFixed(1);
  const cpuPct = Math.min(100, Math.max(0, Math.round(host.cpuUsagePercent)));
  const memPct = Math.min(100, Math.max(0, Math.round(host.memUsagePercent)));

  return (
    <Card className="flex flex-col justify-between">
      <div>
        <div className="flex flex-wrap items-start justify-between gap-2">
          <div className="min-w-0">
            <h2 className="font-heading text-base font-semibold text-ink">
              Host Telemetry & Queue Health
            </h2>
            <p className="truncate text-xs text-secondary">
              {host.platform} ({host.arch}) • {host.cpuModel}
            </p>
          </div>
          <span className="inline-flex shrink-0 items-center gap-1.5 rounded-full border border-emerald-200 bg-emerald-50 px-2.5 py-1 text-xs font-semibold text-success">
            <Server className="h-3.5 w-3.5" />
            {host.cpuCores} vCPU • {totalRamGb} GB RAM
          </span>
        </div>

        <div className="mt-5 space-y-4">
          <div className="space-y-1.5">
            <div className="flex items-center justify-between text-xs">
              <span className="flex items-center gap-1.5 font-medium text-ink">
                <Cpu className="h-3.5 w-3.5 text-primary" />
                Host CPU Usage (Load {host.loadAvg1m.toFixed(2)})
              </span>
              <span className="font-semibold text-secondary">{cpuPct}%</span>
            </div>
            <div className="h-2.5 w-full overflow-hidden rounded-full bg-slate-100">
              <div
                className={`h-full rounded-full transition-all ${barTone(cpuPct)}`}
                style={{ width: `${cpuPct}%` }}
              />
            </div>
          </div>

          <div className="space-y-1.5">
            <div className="flex items-center justify-between text-xs">
              <span className="font-medium text-ink">Host RAM Usage</span>
              <span className="font-semibold text-secondary">
                {usedRamGb} GB / {totalRamGb} GB ({memPct}%)
              </span>
            </div>
            <div className="h-2.5 w-full overflow-hidden rounded-full bg-slate-100">
              <div
                className={`h-full rounded-full transition-all ${barTone(memPct)}`}
                style={{ width: `${memPct}%` }}
              />
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-border bg-canvas px-3 py-2 text-xs">
            <span className="font-medium text-secondary">Node.js Process</span>
            <span className="font-semibold text-ink">
              Uptime {formatUptime(proc.uptimeSeconds)} • Heap {proc.heapUsedMb} MB
              • RSS {proc.rssMb} MB
            </span>
          </div>

          <div className="grid grid-cols-3 gap-3 rounded-xl border border-border bg-canvas p-3">
            <div>
              <p className="flex items-center gap-1 text-[11px] font-medium text-muted">
                <Database className="h-3 w-3" /> Pool Total
              </p>
              <p className="mt-1 font-heading text-lg font-bold text-ink">
                {runtime.dbPoolTotal}
              </p>
            </div>
            <div>
              <p className="text-[11px] font-medium text-muted">Pool Idle</p>
              <p className="mt-1 font-heading text-lg font-bold text-success">
                {runtime.dbPoolIdle}
              </p>
            </div>
            <div>
              <p className="text-[11px] font-medium text-muted">Pool Waiting</p>
              <p
                className={`mt-1 font-heading text-lg font-bold ${
                  runtime.dbPoolWaiting > 0 ? 'text-warning' : 'text-ink'
                }`}
              >
                {runtime.dbPoolWaiting}
              </p>
            </div>
          </div>

          <div className="grid grid-cols-3 gap-3 rounded-xl border border-border bg-surface p-3">
            <div>
              <p className="flex items-center gap-1 text-[11px] font-medium text-muted">
                <Activity className="h-3 w-3" /> Active Jobs
              </p>
              <p className="mt-1 font-heading text-lg font-bold text-primary">
                {queue.activeJobs}
              </p>
            </div>
            <div>
              <p className="text-[11px] font-medium text-muted">Retry Queue</p>
              <p className="mt-1 font-heading text-lg font-bold text-warning">
                {queue.retryJobs}
              </p>
            </div>
            <div>
              <p className="text-[11px] font-medium text-muted">Failed Jobs</p>
              <p
                className={`mt-1 font-heading text-lg font-bold ${
                  queue.failedJobs > 0 ? 'text-danger' : 'text-success'
                }`}
              >
                {queue.failedJobs}
              </p>
            </div>
          </div>
        </div>
      </div>

      <div className="mt-4 flex justify-end">
        <Link href="/jobs?state=failed">
          <Button
            variant={queue.failedJobs > 0 ? 'danger' : 'outline'}
            size="sm"
          >
            Inspect Failed Jobs ({queue.failedJobs})
          </Button>
        </Link>
      </div>
    </Card>
  );
}
