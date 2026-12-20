import type { FindingSample } from '../../domain/entities/FeedHealth';
import { Tooltip } from '@/core/ui/tooltip';
import { Empty } from '@/core/ui/DiffText';

export function FindingSamples({ samples, total }: { samples: FindingSample[]; total: number }) {
  return (
    <div className="space-y-2 bg-surface-muted/50 px-3 py-3 sm:pl-12">
      <p className="text-xs text-muted">Sample products ({samples.length} of {total.toLocaleString('en-GB')})</p>
      <ul className="divide-y divide-border overflow-hidden rounded-md border border-border bg-surface">
        {samples.map((s, i) => (
          <li key={`${s.id}-${i}`} className="grid grid-cols-[minmax(0,10rem)_minmax(0,1fr)] gap-3 px-3 py-2 text-sm">
            <span className="truncate font-mono text-xs">{s.id}</span>
            {s.value ? (
              <Tooltip content={s.value}>
                <span tabIndex={0} className="truncate font-mono text-xs text-muted">{s.value}</span>
              </Tooltip>
            ) : <span className="text-xs"><Empty /></span>}
          </li>
        ))}
      </ul>
    </div>
  );
}
