'use client';

import { useQuery } from '@tanstack/react-query';
import { usePathname } from 'next/navigation';
import React, { useState } from 'react';
import { adminService } from '../../services/adminService';
import { useAuthStore } from '../../store/authStore';
import { Sidebar } from './Sidebar';
import { TopHeader } from './TopHeader';

function isDedicatedScrollRoute(pathname: string): boolean {
  return pathname === '/' || pathname.startsWith('/tenants/');
}

export function AdminShell({
  children
}: {
  children: React.ReactNode;
}): React.JSX.Element {
  const pathname = usePathname();
  const [mobileOpen, setMobileOpen] = useState(false);
  const status = useAuthStore((s) => s.status);

  const overviewQuery = useQuery({
    queryKey: ['admin-overview-sidebar'],
    queryFn: () => adminService.getOverview(),
    enabled: status === 'authenticated',
    staleTime: 25000
  });

  const scrollableMain = isDedicatedScrollRoute(pathname);

  return (
    <div className="flex h-screen w-screen overflow-hidden bg-canvas">
      <Sidebar
        failedJobsCount={overviewQuery.data?.queue.failedJobs ?? 0}
        mobileOpen={mobileOpen}
        onCloseMobile={() => setMobileOpen(false)}
      />
      <div className="flex min-w-0 flex-1 flex-col overflow-hidden">
        <TopHeader onOpenMobileMenu={() => setMobileOpen(true)} />
        <main
          className={`flex-1 min-h-0 p-4 lg:p-6 ${
            scrollableMain
              ? 'overflow-y-auto'
              : 'flex flex-col overflow-hidden'
          }`}
        >
          <div
            className={`mx-auto w-full max-w-7xl ${
              scrollableMain ? '' : 'flex flex-1 min-h-0 flex-col'
            }`}
          >
            {children}
          </div>
        </main>
      </div>
    </div>
  );
}
