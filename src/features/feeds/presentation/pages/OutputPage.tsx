import { Copy, Download, Play } from 'lucide-react';
import { toast } from 'sonner';
import { env } from '@/core/config/env';
import { errorMessage } from '@/core/errors/AppError';
import { Button } from '@/core/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/core/ui/card';
import { ErrorState } from '@/core/ui/ErrorState';
import { Input } from '@/core/ui/input';
import { NoFeedState } from '@/core/ui/QueryErrorState';
import { Skeleton } from '@/core/ui/skeleton';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/core/ui/table';
import { formatDateTime, formatNumber, formatPercent } from '@/core/utils/format';
import { CHANNEL_LABELS, isRunActive } from '../../domain/entities/Feed';
import { RunStatusBadge } from '../components/RunStatusBadge';
import { useDownloadXml, useRuns, useSelection, useStartRun } from '../hooks/useWorkspaces';

const TRIGGER_LABEL: Record<string, string> = { import: 'New file', publish: 'Rules published', manual: 'Run now', restore: 'Restored', seed: 'Setup' };

/** Turns a relative API path into a full URL a channel can fetch. */
const absoluteUrl = (path: string) => {
  const base = env.apiBaseUrl.replace(/\/$/, '');
  return /^https?:/.test(base) ? base + path : window.location.origin + base + path;
};

export default function OutputPage() {
  const { feed, feeds } = useSelection();
  const runs = useRuns(feed?.id ?? null);
  const start = useStartRun();
  const download = useDownloadXml();

  if (feeds.isPending) return <Skeleton className="h-64" />;
  if (!feed) return <Card><NoFeedState /></Card>;

  const last = feed.lastRun;
  const hasOutput = runs.data?.some((r) => r.status === 'done') ?? last?.status === 'done';
  const url = feed.exportPath ? absoluteUrl(feed.exportPath) : null;

  const save = async () => {
    try {
      const blob = await download.mutateAsync(feed.id);
      const a = document.createElement('a');
      a.href = URL.createObjectURL(blob);
      a.download = `${feed.id}.xml`;
      a.click();
      setTimeout(() => URL.revokeObjectURL(a.href), 1000);
    } catch (e) {
      toast.error(errorMessage(e));
    }
  };
  const copy = async () => {
    if (!url) return;
    await navigator.clipboard.writeText(url);
    toast.success('Feed URL copied');
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl font-semibold">Output</h1>
          <p className="text-sm text-muted">The cleaned feed {CHANNEL_LABELS[feed.channel]} receives, built from the latest run.</p>
        </div>
        {feed.canEdit && feed.source && (
          <Button variant="outline" onClick={() => start.mutate(feed.id, { onError: (e) => toast.error(errorMessage(e)) })} disabled={start.isPending || isRunActive(last)}>
            <Play /> Run now
          </Button>
        )}
      </div>

      <div className="grid gap-4 lg:grid-cols-2">
        <Card>
          <CardHeader>
            <div><CardTitle>Latest run</CardTitle><CardDescription>{last ? `${TRIGGER_LABEL[last.trigger] ?? last.trigger} · ${formatDateTime(last.createdAt)}` : 'No run yet'}</CardDescription></div>
            <RunStatusBadge run={last} />
          </CardHeader>
          <CardContent>
            {last?.counts ? (
              <dl className="grid grid-cols-4 gap-2 text-sm">
                <div><dt className="text-xs text-muted">Products</dt><dd className="font-semibold">{formatNumber(last.counts.rows)}</dd></div>
                <div><dt className="text-xs text-muted">With errors</dt><dd className="font-semibold">{formatNumber(last.counts.errors)}</dd></div>
                <div><dt className="text-xs text-muted">Warnings only</dt><dd className="font-semibold">{formatNumber(last.counts.warnings)}</dd></div>
                <div><dt className="text-xs text-muted">Clean</dt><dd className="font-semibold">{formatPercent(last.counts.cleanShare)}</dd></div>
              </dl>
            ) : last?.status === 'failed' ? (
              <p className="text-sm text-danger">{last.error ?? 'The run failed.'}</p>
            ) : (
              <p className="text-sm text-muted">{feed.source ? 'Results appear here when the run finishes.' : 'Upload a product file on the Feeds page first.'}</p>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader><div><CardTitle>Google Shopping XML</CardTitle><CardDescription>Download the file, or give the channel the scheduled-fetch URL.</CardDescription></div></CardHeader>
          <CardContent className="space-y-3">
            <Button onClick={save} disabled={!hasOutput || download.isPending}><Download /> Download XML</Button>
            {url ? (
              <div className="space-y-1.5">
                <label htmlFor="feed-url" className="text-xs text-muted">Feed URL (secret: anyone with it can read the feed)</label>
                <div className="flex gap-2">
                  <Input id="feed-url" readOnly value={url} onFocus={(e) => e.currentTarget.select()} className="font-mono text-xs" />
                  <Button variant="outline" size="icon" aria-label="Copy feed URL" onClick={copy}><Copy /></Button>
                </div>
              </div>
            ) : (
              <p className="text-xs text-muted">Only editors can see the feed URL.</p>
            )}
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader><div><CardTitle>Run history</CardTitle><CardDescription>The last 20 runs for this feed.</CardDescription></div></CardHeader>
        {runs.isPending ? (
          <div className="space-y-2 p-5 pt-0">{Array.from({ length: 4 }, (_, i) => <Skeleton key={i} className="h-8" />)}</div>
        ) : runs.isError ? (
          <ErrorState message={errorMessage(runs.error)} onRetry={() => runs.refetch()} />
        ) : runs.data.length === 0 ? (
          <p className="p-5 pt-0 text-sm text-muted">No runs yet.</p>
        ) : (
          <Table>
            <TableHeader><TableRow><TableHead>Started</TableHead><TableHead>Why</TableHead><TableHead>Rules</TableHead><TableHead>Status</TableHead><TableHead className="text-right">With errors</TableHead><TableHead className="text-right">Clean</TableHead></TableRow></TableHeader>
            <TableBody>
              {runs.data.slice(0, 20).map((r) => (
                <TableRow key={r.id}>
                  <TableCell>{formatDateTime(r.createdAt)}</TableCell>
                  <TableCell>{TRIGGER_LABEL[r.trigger] ?? r.trigger}</TableCell>
                  <TableCell>{r.ruleVersion ? `v${r.ruleVersion}` : 'none'}</TableCell>
                  <TableCell><RunStatusBadge run={r} /></TableCell>
                  <TableCell className="text-right">{r.counts ? formatNumber(r.counts.errors) : '–'}</TableCell>
                  <TableCell className="text-right">{r.counts ? formatPercent(r.counts.cleanShare) : '–'}</TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        )}
      </Card>
    </div>
  );
}
