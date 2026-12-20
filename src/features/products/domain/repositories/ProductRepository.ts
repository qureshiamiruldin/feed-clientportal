import type { Product } from '../entities/Product';
export interface ProductRepository {
  getProducts(feedId: string): Promise<Product[]>;
  getProduct(feedId: string, id: string): Promise<Product>;
}
