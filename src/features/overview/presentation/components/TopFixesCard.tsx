import type { RuleApplied } from '@/features/feed-health/domain/entities/FeedHealth';
import { Card, CardContent, CardHeader, CardTitle } from '@/core/ui/card';
import { InlineBar } from '@/core/ui/SplitBar';
import { formatNumber } from '@/core/utils/format';

export function TopFixesCard({ rules, total }: { rules: RuleApplied[]; total: number }) {
  return (
    <Card>
      <CardHeader><CardTitle>Top fixes applied</CardTitle></CardHeader>
      <CardContent>
        <ul className="space-y-3">
          {rules.map((r) => (
            <li key={`${r.order}-${r.name}`} className="space-y-1.5">
              <div className="flex justify-between gap-3 text-sm">
                <span className="truncate">{r.name}</span>
                <span className="shrink-0 tabular-nums text-muted">{formatNumber(r.rowsChanged)} products</span>
              </div>
              <InlineBar value={r.rowsChanged} max={total} className="bg-accent" />
            </li>
          ))}
        </ul>
      </CardContent>
    </Card>
  );
}
