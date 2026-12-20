import { useState } from 'react';
import { AlertTriangle, ArrowDown, ArrowUp, Braces, Trash2 } from 'lucide-react';
import { Badge } from '@/core/ui/badge';
import { Button } from '@/core/ui/button';
import { Input } from '@/core/ui/input';
import { Switch } from '@/core/ui/switch';
import { cn } from '@/core/utils/cn';
import { formatNumber } from '@/core/utils/format';
import type { Rule, RuleReport } from '../../domain/entities/Rule';
import { ActionList } from './ActionEditor';
import { ConditionEditor } from './ConditionEditor';
import { JsonField } from './JsonField';

interface RuleCardProps {
  rule: Rule;
  index: number;
  count: number;
  report: RuleReport | undefined;
  selected: boolean;
  disabled: boolean;
  fieldsListId: string;
  onSelect: () => void;
  onChange: (r: Rule) => void;
  onMove: (dir: -1 | 1) => void;
  onDelete: () => void;
}

export function RuleCard({ rule, index, count, report, selected, disabled, fieldsListId, onSelect, onChange, onMove, onDelete }: RuleCardProps) {
  const [json, setJson] = useState(false);
  const enabled = rule.status !== 'disabled';
  const warnings = report?.warnings ?? [];

  return (
    <div className={cn('rounded-lg border bg-surface', selected ? 'border-primary shadow-sm' : 'border-border', !enabled && 'opacity-60')}>
      <div className="flex items-center gap-2 p-3">
        <button type="button" onClick={onSelect} aria-expanded={selected} className="flex min-w-0 flex-1 items-center gap-3 text-left">
          <span className="grid h-6 w-6 shrink-0 place-items-center rounded-full bg-surface-muted text-xs font-semibold">{index + 1}</span>
          <span className="min-w-0 flex-1">
            <span className="block truncate text-sm font-medium">{rule.name || 'Untitled rule'}</span>
            <span className="block text-xs text-muted">
              {!enabled ? 'Off' : report ? (report.error ? <span className="text-danger">Could not run</span> : `${formatNumber(report.rows_changed)} products changed`) : '…'}
            </span>
          </span>
          {warnings.length > 0 && enabled && <Badge variant="warning" title={warnings.join('\n')}><AlertTriangle className="h-3 w-3" /> {warnings.length}</Badge>}
        </button>
        <Switch checked={enabled} disabled={disabled} aria-label={enabled ? 'Turn rule off' : 'Turn rule on'} onCheckedChange={(on) => onChange({ ...rule, status: on ? 'published' : 'disabled' })} />
        {!disabled && (
          <div className="flex">
            <Button type="button" variant="ghost" size="icon" className="h-8 w-8" aria-label="Move up" disabled={index === 0} onClick={() => onMove(-1)}><ArrowUp /></Button>
            <Button type="button" variant="ghost" size="icon" className="h-8 w-8" aria-label="Move down" disabled={index === count - 1} onClick={() => onMove(1)}><ArrowDown /></Button>
          </div>
        )}
      </div>

      {selected && (
        <div className="space-y-4 border-t border-border p-4">
          {warnings.length > 0 && (
            <ul className="space-y-1 rounded-md bg-warning/10 p-2 text-xs">
              {warnings.map((w) => <li key={w} className="flex gap-1.5"><AlertTriangle className="mt-0.5 h-3 w-3 shrink-0" /> {w}</li>)}
            </ul>
          )}
          <div className="flex flex-wrap items-center gap-2">
            <Input aria-label="Rule name" value={rule.name} disabled={disabled} onChange={(e) => onChange({ ...rule, name: e.target.value })} className="h-8 min-w-[200px] flex-1 font-medium" maxLength={120} />
            <Button type="button" variant="outline" size="sm" onClick={() => setJson((j) => !j)} aria-pressed={json}><Braces /> {json ? 'Form' : 'JSON'}</Button>
            {!disabled && <Button type="button" variant="ghost" size="sm" onClick={onDelete} className="text-danger"><Trash2 /> Delete</Button>}
          </div>
          {json ? (
            <JsonField label="Rule JSON" value={rule} rows={14} disabled={disabled} onChange={(r) => onChange({ ...r, id: rule.id, order: rule.order })} />
          ) : (
            <>
              <ConditionEditor value={rule.condition} fieldsListId={fieldsListId} disabled={disabled} onChange={(condition) => onChange({ ...rule, condition })} />
              <div className="space-y-2">
                <p className="text-sm text-muted">Then</p>
                <ActionList actions={rule.actions} fieldsListId={fieldsListId} disabled={disabled} onChange={(actions) => onChange({ ...rule, actions })} />
              </div>
              <label className="flex items-center gap-2 text-xs text-muted">
                Expected products changed (optional, warns when different)
                <Input
                  type="number"
                  min={0}
                  value={rule.expected_count ?? ''}
                  disabled={disabled}
                  className="h-8 w-24"
                  onChange={(e) => {
                    const { expected_count: _drop, ...rest } = rule;
                    void _drop;
                    onChange(e.target.value === '' ? rest : { ...rest, expected_count: Number(e.target.value) });
                  }}
                />
              </label>
            </>
          )}
        </div>
      )}
    </div>
  );
}
