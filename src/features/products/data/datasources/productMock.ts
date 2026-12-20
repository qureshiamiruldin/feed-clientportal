import { mockDelay } from '@/core/api/mockDelay';
import { AppError } from '@/core/errors/AppError';
import type { ProductDataSource } from './productRemote';

export const productMock: ProductDataSource = {
  async getProducts() {
    await mockDelay();
    const { default: products } = await import('@/mocks/data/products.json');
    return structuredClone(products);
  },
  async getProduct(_feedId: string, id: string) {
    await mockDelay();
    const { default: products } = await import('@/mocks/data/products.json');
    // Accept the feed id or the original (pre-rules) id, e.g. "h" → "sersolrd0002h".
    const p = products.find((x) => x.id === id) ?? products.find((x) => x.before.id === id);
    if (!p) throw new AppError('notFound', `Product "${id}" was not found.`, 404);
    return structuredClone(p);
  },
};
