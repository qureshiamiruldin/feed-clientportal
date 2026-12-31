import { useEffect, useMemo, useState } from 'react';
import { History, Plus, Rocket, Save, Undo2 } from 'lucide-react';
import { toast } from 'sonner';
import { errorMessage } from '@/core/errors/AppError';
import { useFeedScope } from '@/core/state/selectionStore';
import { Badge } from '@/core/ui/badge';
import { Button } from '@/core/ui/button';
import { Card } from '@/core/ui/card';
import { Dialog } from '@/core/ui/dialog';
import { NoFeedState, QueryErrorState } from '@/core/ui/QueryErrorState';
import { Textarea } from '@/core/ui/select';
import { Skeleton } from '@/core/ui/skeleton';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/core/ui/tabs';
import { newRuleId, type Rule, type RuleSet, type Suggestion } from '../../domain/entities/Rule';
import { HistorySheet } from '../components/HistorySheet';
import { LookupsEditor } from '../components/LookupsEditor';
import { PreviewPane } from '../components/PreviewPane';
import { RuleCard } from '../components/RuleCard';
import { SuggestionsPanel } from '../components/SuggestionsPanel';
import { useDiscardDraft, useFeedInfo, usePreview, usePublish, useRules, useSaveDraft, useSuggestions } from '../hooks/useRules';

const FIELDS_LIST_ID = 'rule-fields';

/** Gives every rule an id and numbers them in list order. */
const normalize = (set: RuleSet): RuleSet => ({
  lookups: set.lookups,
  rules: set.rules.map((r, i) => ({ ...r, id: r.id ?? newRuleId(), order: i + 1 })),
});
const same = (a: RuleSet | null, b: RuleSet | null) => JSON.stringify(a) === JSON.stringify(b);

export default function RulesPage() {
  const { feedId, noFeed } = useFeedScope();
  const rules = useRules(feedId);
  const feed = useFeedInfo(feedId);
  const save = useSaveDraft(feedId);
  const discard = useDiscardDraft(feedId);
  const publish = usePublish(feedId);

  const server = useMemo(() => (rules.data ? normalize(rules.data.draft) : null), [rules.data]);
  const [edit, setEdit] = useState<RuleSet | null>(null);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [onlyChanged, setOnlyChanged] = useState(true);
  const [lookupId, setLookupId] = useState('');
  const [historyOpen, setHistoryOpen] = useState(false);
  const [publishOpen, setPublishOpen] = useState(false);
  const [discardOpen, setDiscardOpen] = useState(false);
  const [note, setNote] = useState('');

  // Load the server draft when it first arrives, when the feed changes, and after restore or discard.
  useEffect(() => { setEdit(server); }, [server]);
  useEffect(() => { setSelectedId(null); setLookupId(''); }, [feedId]);

  const canEdit = rules.data?.canEdit ?? false;
  const dirty = !!edit && !same(edit, server);
  const canPublish = canEdit && (dirty || !!rules.data?.hasUnpublishedChanges);
  const selected = edit?.rules.find((r) => r.id === selectedId);
  const preview = usePreview(feedId, edit ? { ...edit, focusRuleId: selectedId ?? undefined, lookupId: lookupId.trim() || undefined, onlyChanged } : null);
  const suggestions = useSuggestions(feedId, edit, !!feed.data?.source);
  const openSuggestions = suggestions.data?.suggestions.length ?? 0;
  const reports = useMemo(() => new Map((preview.data?.rules ?? []).map((r) => [r.id, r])), [preview.data]);
  const fields = useMemo(() => {
    const s = new Set(feed.data?.source?.columns ?? []);
    edit?.rules.forEach((r) => r.actions.forEach((a) => typeof a.target === 'string' && a.target && s.add(a.target)));
    return [...s].sort();
  }, [feed.data, edit]);

  // Warn before leaving the page with unsaved edits.
  useEffect(() => {
    if (!dirty) return;
    const h = (e: BeforeUnloadEvent) => e.preventDefault();
    window.addEventListener('beforeunload', h);
    return () => window.removeEventListener('beforeunload', h);
  }, [dirty]);

  if (noFeed) return <Card><NoFeedState /></Card>;
  if (rules.isError) return <Card><QueryErrorState error={rules.error} onRetry={() => rules.refetch()} /></Card>;
  if (!edit || !rules.data) return <div className="space-y-3"><Skeleton className="h-10 w-64" />{Array.from({ length: 5 }, (_, i) => <Skeleton key={i} className="h-14" />)}</div>;

  const setRules = (list: Rule[]) => setEdit({ ...edit, rules: list.map((r, i) => ({ ...r, order: i + 1 })) });
  const updateRule = (id: string, r: Rule) => setRules(edit.rules.map((x) => (x.id === id ? r : x)));
  const move = (i: number, dir: -1 | 1) => {
    const list = [...edit.rules];
    [list[i], list[i + dir]] = [list[i + dir]!, list[i]!];
    setRules(list);
  };
  const addRule = () => {
    const id = newRuleId();
    setRules([...edit.rules, { id, name: 'New rule', order: edit.rules.length + 1, status: 'published', condition: null, actions: [{ type: 'tidy', target: 'title' }] }]);
    setSelectedId(id);
  };
  const addSuggestion = (sg: Suggestion) => {
    // Lookup tables keep their names unless the draft already has a different table with that name.
    const lookups = { ...edit.lookups };
    const renames: Record<string, string> = {};
    for (const [name, table] of Object.entries(sg.lookups)) {
      let n = name;
      for (let i = 2; lookups[n] && JSON.stringify(lookups[n]) !== JSON.stringify(table); i++) n = `${name}_${i}`;
      lookups[n] = table;
      if (n !== name) renames[name] = n;
    }
    const actions = sg.rule.actions.map((a) => (a.type === 'lookup' && typeof a.table === 'string' && renames[a.table] ? { ...a, table: renames[a.table] } : a));
    const id = newRuleId();
    setEdit({ lookups, rules: [...edit.rules, { ...sg.rule, actions, id, order: edit.rules.length + 1, status: 'published' }] });
    setSelectedId(id);
    toast.success('Rule added at the end. Save the draft or publish to keep it.');
  };
  const saveDraft = () => save.mutate(edit, { onSuccess: () => toast.success('Draft saved'), onError: (e) => toast.error(errorMessage(e)) });
  const doDiscard = () =>
    discard.mutate(undefined, { onSuccess: () => { setDiscardOpen(false); toast.success('Draft discarded'); }, onError: (e) => toast.error(errorMessage(e)) });
  const doPublish = async () => {
    try {
      if (dirty) await save.mutateAsync(edit);
      const r = await publish.mutateAsync(note);
      setPublishOpen(false);
      setNote('');
      toast.success(`Version ${r.version.version} is live. Products are being updated now.`);
    } catch (e) {
      toast.error(errorMessage(e));
    }
  };

  const live = rules.data.published;
  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl font-semibold">Rules</h1>
          <p className="text-sm text-muted">
            Rules run top to bottom on every product.{' '}
            {live ? <>Live: version {live.version}.</> : 'Nothing published yet.'}{' '}
            {dirty ? <Badge variant="warning">Unsaved changes</Badge> : rules.data.hasUnpublishedChanges ? <Badge variant="outline">Draft not published</Badge> : null}
            {!canEdit && <Badge variant="outline">Read only</Badge>}
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Button variant="outline" onClick={() => setHistoryOpen(true)}><History /> History</Button>
          {canEdit && (
            <>
              <Button variant="outline" onClick={() => setDiscardOpen(true)} disabled={!canPublish || !live}><Undo2 /> Discard</Button>
              <Button variant="outline" onClick={saveDraft} disabled={!dirty || save.isPending}><Save /> Save draft</Button>
              <Button onClick={() => setPublishOpen(true)} disabled={!canPublish}><Rocket /> Publish</Button>
            </>
          )}
        </div>
      </div>

      <datalist id={FIELDS_LIST_ID}>{fields.map((f) => <option key={f} value={f} />)}</datalist>

      <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_420px]">
        <Tabs defaultValue="rules">
          <TabsList>
            <TabsTrigger value="rules">Rules ({edit.rules.length})</TabsTrigger>
            <TabsTrigger value="lookups">Lookup tables ({Object.keys(edit.lookups).length})</TabsTrigger>
            <TabsTrigger value="suggestions">Suggestions{openSuggestions ? ` (${openSuggestions})` : ''}</TabsTrigger>
          </TabsList>
          <TabsContent value="rules" className="space-y-2">
            {edit.rules.length === 0 && <p className="rounded-lg border border-dashed border-border p-6 text-center text-sm text-muted">No rules yet. Add one to start fixing products.</p>}
            {edit.rules.map((r, i) => (
              <RuleCard
                key={r.id}
                rule={r}
                index={i}
                count={edit.rules.length}
                report={reports.get(r.id)}
                selected={r.id === selectedId}
                disabled={!canEdit}
                fieldsListId={FIELDS_LIST_ID}
                onSelect={() => setSelectedId((s) => (s === r.id ? null : r.id!))}
                onChange={(x) => updateRule(r.id!, x)}
                onMove={(d) => move(i, d)}
                onDelete={() => { setRules(edit.rules.filter((x) => x.id !== r.id)); setSelectedId(null); }}
              />
            ))}
            {canEdit && <Button variant="outline" onClick={addRule} disabled={edit.rules.length >= 200}><Plus /> Add rule</Button>}
          </TabsContent>
          <TabsContent value="lookups">
            <Card className="p-4"><LookupsEditor value={edit.lookups} disabled={!canEdit} onChange={(lookups) => setEdit({ ...edit, lookups })} /></Card>
          </TabsContent>
          <TabsContent value="suggestions">
            {feed.data?.source ? (
              <SuggestionsPanel
                key={feedId}
                feedId={feedId!}
                result={suggestions.data}
                loading={suggestions.isFetching}
                error={suggestions.isError ? errorMessage(suggestions.error) : null}
                canEdit={canEdit}
                onAdd={addSuggestion}
              />
            ) : (
              <p className="rounded-lg border border-dashed border-border p-6 text-center text-sm text-muted">Upload the feed file to get suggestions.</p>
            )}
          </TabsContent>
        </Tabs>

        <PreviewPane
          result={preview.data}
          loading={preview.isFetching}
          error={preview.isError ? errorMessage(preview.error) : null}
          focusRule={selected}
          onlyChanged={onlyChanged}
          onOnlyChanged={setOnlyChanged}
          lookupId={lookupId}
          onLookupId={setLookupId}
        />
      </div>

      {feedId && <HistorySheet feedId={feedId} open={historyOpen} onOpenChange={setHistoryOpen} canEdit={canEdit} liveVersion={live?.version ?? null} onRestored={() => setSelectedId(null)} />}

      <Dialog open={publishOpen} onOpenChange={setPublishOpen} title={`Publish version ${(live?.version ?? 0) + 1}`} description="The rules go live and every product is updated in the background. You can restore an older version at any time.">
        <div className="space-y-4">
          <Textarea aria-label="What changed (optional)" placeholder="What changed? (optional)" value={note} onChange={(e) => setNote(e.target.value)} maxLength={500} rows={3} />
          <div className="flex justify-end gap-2">
            <Button variant="outline" onClick={() => setPublishOpen(false)}>Cancel</Button>
            <Button onClick={doPublish} disabled={publish.isPending || save.isPending}><Rocket /> Publish</Button>
          </div>
        </div>
      </Dialog>

      <Dialog open={discardOpen} onOpenChange={setDiscardOpen} title="Discard draft?" description={`Your changes are thrown away and the rules go back to version ${live?.version ?? ''}.`}>
        <div className="flex justify-end gap-2">
          <Button variant="outline" onClick={() => setDiscardOpen(false)}>Keep editing</Button>
          <Button variant="danger" onClick={doDiscard} disabled={discard.isPending}>Discard</Button>
        </div>
      </Dialog>
    </div>
  );
}
