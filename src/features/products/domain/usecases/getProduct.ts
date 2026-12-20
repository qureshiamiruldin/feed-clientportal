import type { ProductRepository } from '../repositories/ProductRepository';
export const getProduct = (repo: ProductRepository, feedId: string, id: string) => repo.getProduct(feedId, id);
