import { Plus, X } from 'lucide-react';
import { Button } from '@/core/ui/button';
import { Input } from '@/core/ui/input';
import { Select } from '@/core/ui/select';
import { isLeaf, isSimpleCondition, OPS, type Condition, type Leaf, type Op } from '../../domain/entities/Rule';
import { JsonField } from './JsonField';

type Mode = 'always' | 'all' | 'any';

const leavesOf = (c: Condition | null): Leaf[] => (!c ? [] : isLeaf(c) ? [c] : 'all' in c ? (c.all as Leaf[]) : 'any' in c ? (c.any as Leaf[]) : []);
const modeOf = (c: Condition | null): Mode => (!c ? 'always' : 'any' in c ? 'any' : 'all');
const build = (mode: Mode, leaves: Leaf[]): Condition | null =>
  mode === 'always' || leaves.length === 0 ? null : leaves.length === 1 ? leaves[0]! : mode === 'all' ? { all: leaves } : { any: leaves };

/** "When" part of a rule: Always, or rows of field / operator / value joined by ALL or ANY. Deeper nesting is edited as JSON. */
export function ConditionEditor({ value, onChange, fieldsListId, disabled }: { value: Condition | null; onChange: (c: Condition | null) => void; fieldsListId: string; disabled?: boolean }) {
  if (!isSimpleCondition(value)) {
    return (
      <div className="space-y-1">
        <p className="text-xs text-muted">This condition has nested groups, so it is edited as JSON.</p>
        <JsonField label="Condition JSON" value={value} onChange={onChange} disabled={disabled} />
      </div>
    );
  }
  const mode = modeOf(value);
  const leaves = leavesOf(value);
  const set = (m: Mode, l: Leaf[]) => onChange(build(m, l));
  const update = (i: number, patch: Partial<Leaf>) => set(mode, leaves.map((l, j) => (j === i ? clean({ ...l, ...patch }) : l)));

  return (
    <div className="space-y-2">
      <div className="flex items-center gap-2 text-sm">
        <span className="text-muted">When</span>
        <Select
          aria-label="Condition type"
          value={mode}
          disabled={disabled}
          className="h-8 w-auto"
          onChange={(e) => {
            const m = e.target.value as Mode;
            set(m, m === 'always' ? [] : leaves.length ? leaves : [{ field: '', op: 'is_not_empty' }]);
          }}
        >
          <option value="always">always (every product)</option>
          <option value="all">ALL of these are true</option>
          <option value="any">ANY of these is true</option>
        </Select>
      </div>
      {mode !== 'always' && (
        <div className="space-y-2">
          {leaves.map((l, i) => <LeafRow key={i} leaf={l} fieldsListId={fieldsListId} disabled={disabled} onChange={(p) => update(i, p)} onRemove={() => set(mode, leaves.filter((_, j) => j !== i))} />)}
          {!disabled && (
            <Button type="button" variant="ghost" size="sm" onClick={() => set(mode, [...leaves, { field: '', op: 'is_not_empty' }])}><Plus /> Add condition</Button>
          )}
        </div>
      )}
    </div>
  );
}

/** Drops value fields the operator does not use. */
function clean(l: Leaf): Leaf {
  const kind = OPS.find((o) => o.op === l.op)?.value ?? 'text';
  const out: Leaf = { field: l.field, op: l.op };
  if (kind === 'text' || kind === 'number' || kind === 'list') out.value = l.value ?? (kind === 'list' ? [] : '');
  if (kind === 'field') out.other = l.other ?? '';
  if ((kind === 'text' || kind === 'list') && l.ignore_case) out.ignore_case = true;
  return out;
}

function LeafRow({ leaf, onChange, onRemove, fieldsListId, disabled }: { leaf: Leaf; onChange: (p: Partial<Leaf>) => void; onRemove: () => void; fieldsListId: string; disabled?: boolean }) {
  const kind = OPS.find((o) => o.op === leaf.op)?.value ?? 'text';
  return (
    <div className="flex flex-wrap items-center gap-2">
      <Input aria-label="Field" list={fieldsListId} value={leaf.field} disabled={disabled} onChange={(e) => onChange({ field: e.target.value })} placeholder="field" className="h-8 w-40 font-mono text-xs" />
      <Select aria-label="Operator" value={leaf.op} disabled={disabled} onChange={(e) => onChange({ op: e.target.value as Op })} className="h-8 w-auto">
        {OPS.map((o) => <option key={o.op} value={o.op}>{o.label}</option>)}
      </Select>
      {kind === 'text' && <Input aria-label="Value" value={String(leaf.value ?? '')} disabled={disabled} onChange={(e) => onChange({ value: e.target.value })} className="h-8 min-w-[140px] flex-1" />}
      {kind === 'number' && <Input aria-label="Value" type="number" value={String(leaf.value ?? '')} disabled={disabled} onChange={(e) => onChange({ value: e.target.value === '' ? '' : Number(e.target.value) })} className="h-8 w-24" />}
      {kind === 'list' && (
        <Input
          aria-label="Values, comma separated"
          value={Array.isArray(leaf.value) ? leaf.value.join(', ') : String(leaf.value ?? '')}
          disabled={disabled}
          placeholder="a, b, c"
          onChange={(e) => onChange({ value: e.target.value.split(',').map((s) => s.trim()).filter(Boolean) })}
          className="h-8 min-w-[140px] flex-1"
        />
      )}
      {kind === 'field' && <Input aria-label="Other field" list={fieldsListId} value={leaf.other ?? ''} disabled={disabled} onChange={(e) => onChange({ other: e.target.value })} className="h-8 w-40 font-mono text-xs" />}
      {(kind === 'text' || kind === 'list') && (
        <label className="flex items-center gap-1 text-xs text-muted">
          <input type="checkbox" checked={!!leaf.ignore_case} disabled={disabled} onChange={(e) => onChange({ ignore_case: e.target.checked })} /> ignore case
        </label>
      )}
      {!disabled && <Button type="button" variant="ghost" size="icon" aria-label="Remove condition" onClick={onRemove} className="h-8 w-8"><X /></Button>}
    </div>
  );
}
