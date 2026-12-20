import { cn } from '@/core/utils/cn';
import { formatNumber } from '@/core/utils/format';

export interface SplitSegment { label: string; value: number; className: string }

/** Horizontal stacked bar built from plain divs. */
export function SplitBar({ segments, label, className }: { segments: SplitSegment[]; label: string; className?: string }) {
  const total = segments.reduce((s, x) => s + x.value, 0) || 1;
  const summary = segments.map((s) => `${s.label} ${formatNumber(s.value)}`).join(', ');
  return (
    <div role="img" aria-label={`${label}: ${summary}`} className={cn('flex h-3 w-full overflow-hidden rounded-full bg-surface-muted', className)}>
      {segments.filter((s) => s.value > 0).map((s) => (
        <div key={s.label} className={cn('h-full transition-all', s.className)} style={{ width: `${(s.value / total) * 100}%` }} />
      ))}
    </div>
  );
}

export function InlineBar({ value, max = 100, className }: { value: number; max?: number; className?: string }) {
  return (
    <div className="h-1.5 w-full overflow-hidden rounded-full bg-surface-muted" aria-hidden>
      <div className={cn('h-full rounded-full bg-primary', className)} style={{ width: `${Math.min(100, (value / (max || 1)) * 100)}%` }} />
    </div>
  );
}
