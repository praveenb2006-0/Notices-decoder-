/**
 * Timezone-safe local date helpers.
 * Fixes the known UTC shift bug documented in Section 7.4 of the project report
 * where calling date.toISOString().slice(0, 10) shifted dates like 10 December 2026
 * to 9 December 2026 in IST (UTC+05:30).
 */

export function toLocalDateKey(date: Date): string {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

export function parseLocalDateKey(key: string): Date | null {
  if (!key || !/^\d{4}-\d{2}-\d{2}$/.test(key)) return null;
  const [y, m, d] = key.split('-').map(Number);
  const dt = new Date(y, m - 1, d, 12, 0, 0, 0);
  if (
    dt.getFullYear() !== y ||
    dt.getMonth() !== m - 1 ||
    dt.getDate() !== d
  ) {
    return null;
  }
  return dt;
}

export function getTodayKey(): string {
  return toLocalDateKey(new Date());
}

export function addDaysToKey(key: string, days: number): string {
  const base = parseLocalDateKey(key) ?? new Date();
  const next = new Date(base.getFullYear(), base.getMonth(), base.getDate() + days, 12, 0, 0, 0);
  return toLocalDateKey(next);
}

export function daysBetweenKeys(fromKey: string, toKey: string): number {
  const a = parseLocalDateKey(fromKey);
  const b = parseLocalDateKey(toKey);
  if (!a || !b) return 0;
  const utcA = Date.UTC(a.getFullYear(), a.getMonth(), a.getDate());
  const utcB = Date.UTC(b.getFullYear(), b.getMonth(), b.getDate());
  return Math.round((utcB - utcA) / 86400000);
}

const MONTH_SHORT = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
const MONTH_LONG = [
  'January', 'February', 'March', 'April', 'May', 'June',
  'July', 'August', 'September', 'October', 'November', 'December',
];
const DAY_SHORT = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
const DAY_LONG = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];

export function formatShortDate(key: string): string {
  const dt = parseLocalDateKey(key);
  if (!dt) return key;
  return `${dt.getDate()} ${MONTH_SHORT[dt.getMonth()]} ${dt.getFullYear()}`;
}

export function formatDayMonthTile(key: string): { day: string; month: string; year: string } {
  const dt = parseLocalDateKey(key);
  if (!dt) return { day: '--', month: '---', year: '' };
  return {
    day: String(dt.getDate()),
    month: MONTH_SHORT[dt.getMonth()],
    year: String(dt.getFullYear()),
  };
}

export function formatLongDate(dateOrKey: Date | string): string {
  const dt = typeof dateOrKey === 'string' ? parseLocalDateKey(dateOrKey) : dateOrKey;
  if (!dt) return '';
  return `${DAY_LONG[dt.getDay()]}, ${dt.getDate()} ${MONTH_LONG[dt.getMonth()]} ${dt.getFullYear()}`;
}

export function getDayShortName(key: string): string {
  const dt = parseLocalDateKey(key);
  if (!dt) return '';
  return DAY_SHORT[dt.getDay()];
}

export function getMonthTitle(year: number, monthIndex: number): string {
  return `${MONTH_LONG[monthIndex]} ${year}`;
}

export function getDateStatus(key: string): {
  kind: 'overdue' | 'today' | 'upcoming' | 'later';
  label: string;
  diff: number;
} {
  const today = getTodayKey();
  const diff = daysBetweenKeys(today, key);
  if (diff < 0) {
    return {
      kind: 'overdue',
      label: diff === -1 ? 'Passed yesterday' : `Passed ${Math.abs(diff)}d ago`,
      diff,
    };
  }
  if (diff === 0) {
    return { kind: 'today', label: 'Today', diff };
  }
  if (diff === 1) {
    return { kind: 'upcoming', label: 'Tomorrow', diff };
  }
  if (diff <= 7) {
    return { kind: 'upcoming', label: `In ${diff} days`, diff };
  }
  return { kind: 'later', label: `In ${diff} days`, diff };
}
