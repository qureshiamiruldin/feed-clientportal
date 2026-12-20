import audit from '@/mocks/data/audit.json';
import { AuditModel, toFeedHealth } from './AuditModel';
import { FeedRepositoryImpl } from '../repositories/FeedRepositoryImpl';
import { feedMock } from '../datasources/feedMock';

describe('AuditModel', () => {
  it('parses audit.json', () => {
    const h = toFeedHealth(AuditModel.parse(audit));
    expect(h.after.totals).toEqual({ products: 1794, withErrors: 0, warningsOnly: 181, clean: 1613, cleanShare: 89.9 });
    expect(h.before.totals.withErrors).toBe(1794);
    expect(h.rulesApplied).toHaveLength(15);
  });

  it('repository returns a FeedHealth entity from the mock', async () => {
    const h = await new FeedRepositoryImpl(feedMock).getAudit('feed_lenora_gs_uk');
    expect(h.feedId).toBe('feed_lenora_gs_uk');
    expect(h.before.findings).toHaveLength(11);
  });
});
