import { useState } from 'react';
import { Check, Lightbulb, X } from 'lucide-react';
import { Badge } from '@/core/ui/badge';
import { Button } from '@/core/ui/button';
import { Card } from '@/core/ui/card';
import { DiffText } from '@/core/ui/DiffText';
import { FieldChip } from '@/core/ui/FieldChip';
import { Skeleton } from '@/core/ui/skeleton';
import { Spinner } from '@/core/ui/Spinner';
import { formatNumber } from '@/core/utils/format';
import type { Suggestion, SuggestionsResult } from '../../domain/entities/Rule';

interface SuggestionsPanelProps {
  feedId: string;
  result: SuggestionsResult | undefined;
  loading: boolean;
  error: string | null;
  canEdit: boolean;
  onAdd: (s: Suggestion) => void;
}

const storageKey = (feedId: string) => `rule-suggestions-dismissed:${feedId}`;
function readDismissed(feedId: string): string[] {
  try {
    const v: unknown = JSON.parse(localStorage.getItem(storageKey(feedId)) ?? '[]');
    return Array.isArray(v) ? v.filter((x): x is string => typeof x === 'string') : [];
  } catch {
    return [];
  }
}

/** Fixes proposed from the audit. Adding one puts it at the end of the rules; nothing is live until published. */
export function SuggestionsPanel({ feedId, result, loading, error, canEdit, onAdd }: SuggestionsPanelProps) {
  const [dismissed, setDismissed] = useState<string[]>(() => readDismissed(feedId));
  const [showDismissed, setShowDismissed] = useState(false);
  const dismiss = (id: string, on: boolean) => {
    const next = on ? [...new Set([...dismissed, id])] : dismissed.filter((x) => x !== id);
    setDismissed(next);
    localStorage.setItem(storageKey(feedId), JSON.stringify(next));
  };

  if (error) return <p className="rounded-lg border border-border p-4 text-sm text-danger" role="alert">{error}</p>;
  if (!result) return <div className="space-y-2">{Array.from({ length: 3 }, (_, i) => <Skeleton key={i} className="h-28" />)}</div>;

  const open = result.suggestions.filter((s) => !dismissed.includes(s.id));
  const hidden = result.suggestions.filter((s) => dismissed.includes(s.id));

  return (
    <div className="space-y-3">
      <p className="flex items-center gap-2 text-sm text-muted">
        <Lightbulb className="size-4" />
        Rules suggested from the audit. Each one is tested on your products first: it fixes the products shown and breaks none.
        {loading && <Spinner className="size-4" />}
      </p>

      {open.length === 0 && (
        <p className="rounded-lg border border-dashed border-border p-6 text-center text-sm text-muted">
          {result.suggestions.length ? 'You have dismissed every suggestion.' : 'No suggestions right now. The rules cover everything that can be fixed automatically.'}
        </p>
      )}

      {open.map((s) => (
        <SuggestionCard key={s.id} s={s} canEdit={canEdit} onAdd={() => onAdd(s)} onDismiss={() => dismiss(s.id, true)} />
      ))}

      {hidden.length > 0 && (
        <div>
          <Button variant="link" onClick={() => setShowDismissed((v) => !v)}>{showDismissed ? 'Hide' : 'Show'} dismissed ({hidden.length})</Button>
          {showDismissed && hidden.map((s) => (
            <div key={s.id} className="flex items-center justify-between gap-2 border-b border-border py-2 text-sm">
              <span className="text-muted">{s.title}</span>
              <Button size="sm" variant="ghost" onClick={() => dismiss(s.id, false)}>Bring back</Button>
            </div>
          ))}
        </div>
      )}

      {result.unsolved.length > 0 && (
        <Card className="p-4">
          <h3 className="text-sm font-medium">Needs your input</h3>
          <p className="mb-2 text-xs text-muted">No safe automatic fix was found for these. They need data from the client or a rule written by hand.</p>
          <ul className="space-y-1 text-sm">
            {result.unsolved.map((u) => (
              <li key={u.checkId} className="flex justify-between gap-2"><span>{u.check}</span><span className="text-muted">{formatNumber(u.failing)} products</span></li>
            ))}
          </ul>
        </Card>
      )}
    </div>
  );
}

function SuggestionCard({ s, canEdit, onAdd, onDismiss }: { s: Suggestion; canEdit: boolean; onAdd: () => void; onDismiss: () => void }) {
  return (
    <Card className="space-y-3 p-4" data-testid="suggestion">
      <div className="flex flex-wrap items-start justify-between gap-2">
        <div className="space-y-1">
          <h3 className="font-medium">{s.title}</h3>
          <p className="text-xs text-muted">
            For the check “{s.check}”: fixes <strong className="text-text">{formatNumber(s.fixes)}</strong> of {formatNumber(s.failing)} products.
          </p>
        </div>
        <div className="flex gap-1">
          <Badge variant={s.severity === 'error' ? 'danger' : 'warning'}>{s.severity === 'error' ? 'Error' : 'Warning'}</Badge>
          {s.confidence === 'medium' && <Badge variant="outline">Check before adding</Badge>}
        </div>
      </div>
      <p className="text-sm">{s.why}</p>
      {s.samples.length > 0 && (
        <ul className="space-y-1 rounded-md bg-surface-muted p-2 text-xs">
          {s.samples.map((x) => (
            <li key={x.id} className="flex flex-wrap items-baseline gap-2">
              <span className="font-mono text-muted">{x.id}</span>
              <FieldChip name={x.field} />
              <DiffText before={x.before} after={x.after} />
            </li>
          ))}
        </ul>
      )}
      {canEdit && (
        <div className="flex gap-2">
          <Button size="sm" onClick={onAdd}><Check /> Add to rules</Button>
          <Button size="sm" variant="ghost" onClick={onDismiss}><X /> Dismiss</Button>
        </div>
      )}
    </Card>
  );
}
