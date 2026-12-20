import { ArrowRight, CheckCircle2 } from 'lucide-react';
import { Link } from 'react-router-dom';
import type { Finding } from '@/features/feed-health/domain/entities/FeedHealth';
import { Card, CardContent, CardHeader, CardTitle } from '@/core/ui/card';
import { EmptyState } from '@/core/ui/EmptyState';
import { FieldChip } from '@/core/ui/FieldChip';
import { SeverityBadge } from '@/core/ui/SeverityBadge';
import { formatNumber } from '@/core/utils/format';

export function RemainingIssuesCard({ issues }: { issues: Finding[] }) {
  return (
    <Card>
      <CardHeader><CardTitle>Remaining issues</CardTitle></CardHeader>
      <CardContent>
        {issues.length === 0 ? (
          <EmptyState icon={<CheckCircle2 className="h-5 w-5 text-success" />} title="No problems found" />
        ) : (
          <ul className="divide-y divide-border">
            {issues.map((f) => (
              <li key={f.id} className="flex flex-wrap items-center gap-x-3 gap-y-1 py-2.5 first:pt-0 last:pb-0">
                <SeverityBadge severity={f.severity} />
                <span className="min-w-0 flex-1 text-sm">
                  <FieldChip name={f.field} /> {f.check.replace(f.field, '').trim()} · <b className="tabular-nums">{formatNumber(f.rows)}</b>
                </span>
                <Link to={`/health?finding=${encodeURIComponent(f.id)}`} className="inline-flex items-center gap-1 text-sm font-medium text-primary hover:underline" aria-label={`View ${f.check}`}>
                  View <ArrowRight className="h-3.5 w-3.5" />
                </Link>
              </li>
            ))}
          </ul>
        )}
      </CardContent>
    </Card>
  );
}
