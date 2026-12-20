import { AuditFreshness } from '@/core/ui/AuditFreshness';
import { Card } from '@/core/ui/card';
import { SeverityBadge } from '@/core/ui/SeverityBadge';
import { formatNumber, formatPercent } from '@/core/utils/format';
import type { Overview } from '../../domain/usecases/getOverview';

export function HealthHero({ data }: { data: Overview }) {
  const t = data.after;
  return (
    <Card className="relative overflow-hidden p-6">
      <div className="pointer-events-none absolute -right-16 -top-16 h-48 w-48 rounded-full bg-primary/10 blur-2xl" aria-hidden />
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 className="text-sm font-semibold text-muted">Feed health</h2>
        <SeverityBadge severity={data.healthy ? 'healthy' : 'error'} />
      </div>
      <div className="mt-4 flex flex-wrap items-end gap-x-4 gap-y-1">
        <span className="text-5xl font-semibold tracking-tight tabular-nums" data-testid="clean-share">{formatPercent(t.cleanShare)}</span>
        <span className="pb-1.5 text-muted">of products ready for Google</span>
      </div>
      <p className="mt-3 text-sm">
        {formatNumber(t.products)} products checked · <span className={t.withErrors ? 'text-[rgb(var(--danger-fg))]' : ''}>{formatNumber(t.withErrors)} errors</span> ·{' '}
        <span className="text-[rgb(var(--warning-fg))]">{formatNumber(t.warningsOnly)} with warnings</span>
      </p>
      <div className="mt-2"><AuditFreshness generatedAt={data.generatedAt} source={data.source} newerRun={data.newerRun} /></div>
    </Card>
  );
}
