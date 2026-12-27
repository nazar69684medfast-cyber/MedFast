// Small UI helpers shared across pages.

export function initials(...parts) {
  const letters = parts
    .filter(Boolean)
    .map((s) => String(s).trim()[0])
    .filter(Boolean)
    .slice(0, 2)
    .join('')
    .toUpperCase();
  return letters || '?';
}

// Maps a backend status string to a badge tone.
const STATUS_TONE = {
  ACTIVE: 'ok',
  COMPLETED: 'ok',
  CONFIRMED: 'ok',
  SCHEDULED_CONFIRMED: 'ok',
  APPROVED: 'ok',
  USED: 'neutral',
  EXPIRED: 'neutral',
  PENDING: 'warn',
  UNVERIFIED: 'warn',
  SCHEDULED: 'info',
  IN_CONSULTATION: 'info',
  BOOKED: 'info',
  CANCELLED: 'error',
  CANCELED: 'error',
  REJECTED: 'error',
  BLOCKED: 'error',
  MISSED: 'error',
  NO_SHOW: 'error',
};

export function statusTone(status) {
  return STATUS_TONE[String(status || '').toUpperCase()] || 'neutral';
}

export function prettify(value) {
  if (!value) return '';
  return String(value).toLowerCase().replace(/_/g, ' ');
}
