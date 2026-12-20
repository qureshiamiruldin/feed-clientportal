import type { ProductRepository } from '../../domain/repositories/ProductRepository';
import { ProductListModel, ProductModel, toProduct } from '../models/ProductModel';
import type { ProductDataSource } from '../datasources/productRemote';

export class ProductRepositoryImpl implements ProductRepository {
  constructor(private readonly ds: ProductDataSource) {}
  getProducts = async (feedId: string) => ProductListModel.parse(await this.ds.getProducts(feedId)).map(toProduct);
  getProduct = async (feedId: string, id: string) => toProduct(ProductModel.parse(await this.ds.getProduct(feedId, id)));
}
