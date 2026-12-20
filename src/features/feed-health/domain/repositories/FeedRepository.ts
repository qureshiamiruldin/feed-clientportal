import type { FeedHealth } from '../entities/FeedHealth';
export interface FeedRepository {
  getAudit(feedId: string): Promise<FeedHealth>;
}
