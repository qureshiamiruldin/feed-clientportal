import type { Totals } from '@/features/feed-health/domain/entities/FeedHealth';
import { Card, CardContent, CardHeader, CardTitle } from '@/core/ui/card';
import { SplitBar } from '@/core/ui/SplitBar';
import { formatNumber } from '@/core/utils/format';

const segs = (t: Totals) => [
  { label: 'Errors', value: t.withErrors, className: 'bg-danger' },
  { label: 'Warnings only', value: t.warningsOnly, className: 'bg-warning' },
  { label: 'Clean', value: t.clean, className: 'bg-success' },
];

function Row({ label, totals }: { label: string; totals: Totals }) {
  return (
    <div className="space-y-2">
      <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1 text-sm">
        <span className="font-medium">{label}</span>
        <span className="flex flex-wrap gap-x-3 text-xs text-muted">
          {segs(totals).map((s) => (
            <span key={s.label} className="inline-flex items-center gap-1">
              <span className={`h-2 w-2 rounded-full ${s.className}`} aria-hidden /> {s.label} <b className="font-semibold text-text tabular-nums">{formatNumber(s.value)}</b>
            </span>
          ))}
        </span>
      </div>
      <SplitBar label={label} segments={segs(totals)} />
    </div>
  );
}

export function BeforeAfterCard({ before, after }: { before: Totals; after: Totals }) {
  return (
    <Card>
      <CardHeader><CardTitle>Before vs after fixes</CardTitle></CardHeader>
      <CardContent className="space-y-5">
        <Row label="Before fixes" totals={before} />
        <Row label="After fixes" totals={after} />
      </CardContent>
    </Card>
  );
}
