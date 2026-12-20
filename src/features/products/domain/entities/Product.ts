export const PRODUCT_FIELDS = [
  'id', 'title', 'price', 'sale_price', 'availability', 'brand', 'gender', 'age_group', 'color', 'material',
  'product_type', 'google_product_category', 'item_group_id', 'link', 'image_link',
] as const;

export type ProductField = (typeof PRODUCT_FIELDS)[number];
export type ProductFields = Record<ProductField, string>;

export interface Product {
  /** Id in the final feed */
  id: string;
  before: ProductFields;
  after: ProductFields;
}
