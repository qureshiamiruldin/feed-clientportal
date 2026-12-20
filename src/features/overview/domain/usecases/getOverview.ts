import { isHealthy, type FeedHealth, type Finding, type RuleApplied, type Totals } from '@/features/feed-health/domain/entities/FeedHealth';
import type { FeedRepository } from '@/features/feed-health/domain/repositories/FeedRepository';
import { getFeedHealth } from '@/features/feed-health/domain/usecases/getFeedHealth';

export interface Overview {
  generatedAt: string;
  source: FeedHealth['source'];
  newerRun: FeedHealth['newerRun'];
  before: Totals;
  after: Totals;
  healthy: boolean;
  topFixes: RuleApplied[];
  remainingIssues: Finding[];
}

/** Top `n` rules by rows changed (ties keep rule order). */
export const topFixes = (rules: RuleApplied[], n = 5) =>
  [...rules].sort((a, b) => b.rowsChanged - a.rowsChanged || a.order - b.order).slice(0, n);

export async function getOverview(repo: FeedRepository, feedId: string): Promise<Overview> {
  const h = await getFeedHealth(repo, feedId);
  return {
    generatedAt: h.generatedAt,
    source: h.source,
    newerRun: h.newerRun,
    before: h.before.totals,
    after: h.after.totals,
    healthy: isHealthy(h.after.totals),
    topFixes: topFixes(h.rulesApplied),
    remainingIssues: h.after.findings,
  };
}
