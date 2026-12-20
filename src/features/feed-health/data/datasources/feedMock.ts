import { mockDelay } from '@/core/api/mockDelay';
import type { FeedDataSource } from './feedRemote';

export const feedMock: FeedDataSource = {
  async getAudit() {
    await mockDelay();
    const { default: audit } = await import('@/mocks/data/audit.json');
    return structuredClone(audit);
  },
};
