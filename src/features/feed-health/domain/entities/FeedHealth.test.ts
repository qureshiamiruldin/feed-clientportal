import { sortFindings, type Finding } from './FeedHealth';
import { topFixes } from '@/features/overview/domain/usecases/getOverview';

const f = (id: string, severity: Finding['severity'], rows: number): Finding => ({ id, check: id, field: 'x', severity, rows, share: 0, samples: [] });

describe('sortFindings', () => {
  it('puts errors first, then sorts by products affected', () => {
    const sorted = sortFindings([f('w-big', 'warning', 900), f('e-small', 'error', 3), f('e-big', 'error', 50), f('w-small', 'warning', 1)]);
    expect(sorted.map((x) => x.id)).toEqual(['e-big', 'e-small', 'w-big', 'w-small']);
  });
});

describe('topFixes', () => {
  it('returns the 5 rules with most rows changed', () => {
    const rules = [1, 9, 3, 7, 5, 2].map((n, i) => ({ order: i, name: `r${n}`, rowsChanged: n }));
    expect(topFixes(rules).map((r) => r.name)).toEqual(['r9', 'r7', 'r5', 'r3', 'r2']);
  });
});
