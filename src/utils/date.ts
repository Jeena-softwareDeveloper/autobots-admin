export function formatShortDate(isoInput: string | Date | null | undefined): string {
  if (!isoInput) {
    return '—';
  }
  const date = typeof isoInput === 'string' ? new Date(isoInput) : isoInput;
  if (Number.isNaN(date.getTime())) {
    return '—';
  }
  return date.toLocaleDateString('en-IN', {
    day: '2-digit',
    month: 'short',
    year: 'numeric'
  });
}

export function formatDateTime(isoInput: string | Date | null | undefined): string {
  if (!isoInput) {
    return '—';
  }
  const date = typeof isoInput === 'string' ? new Date(isoInput) : isoInput;
  if (Number.isNaN(date.getTime())) {
    return '—';
  }
  return date.toLocaleString('en-IN', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit'
  });
}

export function formatUptime(uptimeSeconds: number): string {
  const days = Math.floor(uptimeSeconds / 86400);
  const hours = Math.floor((uptimeSeconds % 86400) / 3600);
  const mins = Math.floor((uptimeSeconds % 3600) / 60);
  return `${days}d ${hours}h ${mins}m`;
}
