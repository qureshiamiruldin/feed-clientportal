import { request } from '@/core/api/httpClient';
export const feedRemote = {
  getAudit: (feedId: string) => request(`/feeds/${encodeURIComponent(feedId)}/audit`),
};
export type FeedDataSource = typeof feedRemote;
