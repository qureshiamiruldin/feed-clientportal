import { useState } from 'react';
import { Plus, Trash2 } from 'lucide-react';
import { Button } from '@/core/ui/button';
import { Input } from '@/core/ui/input';
import type { Lookups } from '../../domain/entities/Rule';
import { JsonField } from './JsonField';

/** Lookup tables used by "Look up in table" actions: name -> { from: to }. */
export function LookupsEditor({ value, onChange, disabled }: { value: Lookups; onChange: (l: Lookups) => void; disabled?: boolean }) {
  const [name, setName] = useState('');
  const names = Object.keys(value);
  return (
    <div className="space-y-4">
      {names.length === 0 && <p className="text-sm text-muted">No lookup tables yet.</p>}
      {names.map((n) => (
        <div key={n} className="space-y-1">
          <div className="flex items-center justify-between">
            <code className="text-sm font-semibold">{n}</code>
            {!disabled && (
              <Button type="button" variant="ghost" size="sm" className="text-danger" onClick={() => { const { [n]: _drop, ...rest } = value; void _drop; onChange(rest); }}>
                <Trash2 /> Delete
              </Button>
            )}
          </div>
          <JsonField label={`Lookup table ${n}`} value={value[n]!} rows={6} disabled={disabled} onChange={(t) => onChange({ ...value, [n]: t })} />
        </div>
      ))}
      {!disabled && (
        <form className="flex gap-2" onSubmit={(e) => { e.preventDefault(); const k = name.trim(); if (k && !value[k]) { onChange({ ...value, [k]: {} }); setName(''); } }}>
          <Input aria-label="New table name" placeholder="new_table_name" value={name} onChange={(e) => setName(e.target.value.replace(/[^a-z0-9_]/gi, '_'))} className="h-8 font-mono text-xs" />
          <Button type="submit" size="sm" variant="outline" disabled={!name.trim()}><Plus /> Add table</Button>
        </form>
      )}
    </div>
  );
}
