import { PRODUCT_FIELDS, type Product, type ProductFields } from '../entities/Product';
import { changedFields, isChanged } from './isChanged';

const blank = Object.fromEntries(PRODUCT_FIELDS.map((f) => [f, ''])) as ProductFields;
// Product "h" from the fixture, reduced to the fields the rules touched.
const h: Product = {
  id: 'sersolrd0002h',
  before: { ...blank, id: 'h', title: 'Stud Earring', availability: 'in stock' },
  after: { ...blank, id: 'sersolrd0002h', title: 'Stud Earring', availability: 'in stock', gender: 'female', age_group: 'adult', google_product_category: '194', item_group_id: 'sersolrd0002h' },
};

describe('isChanged', () => {
  it('detects product h with id, gender, item group and category filled', () => {
    expect(isChanged(h)).toBe(true);
    expect(changedFields(h)).toEqual(['id', 'gender', 'age_group', 'google_product_category', 'item_group_id']);
  });

  it('returns false when before and after match', () => {
    expect(isChanged({ ...h, after: { ...h.before } })).toBe(false);
  });
});
