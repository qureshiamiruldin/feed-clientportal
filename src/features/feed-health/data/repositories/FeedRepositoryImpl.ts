import type { FeedRepository } from '../../domain/repositories/FeedRepository';
import { AuditModel, toFeedHealth } from '../models/AuditModel';
import type { FeedDataSource } from '../datasources/feedRemote';

export class FeedRepositoryImpl implements FeedRepository {
  constructor(private readonly ds: FeedDataSource) {}
  getAudit = async (feedId: string) => toFeedHealth(AuditModel.parse(await this.ds.getAudit(feedId)));
}
