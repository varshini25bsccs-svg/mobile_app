/**
 * Date & delay calculation utilities for LabLink.
 * All comparisons use UTC epoch milliseconds to avoid timezone drift.
 */

export function startOfDay(dateInput = new Date()) {
  const d = new Date(dateInput);
  if (Number.isNaN(d.getTime())) return null;
  d.setHours(0, 0, 0, 0);
  return d;
}

export function isExpectedCompleted(expectedDate, now = new Date()) {
  if (!expectedDate) return false;
  const expected = new Date(expectedDate).getTime();
  const current = new Date(now).getTime();
  if (Number.isNaN(expected) || Number.isNaN(current)) return false;
  return current >= expected;
}

export function isSampleCompleted(sample) {
  if (!sample) return false;
  return (
    sample.currentStage === 'Report Delivered' ||
    sample.status === 'Completed'
  );
}

export function isOverdue(sampleOrExpectedDate, now = new Date()) {
  if (!sampleOrExpectedDate) return false;
  if (typeof sampleOrExpectedDate === 'object' && !(sampleOrExpectedDate instanceof Date)) {
    if (isSampleCompleted(sampleOrExpectedDate)) return false;
    return isExpectedCompleted(sampleOrExpectedDate.expectedCompletionDate, now);
  }
  return isExpectedCompleted(sampleOrExpectedDate, now);
}

export function calculateDelayDuration(expectedDate, now = new Date()) {
  if (!expectedDate) return 0;
  const expected = new Date(expectedDate).getTime();
  const current = new Date(now).getTime();
  if (Number.isNaN(expected) || Number.isNaN(current)) return 0;
  const diffMs = current - expected;
  return diffMs > 0 ? Math.floor(diffMs / 60000) : 0; // minutes
}

export function formatDelayTime(delayMinutes) {
  if (!delayMinutes || delayMinutes <= 0) return 'On time';
  const days = Math.floor(delayMinutes / (60 * 24));
  const hours = Math.floor((delayMinutes % (60 * 24)) / 60);
  const mins = delayMinutes % 60;

  const parts = [];
  if (days > 0) parts.push(`${days}d`);
  if (hours > 0) parts.push(`${hours}h`);
  if (mins > 0 && days === 0) parts.push(`${mins}m`);
  return `${parts.join(' ')} overdue`;
}

export function isApproachingDeadline(sample, thresholdHours = 4, now = new Date()) {
  if (!sample || isSampleCompleted(sample)) return false;
  if (isOverdue(sample, now)) return false;
  const expected = new Date(sample.expectedCompletionDate).getTime();
  const current = new Date(now).getTime();
  if (Number.isNaN(expected) || Number.isNaN(current)) return false;
  const diffMs = expected - current;
  return diffMs > 0 && diffMs <= thresholdHours * 60 * 60 * 1000;
}

export function formatDate(dateInput) {
  if (!dateInput) return '—';
  const d = new Date(dateInput);
  if (Number.isNaN(d.getTime())) return '—';
  return d.toLocaleDateString('en-IN', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  });
}

export function formatDateTime(dateInput) {
  if (!dateInput) return '—';
  const d = new Date(dateInput);
  if (Number.isNaN(d.getTime())) return '—';
  return `${formatDate(d)} ${d.toLocaleTimeString('en-IN', {
    hour: '2-digit',
    minute: '2-digit',
    hour12: true,
  })}`;
}

export function getTodayDisplay() {
  return new Date().toLocaleDateString('en-IN', {
    weekday: 'long',
    day: '2-digit',
    month: 'long',
    year: 'numeric',
  });
}
