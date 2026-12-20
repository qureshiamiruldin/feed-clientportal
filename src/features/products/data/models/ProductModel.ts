import { z } from 'zod';
import type { Product } from '../../domain/entities/Product';

const FieldsModel = z.object({
  id: z.string(), title: z.string(), price: z.string(), sale_price: z.string(), availability: z.string(),
  brand: z.string(), gender: z.string(), age_group: z.string(), color: z.string(), material: z.string(),
  product_type: z.string(), google_product_category: z.string(), item_group_id: z.string(), link: z.string(), image_link: z.string(),
});

export const ProductModel = z.object({ id: z.string(), before: FieldsModel, after: FieldsModel });
export const ProductListModel = z.array(ProductModel);
export type ProductModel = z.infer<typeof ProductModel>;

export const toProduct = (m: ProductModel): Product => ({ id: m.id, before: { ...m.before }, after: { ...m.after } });
