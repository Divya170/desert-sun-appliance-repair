import type { RequestStatus } from './types';

export const STATUS_LABELS: Record<RequestStatus, string> = {
  new: 'New',
  reviewing: 'Reviewing',
  scheduled: 'Scheduled',
  completed: 'Completed',
  cancelled: 'Cancelled',
};

export const STATUS_COLORS: Record<RequestStatus, { fg: string; bg: string }> = {
  new: { fg: '#A84314', bg: '#F6E7DC' },
  reviewing: { fg: '#7A5B10', bg: '#FAF0D6' },
  scheduled: { fg: '#1F5B8B', bg: '#E1EDF7' },
  completed: { fg: '#1F6B45', bg: '#E4F1E8' },
  cancelled: { fg: '#6B6259', bg: '#EDE4D8' },
};

/** Which statuses a request may move to next — mirrors the backend state machine. */
export const ALLOWED_TRANSITIONS: Record<RequestStatus, RequestStatus[]> = {
  new: ['reviewing', 'scheduled', 'cancelled'],
  reviewing: ['scheduled', 'cancelled', 'new'],
  scheduled: ['completed', 'cancelled', 'reviewing'],
  completed: [],
  cancelled: [],
};

export const formatDate = (value?: string | null) => {
  if (!value) return '—';
  const d = new Date(value.length === 10 ? `${value}T00:00:00` : value);
  if (Number.isNaN(d.getTime())) return '—';
  return d.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
};

export const formatDateTime = (value?: string | null) => {
  if (!value) return '—';
  const d = new Date(value);
  if (Number.isNaN(d.getTime())) return '—';
  return d.toLocaleString('en-US', { month: 'short', day: 'numeric', year: 'numeric', hour: 'numeric', minute: '2-digit' });
};

export const todayISO = () => new Date().toISOString().slice(0, 10);

export const formatKb = (bytes: number) => `${Math.round(bytes / 1024)} KB`;
