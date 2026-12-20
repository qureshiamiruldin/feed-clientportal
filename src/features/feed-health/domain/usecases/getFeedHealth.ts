import { sortFindings, type FeedHealth } from '../entities/FeedHealth';
import type { FeedRepository } from '../repositories/FeedRepository';

export async function getFeedHealth(repo: FeedRepository, feedId: string): Promise<FeedHealth> {
  const audit = await repo.getAudit(feedId);
  return {
    ...audit,
    before: { ...audit.before, findings: sortFindings(audit.before.findings) },
    after: { ...audit.after, findings: sortFindings(audit.after.findings) },
  };
}
