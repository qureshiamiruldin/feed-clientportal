import { Plus, X } from 'lucide-react';
import { Button } from '@/core/ui/button';
import { Input } from '@/core/ui/input';
import { Select } from '@/core/ui/select';
import { ACTIONS, type Action } from '../../domain/entities/Rule';
import { JsonField } from './JsonField';

const ADVANCED = ['first_match', 'list_edit', 'url_edit', 'number_format', 'calculate'];
const TEMPLATES: Record<string, Action> = {
  first_match: { type: 'first_match', target: '', source: '', list: [['text', 'value']], default: '' },
  list_edit: { type: 'list_edit', target: '', sep: ',', keep_when: { field: '__item', op: 'is_not_empty' } },
  url_edit: { type: 'url_edit', target: 'link', remove_fragment: true, set_params: {}, remove_params: [] },
  number_format: { type: 'number_format', target: 'price', decimals: 2, unit: '' },
  calculate: { type: 'calculate', target: 'price', multiply: 1, add: 0, decimals: 2 },
};

/** "Then" part of a rule: a list of actions, each with its own fields. Rare action types are edited as JSON. */
export function ActionList({ actions, onChange, fieldsListId, disabled }: { actions: Action[]; onChange: (a: Action[]) => void; fieldsListId: string; disabled?: boolean }) {
  const update = (i: number, a: Action) => onChange(actions.map((x, j) => (j === i ? a : x)));
  return (
    <div className="space-y-2">
      {actions.map((a, i) => (
        <div key={i} className="flex items-start gap-2 rounded-md border border-border p-2">
          <div className="min-w-0 flex-1"><ActionEditor action={a} fieldsListId={fieldsListId} disabled={disabled} onChange={(x) => update(i, x)} /></div>
          {!disabled && actions.length > 1 && <Button type="button" variant="ghost" size="icon" aria-label="Remove action" className="h-8 w-8" onClick={() => onChange(actions.filter((_, j) => j !== i))}><X /></Button>}
        </div>
      ))}
      {!disabled && <Button type="button" variant="ghost" size="sm" onClick={() => onChange([...actions, { type: 'set_value', target: '', value: '' }])}><Plus /> Add action</Button>}
    </div>
  );
}

function ActionEditor({ action, onChange, fieldsListId, disabled }: { action: Action; onChange: (a: Action) => void; fieldsListId: string; disabled?: boolean }) {
  const def = ACTIONS.find((d) => d.type === action.type);
  const changeType = (type: string) => {
    if (TEMPLATES[type]) return onChange({ ...TEMPLATES[type]!, target: action.target ?? TEMPLATES[type]!.target });
    const next = ACTIONS.find((d) => d.type === type)!;
    const out: Action = { type };
    for (const f of next.fields) out[f.key] = f.kind === 'bool' ? false : f.kind === 'case' ? 'title' : String(action[f.key] ?? '');
    onChange(out);
  };

  return (
    <div className="flex flex-wrap items-center gap-2">
      <Select aria-label="Action" value={action.type} disabled={disabled} onChange={(e) => changeType(e.target.value)} className="h-8 w-auto">
        {ACTIONS.map((d) => <option key={d.type} value={d.type}>{d.label}</option>)}
        <optgroup label="Advanced (JSON)">
          {ADVANCED.map((t) => <option key={t} value={t}>{t.replace('_', ' ')}</option>)}
        </optgroup>
      </Select>
      {def ? (
        def.fields.map((f) =>
          f.kind === 'bool' ? (
            <label key={f.key} className="flex items-center gap-1 text-xs text-muted">
              <input type="checkbox" checked={!!action[f.key]} disabled={disabled} onChange={(e) => onChange({ ...action, [f.key]: e.target.checked })} /> {f.label}
            </label>
          ) : f.kind === 'case' ? (
            <Select key={f.key} aria-label={f.label} value={String(action[f.key] ?? 'title')} disabled={disabled} onChange={(e) => onChange({ ...action, [f.key]: e.target.value })} className="h-8 w-auto">
              <option value="title">Title Case</option><option value="upper">UPPER</option><option value="lower">lower</option>
            </Select>
          ) : (
            <Input
              key={f.key}
              aria-label={f.label}
              placeholder={f.label}
              list={f.kind === 'field' ? fieldsListId : undefined}
              value={String(action[f.key] ?? '')}
              disabled={disabled}
              onChange={(e) => onChange({ ...action, [f.key]: e.target.value })}
              className={f.kind === 'field' ? 'h-8 w-36 font-mono text-xs' : 'h-8 min-w-[120px] flex-1'}
            />
          ),
        )
      ) : (
        <div className="w-full"><JsonField label="Action JSON" value={action} onChange={onChange} disabled={disabled} rows={5} /></div>
      )}
    </div>
  );
}
