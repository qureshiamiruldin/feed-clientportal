import { CheckCircle2, Download } from 'lucide-react';
import { useSearchParams } from 'react-router-dom';
import { Button } from '@/core/ui/button';
import { AuditFreshness } from '@/core/ui/AuditFreshness';
import { Card } from '@/core/ui/card';
import { EmptyState } from '@/core/ui/EmptyState';
import { NoFeedState, QueryErrorState } from '@/core/ui/QueryErrorState';
import { Skeleton } from '@/core/ui/skeleton';
import { StatCard } from '@/core/ui/StatCard';
import { Tabs, TabsList, TabsTrigger } from '@/core/ui/tabs';
import { downloadCsv } from '@/core/utils/csv';
import { formatNumber, formatPercent } from '@/core/utils/format';
import type { AuditSnapshot } from '../../domain/entities/FeedHealth';
import { FindingsTable } from '../components/FindingsTable';
import { useFeedHealth } from '../hooks/useFeedHealth';

type Tab = 'after' | 'before';

function SummaryStrip({ totals }: { totals: AuditSnapshot['totals'] }) {
  return (
    <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">
      <StatCard label="Total products" value={formatNumber(totals.products)} />
      <StatCard label="With errors" value={formatNumber(totals.withErrors)} tone="danger" />
      <StatCard label="Warnings only" value={formatNumber(totals.warningsOnly)} tone="warning" />
      <StatCard label="Clean" value={formatNumber(totals.clean)} tone="success" />
      <StatCard label="Clean share" value={formatPercent(totals.cleanShare)} className="col-span-2 sm:col-span-1" />
    </div>
  );
}

export default function FeedHealthPage() {
  const { data, isPending, isError, error, refetch, noFeed } = useFeedHealth();
  const [params, setParams] = useSearchParams();
  const tab: Tab = params.get('tab') === 'before' ? 'before' : 'after';
  const expanded = params.get('finding');

  const update = (next: Record<string, string | null>) => {
    const p = new URLSearchParams(params);
    Object.entries(next).forEach(([k, v]) => (v === null ? p.delete(k) : p.set(k, v)));
    setParams(p, { replace: true });
  };

  const snapshot = data ? data[tab] : undefined;

  const exportCsv = () => {
    if (!snapshot) return;
    downloadCsv(
      `feed-health-${tab}-fixes.csv`,
      ['Issue', 'Field', 'Severity', 'Products affected', 'Share of feed (%)'],
      snapshot.findings.map((f) => [f.check, f.field, f.severity, f.rows, f.share]),
    );
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl font-semibold">Feed health</h1>
          <p className="text-sm text-muted">Audit report: every check run on every product, before and after your rules.</p>
        </div>
        <div className="flex items-center gap-2">
          <Tabs value={tab} onValueChange={(v) => update({ tab: v === 'before' ? 'before' : null, finding: null })}>
            <TabsList aria-label="Audit snapshot">
              <TabsTrigger value="after">After fixes</TabsTrigger>
              <TabsTrigger value="before">Before fixes</TabsTrigger>
            </TabsList>
          </Tabs>
          <Button variant="outline" onClick={exportCsv} disabled={!snapshot?.findings.length}><Download /> Download CSV</Button>
        </div>
      </div>

      {data && <AuditFreshness generatedAt={data.generatedAt} source={data.source} newerRun={data.newerRun} />}

      {noFeed ? (
        <Card><NoFeedState /></Card>
      ) : isPending ? (
        <>
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">{Array.from({ length: 5 }, (_, i) => <Skeleton key={i} className="h-[68px]" />)}</div>
          <Card className="space-y-3 p-5">{Array.from({ length: 6 }, (_, i) => <Skeleton key={i} className="h-8" />)}</Card>
        </>
      ) : isError ? (
        <Card><QueryErrorState error={error} onRetry={() => refetch()} /></Card>
      ) : snapshot ? (
        <>
          <SummaryStrip totals={snapshot.totals} />
          <Card>
            <div className="flex items-center justify-between border-b border-border px-5 py-3">
              <h2 className="text-sm font-semibold">Findings</h2>
              <span className="text-xs text-muted">{snapshot.findings.length} checks · errors first</span>
            </div>
            {snapshot.findings.length ? (
              <FindingsTable findings={snapshot.findings} expanded={expanded} onToggle={(id) => update({ finding: expanded === id ? null : id })} />
            ) : (
              <EmptyState icon={<CheckCircle2 className="h-5 w-5 text-success" />} title="No problems found" description="Every product passed all checks." />
            )}
          </Card>
        </>
      ) : null}
    </div>
  );
}
