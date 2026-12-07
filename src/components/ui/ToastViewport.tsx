'use client';

import {
  AlertCircle,
  AlertTriangle,
  CheckCircle2,
  Info,
  X
} from 'lucide-react';
import React from 'react';
import { useToastStore, type ToastType } from '../../store/toastStore';

const STYLES: Record<ToastType, string> = {
  success: 'border-emerald-200 bg-emerald-50 text-emerald-900',
  error: 'border-red-200 bg-red-50 text-red-900',
  warning: 'border-orange-200 bg-orange-50 text-orange-900',
  info: 'border-blue-200 bg-blue-50 text-blue-900'
};

function ToastIcon({ type }: { type: ToastType }): React.JSX.Element {
  switch (type) {
    case 'success':
      return <CheckCircle2 className="h-4 w-4 text-success" />;
    case 'error':
      return <AlertCircle className="h-4 w-4 text-danger" />;
    case 'warning':
      return <AlertTriangle className="h-4 w-4 text-warning" />;
    case 'info':
      return <Info className="h-4 w-4 text-primary" />;
  }
}

export function ToastViewport(): React.JSX.Element | null {
  const toast = useToastStore((s) => s.toast);
  const hideToast = useToastStore((s) => s.hideToast);

  if (!toast) {
    return null;
  }

  return (
    <div className="fixed right-4 top-4 z-50 w-full max-w-sm">
      <div
        className={`flex items-center gap-2.5 rounded-xl border px-4 py-3 shadow-lg ${STYLES[toast.type]}`}
      >
        <ToastIcon type={toast.type} />
        <p className="flex-1 text-sm font-medium">{toast.message}</p>
        <button
          type="button"
          onClick={hideToast}
          className="rounded-lg p-1 hover:bg-black/5"
          aria-label="Dismiss toast"
        >
          <X className="h-4 w-4" />
        </button>
      </div>
    </div>
  );
}
