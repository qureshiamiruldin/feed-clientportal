import { useEffect, useState } from 'react';
import { Textarea } from '@/core/ui/select';

/** Edits a value as JSON; applies it when the text parses, and says so when it does not. */
export function JsonField<T>({ value, onChange, label, rows = 6, disabled }: { value: T; onChange: (v: T) => void; label: string; rows?: number; disabled?: boolean }) {
  const pretty = JSON.stringify(value, null, 2);
  const [text, setText] = useState(pretty);
  const [error, setError] = useState<string | null>(null);
  useEffect(() => { setText(pretty); setError(null); }, [pretty]);

  return (
    <div className="space-y-1">
      <Textarea
        aria-label={label}
        value={text}
        rows={rows}
        disabled={disabled}
        spellCheck={false}
        className="font-mono text-xs"
        onChange={(e) => {
          setText(e.target.value);
          try {
            const v = JSON.parse(e.target.value) as T;
            setError(null);
            onChange(v);
          } catch {
            setError('Not valid JSON yet.');
          }
        }}
      />
      {error && <p className="text-xs text-danger">{error}</p>}
    </div>
  );
}
