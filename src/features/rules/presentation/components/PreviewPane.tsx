import { AlertTriangle, Search } from 'lucide-react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/core/ui/card';
import { DiffText } from '@/core/ui/DiffText';
import { FieldChip } from '@/core/ui/FieldChip';
import { Input } from '@/core/ui/input';
import { Label } from '@/core/ui/label';
import { Skeleton } from '@/core/ui/skeleton';
import { Spinner } from '@/core/ui/Spinner';
import { Switch } from '@/core/ui/switch';
import { formatNumber, formatPercent } from '@/core/utils/format';
import type { PreviewResult, Rule, SampleRow } from '../../domain/entities/Rule';

interface PreviewPaneProps {
  result: PreviewResult | undefined;
  loading: boolean;
  error: string | null;
  focusRule: Rule | undefined;
  onlyChanged: boolean;
  onOnlyChanged: (v: boolean) => void;
  lookupId: string;
  onLookupId: (v: string) => void;
}

/** Live result of the rules on screen: audit totals after all rules, and before/after samples for the selected rule. */
export function PreviewPane({ result, loading, error, focusRule, onlyChanged, onOnlyChanged, lookupId, onLookupId }: PreviewPaneProps) {
  const t = result?.after.totals;
  return (
    <Card className="lg:sticky lg:top-20">
      <CardHeader>
        <div><CardTitle>Preview</CardTitle><CardDescription>Runs your unsaved rules on the latest product file.</CardDescription></div>
        {loading && <Spinner className="h-4 w-4" />}
      </CardHeader>
      <CardContent className="space-y-4">
        {error ? (
          <p role="alert" className="rounded-md bg-danger/10 p-3 text-sm text-danger">{error}</p>
        ) : !t ? (
          <Skeleton className="h-16" />
        ) : (
          <dl className="grid grid-cols-3 gap-2 text-sm" aria-live="polite">
            <div><dt className="text-xs text-muted">Clean</dt><dd className="text-lg font-semibold">{formatPercent(t.clean_share)}</dd></div>
            <div><dt className="text-xs text-muted">With errors</dt><dd className="text-lg font-semibold">{formatNumber(t.with_errors)}</dd></div>
            <div><dt className="text-xs text-muted">Warnings only</dt><dd className="text-lg font-semibold">{formatNumber(t.warnings_only)}</dd></div>
          </dl>
        )}

        {!focusRule ? (
          <p className="text-sm text-muted">Select a rule to see the products it changes.</p>
        ) : result?.focus && result.focus.ruleId === focusRule.id ? (
          <div className="space-y-3">
            <p className="text-sm"><span className="font-semibold">{focusRule.name || 'This rule'}</span> changes <span className="font-semibold">{formatNumber(result.focus.rowsChanged)}</span> of {formatNumber(result.rowCount)} products.</p>
            {result.focus.warnings.length > 0 && (
              <ul className="space-y-1 rounded-md bg-warning/10 p-2 text-xs">
                {result.focus.warnings.map((w) => <li key={w} className="flex gap-1.5"><AlertTriangle className="mt-0.5 h-3 w-3 shrink-0" /> {w}</li>)}
              </ul>
            )}
            <div className="flex flex-wrap items-center gap-3">
              <div className="flex items-center gap-2"><Switch id="pv-changed" checked={onlyChanged} onCheckedChange={onOnlyChanged} /><Label htmlFor="pv-changed" className="text-xs font-normal">Only changed</Label></div>
              <div className="relative flex-1">
                <Search className="pointer-events-none absolute left-2 top-2 h-4 w-4 text-muted" />
                <Input aria-label="Look up a product id" placeholder="Product id" value={lookupId} onChange={(e) => onLookupId(e.target.value)} className="h-8 pl-8" />
              </div>
            </div>
            {lookupId && (result.focus.lookup ? <Sample row={result.focus.lookup} /> : <p className="text-xs text-muted">No product with id “{lookupId}”.</p>)}
            <div className="max-h-[480px] space-y-2 overflow-auto">
              {result.focus.samples.length === 0 ? <p className="text-xs text-muted">No products to show.</p> : result.focus.samples.map((s, i) => <Sample key={`${s.id}-${i}`} row={s} />)}
            </div>
          </div>
        ) : focusRule.status === 'disabled' ? (
          <p className="text-sm text-muted">This rule is off. Turn it on to preview it.</p>
        ) : (
          <Skeleton className="h-40" />
        )}
      </CardContent>
    </Card>
  );
}

function Sample({ row }: { row: SampleRow }) {
  return (
    <div className="rounded-md border border-border p-2 text-xs">
      <div className="mb-1 font-mono text-muted">{row.id}</div>
      {row.changes.length === 0 ? (
        <p className="text-muted">No change</p>
      ) : (
        <dl className="space-y-1">
          {row.changes.map((c) => (
            <div key={c.field} className="grid grid-cols-[auto_1fr] gap-2">
              <dt><FieldChip name={c.field} /></dt>
              <dd className="break-words"><DiffText before={c.before} after={c.after} /></dd>
            </div>
          ))}
        </dl>
      )}
    </div>
  );
}
