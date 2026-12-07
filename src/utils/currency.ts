export type PaiseInput = bigint | string | number;

export function toBigIntPaise(value: PaiseInput): bigint {
  if (typeof value === 'bigint') {
    return value;
  }
  if (typeof value === 'number') {
    if (!Number.isFinite(value)) {
      return 0n;
    }
    return BigInt(Math.trunc(value));
  }
  const trimmed = value.trim();
  if (!/^-?\d+$/.test(trimmed)) {
    return 0n;
  }
  return BigInt(trimmed);
}

function formatIndianIntegerGroup(digits: string): string {
  if (digits.length <= 3) {
    return digits;
  }
  const lastThree = digits.slice(-3);
  const rest = digits.slice(0, -3);
  const groupedRest = rest.replace(/\B(?=(\d{2})+(?!\d))/g, ',');
  return `${groupedRest},${lastThree}`;
}

export function formatPaiseToInr(
  value: PaiseInput,
  options?: { alwaysShowPaise?: boolean }
): string {
  const paise = toBigIntPaise(value);
  const negative = paise < 0n;
  const abs = negative ? -paise : paise;
  const rupeesPart = (abs / 100n).toString();
  const paisePart = abs % 100n;
  const groupedRupees = formatIndianIntegerGroup(rupeesPart);
  const sign = negative ? '-' : '';

  if (paisePart === 0n && !options?.alwaysShowPaise) {
    return `${sign}₹${groupedRupees}`;
  }

  return `${sign}₹${groupedRupees}.${paisePart.toString().padStart(2, '0')}`;
}
