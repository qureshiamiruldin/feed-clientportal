import { Fragment } from 'react';
import { ChevronRight } from 'lucide-react';
import { FieldChip } from '@/core/ui/FieldChip';
import { SeverityBadge } from '@/core/ui/SeverityBadge';
import { InlineBar } from '@/core/ui/SplitBar';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/core/ui/table';
import { cn } from '@/core/utils/cn';
import { formatNumber, formatPercent } from '@/core/utils/format';
import type { Finding } from '../../domain/entities/FeedHealth';
import { FindingSamples } from './FindingSamples';

interface Props { findings: Finding[]; expanded: string | null; onToggle: (id: string) => void }

export function FindingsTable({ findings, expanded, onToggle }: Props) {
  return (
    <Table>
      <TableHeader>
        <TableRow>
          <TableHead className="w-8"><span className="sr-only">Expand</span></TableHead>
          <TableHead>Issue</TableHead>
          <TableHead>Field</TableHead>
          <TableHead>Severity</TableHead>
          <TableHead className="text-right">Products</TableHead>
          <TableHead className="w-44">Share of feed</TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        {findings.map((f) => {
          const open = expanded === f.id;
          return (
            <Fragment key={f.id}>
              <TableRow className={cn('cursor-pointer hover:bg-surface-muted/60', open && 'border-b-0 bg-surface-muted/60')} onClick={() => onToggle(f.id)}>
                <TableCell className="pr-0">
                  <button
                    aria-expanded={open}
                    aria-controls={`samples-${f.id}`}
                    aria-label={`${open ? 'Hide' : 'Show'} sample products for ${f.check}`}
                    onClick={(e) => { e.stopPropagation(); onToggle(f.id); }}
                    className="grid h-6 w-6 place-items-center rounded text-muted hover:text-text"
                  >
                    <ChevronRight className={cn('h-4 w-4 transition-transform', open && 'rotate-90')} />
                  </button>
                </TableCell>
                <TableCell className="min-w-48 font-medium">{f.check}</TableCell>
                <TableCell><FieldChip name={f.field} /></TableCell>
                <TableCell><SeverityBadge severity={f.severity} /></TableCell>
                <TableCell className="text-right tabular-nums">{formatNumber(f.rows)}</TableCell>
                <TableCell>
                  <div className="flex items-center gap-2">
                    <InlineBar value={f.share} className={f.severity === 'error' ? 'bg-danger' : 'bg-warning'} />
                    <span className="w-12 shrink-0 text-right text-xs tabular-nums text-muted">{formatPercent(f.share)}</span>
                  </div>
                </TableCell>
              </TableRow>
              {open && (
                <tr id={`samples-${f.id}`} className="border-b border-border">
                  <td colSpan={6} className="p-0"><FindingSamples samples={f.samples} total={f.rows} /></td>
                </tr>
              )}
            </Fragment>
          );
        })}
      </TableBody>
    </Table>
  );
}
