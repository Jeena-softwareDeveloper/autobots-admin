'use client';

import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import React, { useState } from 'react';
import { ToastViewport } from '../components/ui/ToastViewport';
import { HeaderProvider } from './HeaderContext';

export function AppProviders({
  children
}: {
  children: React.ReactNode;
}): React.JSX.Element {
  const [queryClient] = useState(
    () =>
      new QueryClient({
        defaultOptions: {
          queries: {
            retry: 1,
            staleTime: 15000
          }
        }
      })
  );

  return (
    <QueryClientProvider client={queryClient}>
      <HeaderProvider>
        {children}
        <ToastViewport />
      </HeaderProvider>
    </QueryClientProvider>
  );
}
