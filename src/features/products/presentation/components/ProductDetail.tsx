import { Badge } from '@/core/ui/badge';
import type { Product } from '../../domain/entities/Product';
import { changedFields } from '../../domain/usecases/isChanged';
import { FieldCompareTable } from './FieldCompareTable';
import { ProductImage } from './ProductImage';

export function ProductDetail({ product }: { product: Product }) {
  const changed = changedFields(product);
  return (
    <div>
      <div className="space-y-3 p-4">
        <ProductImage src={product.after.image_link} alt={product.after.title} className="aspect-square w-full max-w-xs" />
        <h3 className="text-base font-semibold leading-snug">{product.after.title || product.after.id}</h3>
        <div className="flex flex-wrap items-center gap-2 text-sm">
          <code className="font-mono text-xs text-muted">{product.id}</code>
          {changed.length ? <Badge variant="primary">{changed.length} field{changed.length > 1 ? 's' : ''} changed</Badge> : <Badge variant="outline">Unchanged</Badge>}
        </div>
      </div>
      <FieldCompareTable product={product} />
    </div>
  );
}
