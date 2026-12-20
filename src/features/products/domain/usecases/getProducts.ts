import type { ProductRepository } from '../repositories/ProductRepository';
export const getProducts = (repo: ProductRepository, feedId: string) => repo.getProducts(feedId);
