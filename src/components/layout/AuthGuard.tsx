'use client';

import { useRouter } from 'next/navigation';
import React, { useEffect } from 'react';
import { useAuthStore } from '../../store/authStore';
import { Loader } from '../ui/Loader';

export function AuthGuard({
  children
}: {
  children: React.ReactNode;
}): React.JSX.Element {
  const router = useRouter();
  const status = useAuthStore((s) => s.status);
  const profile = useAuthStore((s) => s.profile);
  const hydrateSession = useAuthStore((s) => s.hydrateSession);

  useEffect(() => {
    void hydrateSession();
  }, [hydrateSession]);

  useEffect(() => {
    if (
      status === 'unauthenticated' ||
      (status === 'authenticated' && profile?.platformRole !== 'SUPER_ADMIN')
    ) {
      router.replace('/login');
    }
  }, [status, profile?.platformRole, router]);

  if (status === 'hydrating') {
    return <Loader fullScreen label="Verifying Super Admin session..." />;
  }

  if (status !== 'authenticated' || profile?.platformRole !== 'SUPER_ADMIN') {
    return <Loader fullScreen label="Redirecting to login..." />;
  }

  return <>{children}</>;
}
