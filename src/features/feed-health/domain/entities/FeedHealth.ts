export type FindingSeverity = 'error' | 'warning';

export interface Totals {
  products: number;
  withErrors: number;
  warningsOnly: number;
  clean: number;
  /** Percentage 0–100 */
  cleanShare: number;
}

export interface FindingSample { id: string; value: string }

export interface Finding {
  id: string;
  check: string;
  field: string;
  severity: FindingSeverity;
  rows: number;
  /** Percentage of the feed 0–100 */
  share: number;
  samples: FindingSample[];
}

export interface AuditSnapshot { totals: Totals; findings: Finding[] }

export interface RuleApplied { order: number; name: string; rowsChanged: number }

export interface FeedHealth {
  feedId: string;
  generatedAt: string;
  before: AuditSnapshot;
  after: AuditSnapshot;
  rulesApplied: RuleApplied[];
  /** The uploaded file these results are for. */
  source: { filename: string | null; rows: number; uploadedAt: string } | null;
  /** A run newer than these results that is still going or failed. */
  newerRun: { status: string; error: string | null } | null;
}

/** Errors first, then by products affected (desc), then by check name. */
export function sortFindings(findings: Finding[]): Finding[] {
  const rank = (s: FindingSeverity) => (s === 'error' ? 0 : 1);
  return [...findings].sort((a, b) => rank(a.severity) - rank(b.severity) || b.rows - a.rows || a.check.localeCompare(b.check));
}

export const isHealthy = (t: Totals) => t.withErrors === 0;
