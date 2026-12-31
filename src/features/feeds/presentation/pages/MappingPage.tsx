import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { AlertTriangle, Save, Sparkles, Undo2 } from 'lucide-react';
import { toast } from 'sonner';
import { errorMessage } from '@/core/errors/AppError';
import { useFeedScope } from '@/core/state/selectionStore';
import { Badge } from '@/core/ui/badge';
import { Button } from '@/core/ui/button';
import { Card } from '@/core/ui/card';
import { NoFeedState, QueryErrorState } from '@/core/ui/QueryErrorState';
import { Select } from '@/core/ui/select';
import { Skeleton } from '@/core/ui/skeleton';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/core/ui/table';
import { formatNumber } from '@/core/utils/format';
import type { ColumnMapping } from '../../domain/entities/Feed';
import { useMapping, useSaveMapping } from '../hooks/useWorkspaces';

type Choices = Record<string, string>;

/** What each column is used as now ('' keeps it under its own name). */
const choicesOf = (m: ColumnMapping): Choices => Object.fromEntries(m.columns.map((c) => [c.name, c.field && c.field !== c.name ? c.field : '']));

/**
 * Column mapping: tells the audit and the rules which of the client's columns holds which Google
 * field ("Product Name" is title, "SKU" is id). The file itself is never changed.
 */
export default function MappingPage() {
  const { feedId, noFeed } = useFeedScope();
  const mapping = useMapping(feedId);
  const save = useSaveMapping(feedId);
  const server = useMemo(() => (mapping.data ? choicesOf(mapping.data) : null), [mapping.data]);
  const [choices, setChoices] = useState<Choices | null>(null);
  useEffect(() => { setChoices(server); }, [server]);

  if (noFeed) return <Card><NoFeedState /></Card>;
  if (mapping.isError) return <Card><QueryErrorState error={mapping.error} onRetry={() => mapping.refetch()} /></Card>;
  if (!mapping.data || !choices) return <div className="space-y-3"><Skeleton className="h-10 w-64" />{Array.from({ length: 6 }, (_, i) => <Skeleton key={i} className="h-12" />)}</div>;

  const m = mapping.data;
  if (!m.hasSource) {
    return (
      <Card className="p-8 text-center">
        <h1 className="mb-2 text-lg font-semibold">Column mapping</h1>
        <p className="text-sm text-muted">Upload the feed file first. Its columns are matched to Google fields automatically, and you can review the matches here.</p>
        <Button asChild className="mt-4"><Link to="/feeds">Go to Feeds</Link></Button>
      </Card>
    );
  }

  const dirty = JSON.stringify(choices) !== JSON.stringify(server);
  const usedAs = (col: string) => choices[col] || col;
  const counts = new Map<string, number>();
  for (const c of m.columns) counts.set(usedAs(c.name), (counts.get(usedAs(c.name)) ?? 0) + (choices[c.name] ? 1 : 0));
  // Two columns mapped to the same field.
  const clashes = new Set([...counts].filter(([, n]) => n > 1).map(([f]) => f));
  const provided = new Set(m.columns.map((c) => usedAs(c.name)));
  const missing = m.fields.filter((f) => f.required && !provided.has(f.field));
  const noId = !provided.has('id');
  const pending = m.columns.filter((c) => c.suggested && !choices[c.name] && !provided.has(c.suggested));

  const set = (col: string, field: string) => setChoices({ ...choices, [col]: field });
  const acceptSuggestions = () => setChoices({ ...choices, ...Object.fromEntries(pending.map((c) => [c.name, c.suggested!])) });
  const submit = () =>
    save.mutate(Object.fromEntries(Object.entries(choices).filter(([, f]) => f)), {
      onSuccess: () => toast.success('Mapping saved. The audit is running again with it.'),
      onError: (e) => toast.error(errorMessage(e)),
    });

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl font-semibold">Column mapping</h1>
          <p className="max-w-2xl text-sm text-muted">
            Which column of <span className="font-medium text-text">{m.filename ?? 'the file'}</span> holds which Google field. The checks and rules use the Google names; the file itself is not changed.
            {!m.canEdit && <> <Badge variant="outline">Read only</Badge></>}
          </p>
        </div>
        {m.canEdit && (
          <div className="flex flex-wrap gap-2">
            {pending.length > 0 && <Button variant="outline" onClick={acceptSuggestions}><Sparkles /> Use {pending.length} suggested {pending.length === 1 ? 'match' : 'matches'}</Button>}
            <Button variant="outline" onClick={() => setChoices(server)} disabled={!dirty}><Undo2 /> Undo changes</Button>
            <Button onClick={submit} disabled={!dirty || save.isPending || clashes.size > 0 || noId}><Save /> Save and re-run audit</Button>
          </div>
        )}
      </div>

      {(missing.length > 0 || clashes.size > 0) && (
        <div role="status" className="flex gap-2 rounded-lg border border-warning/40 bg-warning/10 p-3 text-sm">
          <AlertTriangle className="mt-0.5 size-4 shrink-0 text-[rgb(var(--warning-fg))]" />
          <div className="space-y-1">
            {clashes.size > 0 && <p>More than one column is mapped to {[...clashes].join(', ')}. Choose one.</p>}
            {noId && <p>Choose the column that holds the product id. Saving needs it.</p>}
            {missing.length > 0 && (
              <p>No column for {missing.map((f) => f.label.toLowerCase()).join(', ')}. Every product is flagged for {missing.length === 1 ? 'it' : 'these'} unless you map a column or a rule fills it.</p>
            )}
          </div>
        </div>
      )}

      <Card className="overflow-hidden">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Column in the file</TableHead>
              <TableHead>Example values</TableHead>
              <TableHead className="w-64">Use as Google field</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {m.columns.map((c) => {
              const isGoogle = m.fields.some((f) => f.field === c.name);
              const value = choices[c.name] ?? '';
              const clash = !!value && clashes.has(value);
              return (
                <TableRow key={c.name}>
                  <TableCell className="align-top">
                    <code className="text-sm">{c.name}</code>
                    <div className="text-xs text-muted">{formatNumber(c.filled)} of {formatNumber(m.rowCount)} filled</div>
                  </TableCell>
                  <TableCell className="max-w-[340px] align-top text-xs text-muted">
                    {c.samples.length ? c.samples.map((s) => <div key={s} className="truncate" title={s}>{s}</div>) : <span className="italic">empty</span>}
                  </TableCell>
                  <TableCell className="align-top">
                    <Select
                      aria-label={`Google field for ${c.name}`}
                      value={value}
                      disabled={!m.canEdit}
                      onChange={(e) => set(c.name, e.target.value)}
                      className={clash ? 'border-danger' : undefined}
                    >
                      <option value="">{isGoogle ? `${c.name} (already a Google name)` : 'Keep as it is'}</option>
                      {m.fields.filter((f) => f.field !== c.name).map((f) => (
                        <option key={f.field} value={f.field}>{f.label} ({f.field}){f.required ? ' *' : ''}</option>
                      ))}
                    </Select>
                    {c.suggested && value !== c.suggested && (
                      <button type="button" className="mt-1 text-xs text-primary hover:underline disabled:opacity-50" disabled={!m.canEdit} onClick={() => set(c.name, c.suggested!)}>
                        Suggested: {c.suggested}
                      </button>
                    )}
                  </TableCell>
                </TableRow>
              );
            })}
          </TableBody>
        </Table>
      </Card>
      <p className="text-xs text-muted">* Required by Google. New uploads keep this mapping, and new columns are matched automatically where the match is clear.</p>
    </div>
  );
}
