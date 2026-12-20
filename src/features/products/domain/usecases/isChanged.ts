import { PRODUCT_FIELDS, type Product, type ProductField } from '../entities/Product';

export const changedFields = (p: Product): ProductField[] => PRODUCT_FIELDS.filter((f) => p.before[f] !== p.after[f]);
export const isChanged = (p: Product): boolean => changedFields(p).length > 0;
