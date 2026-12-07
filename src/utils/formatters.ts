export function normalizeIndianPhone(rawPhone?: string | null): string | null {
  let digits = (rawPhone ?? '').replace(/\D/g, '');
  if (digits.length === 12 && digits.startsWith('91')) {
    digits = digits.slice(2);
  } else if (digits.length === 11 && digits.startsWith('0')) {
    digits = digits.slice(1);
  }
  if (!/^[6-9]\d{9}$/.test(digits)) {
    return null;
  }
  return `+91${digits}`;
}

export function stripToTenDigits(rawPhone?: string | null): string {
  let digits = (rawPhone ?? '').replace(/\D/g, '');
  if (digits.length === 12 && digits.startsWith('91')) {
    digits = digits.slice(2);
  } else if (digits.length === 11 && digits.startsWith('0')) {
    digits = digits.slice(1);
  }
  return digits.slice(0, 10);
}

export function formatDisplayPhone(phoneE164?: string | null): string {
  const safe = phoneE164?.trim() ?? '';
  if (!safe) {
    return '—';
  }
  const ten = stripToTenDigits(safe);
  if (ten.length === 10) {
    return `+91 ${ten.slice(0, 5)} ${ten.slice(5)}`;
  }
  return safe;
}

export function truncateId(id: string, length = 8): string {
  if (id.length <= length) {
    return id;
  }
  return `${id.slice(0, length)}…`;
}

export function deriveInitials(fullName?: string | null): string {
  const cleaned = fullName?.trim() ?? '';
  if (!cleaned) {
    return 'SA';
  }
  const parts = cleaned.split(/\s+/).filter(Boolean);
  if (parts.length === 1) {
    return (parts[0] ?? 'SA').slice(0, 2).toUpperCase();
  }
  return `${parts[0]?.[0] ?? ''}${parts[parts.length - 1]?.[0] ?? ''}`.toUpperCase();
}
