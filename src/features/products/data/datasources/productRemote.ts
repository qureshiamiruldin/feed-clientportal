import { request } from '@/core/api/httpClient';
const base = (feedId: string) => `/feeds/${encodeURIComponent(feedId)}/products`;
export const productRemote = {
  getProducts: (feedId: string) => request(base(feedId)),
  getProduct: (feedId: string, id: string) => request(`${base(feedId)}/${encodeURIComponent(id)}`),
};
export type ProductDataSource = typeof productRemote;
