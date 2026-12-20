import { Sheet } from '@/core/ui/sheet';
import type { Product } from '../../domain/entities/Product';
import { ProductDetail } from './ProductDetail';

export function ProductSheet({ product, onClose }: { product: Product | null; onClose: () => void }) {
  return (
    <Sheet open={!!product} onOpenChange={(o) => !o && onClose()} title="Product" description={product ? 'Original vs in-feed values' : undefined}>
      {product && <ProductDetail product={product} />}
    </Sheet>
  );
}
