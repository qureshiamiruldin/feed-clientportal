import products from '@/mocks/data/products.json';
import { ProductListModel } from './ProductModel';
import { ProductRepositoryImpl } from '../repositories/ProductRepositoryImpl';
import { productMock } from '../datasources/productMock';

describe('ProductModel', () => {
  it('parses products.json (60 items)', () => {
    expect(ProductListModel.parse(products)).toHaveLength(60);
  });

  it('repository finds a product by feed id or original id', async () => {
    const repo = new ProductRepositoryImpl(productMock);
    expect((await repo.getProduct('f', 'h')).id).toBe('sersolrd0002h');
    expect((await repo.getProducts('f'))[0]!.after.title).toBeTruthy();
    await expect(repo.getProduct('f', 'nope')).rejects.toMatchObject({ kind: 'notFound' });
  });
});
