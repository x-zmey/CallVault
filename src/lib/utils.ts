import { type ClassValue, clsx } from 'clsx';
import { twMerge } from 'tailwind-merge';

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function formatDate(dateStr: string): string {
  return new Date(dateStr).toLocaleDateString('en-AU', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  });
}

export function formatDateTime(dateStr: string): string {
  return new Date(dateStr).toLocaleString('en-AU', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
}

export function formatDuration(seconds: number): string {
  const mins = Math.floor(seconds / 60);
  const secs = seconds % 60;
  return `${mins}:${secs.toString().padStart(2, '0')}`;
}

export function generateId(): string {
  return crypto.randomUUID();
}

export function delay(ms?: number): Promise<void> {
  const duration = ms ?? (200 + Math.random() * 400);
  return new Promise((resolve) => setTimeout(resolve, duration));
}

export function sentimentColor(sentiment: string): string {
  switch (sentiment) {
    case 'positive': return 'bg-accent-100 text-accent-700';
    case 'negative': return 'bg-danger-50 text-danger-600';
    case 'mixed': return 'bg-warning-50 text-warning-600';
    default: return 'bg-slate-100 text-slate-600';
  }
}

export function statusColor(status: string): string {
  switch (status) {
    case 'completed': return 'bg-accent-100 text-accent-700';
    case 'processing': return 'bg-primary-100 text-primary-700';
    case 'failed': return 'bg-danger-50 text-danger-600';
    default: return 'bg-warning-50 text-warning-600';
  }
}
