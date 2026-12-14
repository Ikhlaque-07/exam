import { MINUTE_MS, TWO_HOURS_MS } from '../store';

export function formatDateTime(ts: number): string {
  return new Intl.DateTimeFormat(undefined, {
    weekday: 'short',
    month: 'short',
    day: 'numeric',
    hour: 'numeric',
    minute: '2-digit',
  }).format(new Date(ts));
}

export function formatTimeRange(start: number, durationMin: number): string {
  const end = start + durationMin * MINUTE_MS;
  const datePart = new Intl.DateTimeFormat(undefined, {
    weekday: 'short',
    month: 'short',
    day: 'numeric',
  }).format(new Date(start));
  const startTime = new Intl.DateTimeFormat(undefined, {
    hour: 'numeric',
    minute: '2-digit',
  }).format(new Date(start));
  const endTime = new Intl.DateTimeFormat(undefined, {
    hour: 'numeric',
    minute: '2-digit',
  }).format(new Date(end));
  return `${datePart} · ${startTime} – ${endTime}`;
}

export function formatRelativeTime(ts: number, now: number = Date.now()): string {
  const diff = ts - now;
  const absMin = Math.round(Math.abs(diff) / MINUTE_MS);
  if (absMin < 1) return diff >= 0 ? 'starting now' : 'just started';
  if (absMin < 60) {
    return diff >= 0 ? `in ${absMin}m` : `${absMin}m ago`;
  }
  const absHrs = Math.floor(absMin / 60);
  const remMin = absMin % 60;
  if (absHrs < 24) {
    const label = remMin > 0 ? `${absHrs}h ${remMin}m` : `${absHrs}h`;
    return diff >= 0 ? `in ${label}` : `${label} ago`;
  }
  const absDays = Math.floor(absHrs / 24);
  return diff >= 0 ? `in ${absDays}d` : `${absDays}d ago`;
}

export function getRefundPreview(start: number, cost: number, now: number = Date.now()): {
  isFull: boolean;
  amount: number;
  label: string;
} {
  const diff = start - now;
  if (diff >= TWO_HOURS_MS) {
    return {
      isFull: true,
      amount: cost,
      label: `Full refund (+${cost} cr)`,
    };
  }
  const half = Math.floor(cost * 0.5);
  return {
    isFull: false,
    amount: half,
    label: `50% refund (+${half} cr)`,
  };
}

export function toDateTimeLocalValue(ts: number): string {
  const d = new Date(ts);
  const pad = (n: number) => String(n).padStart(2, '0');
  const yyyy = d.getFullYear();
  const mm = pad(d.getMonth() + 1);
  const dd = pad(d.getDate());
  const hh = pad(d.getHours());
  const min = pad(d.getMinutes());
  return `${yyyy}-${mm}-${dd}T${hh}:${min}`;
}
