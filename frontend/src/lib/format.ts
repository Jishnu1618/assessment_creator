import { clsx, type ClassValue } from 'clsx';

export function cn(...inputs: ClassValue[]) {
  return clsx(inputs);
}

const pluralRules = new Intl.PluralRules('en-US');

/**
 * Format a count with an accurately pluralized noun using Intl.PluralRules.
 */
export function pluralize(count: number, singular: string, plural = `${singular}s`): string {
  const form = pluralRules.select(count);
  return `${count} ${form === 'one' ? singular : plural}`;
}

/**
 * Format a date string (ISO or DD-MM-YYYY) cleanly.
 * Switches from relative ("2 days ago") to an absolute date after 7 days.
 */
export function formatSmartDate(input?: string | Date | null): string {
  if (!input) return '—';

  let date: Date;
  if (input instanceof Date) {
    date = input;
  } else if (/^\d{2}-\d{2}-\d{4}$/.test(input)) {
    const [dd, mm, yyyy] = input.split('-').map(Number);
    date = new Date(yyyy, mm - 1, dd);
  } else {
    date = new Date(input);
  }

  if (Number.isNaN(date.getTime())) {
    return String(input);
  }

  const now = new Date();
  const diffMs = now.getTime() - date.getTime();
  const diffDays = Math.floor(diffMs / (1000 * 60 * 60 * 24));

  if (diffDays >= 0 && diffDays <= 7) {
    if (diffDays === 0) {
      const diffHours = Math.floor(diffMs / (1000 * 60 * 60));
      if (diffHours < 1) {
        const diffMins = Math.max(1, Math.floor(diffMs / (1000 * 60)));
        return `${diffMins}m ago`;
      }
      return `${diffHours}h ago`;
    }
    return diffDays === 1 ? 'Yesterday' : `${diffDays}d ago`;
  }

  return date.toLocaleDateString('en-IN', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  });
}
