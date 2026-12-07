import React from 'react';
import { AdminShell } from '../../components/layout/AdminShell';
import { AuthGuard } from '../../components/layout/AuthGuard';

export default function DashboardLayout({
  children
}: {
  children: React.ReactNode;
}): React.JSX.Element {
  return (
    <AuthGuard>
      <AdminShell>{children}</AdminShell>
    </AuthGuard>
  );
}
