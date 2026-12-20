import type { ReactNode } from 'react';
import { cn } from '@/core/utils/cn';

export function StatCard({ label, value, tone, className }: { label: string; value: ReactNode; tone?: 'danger' | 'warning' | 'success'; className?: string }) {
  const dot = tone ? { danger: 'bg-danger', warning: 'bg-warning', success: 'bg-success' }[tone] : null;
  return (
    <div className={cn('rounded-lg border border-border bg-surface px-4 py-3', className)}>
      <div className="flex items-center gap-1.5 text-xs text-muted">
        {dot && <span className={cn('h-2 w-2 rounded-full', dot)} aria-hidden />}
        {label}
      </div>
      <div className="mt-1 text-xl font-semibold tabular-nums">{value}</div>
    </div>
  );
}
