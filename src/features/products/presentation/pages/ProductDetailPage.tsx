import { ArrowLeft } from 'lucide-react';
import { Link, useParams } from 'react-router-dom';
import { errorMessage } from '@/core/errors/AppError';
import { Button } from '@/core/ui/button';
import { Card } from '@/core/ui/card';
import { ErrorState } from '@/core/ui/ErrorState';
import { NoFeedState } from '@/core/ui/QueryErrorState';
import { Skeleton } from '@/core/ui/skeleton';
import { ProductDetail } from '../components/ProductDetail';
import { useProduct } from '../hooks/useProducts';

export default function ProductDetailPage() {
  const { id = '' } = useParams();
  const { data, isPending, isError, error, refetch, noFeed } = useProduct(id);
  return (
    <div className="space-y-4">
      <Button variant="ghost" size="sm" asChild><Link to="/products"><ArrowLeft /> All products</Link></Button>
      <Card className="overflow-hidden">
        {noFeed ? (
          <NoFeedState />
        ) : isPending ? (
          <div className="space-y-3 p-4"><Skeleton className="aspect-square w-full max-w-xs" /><Skeleton className="h-6 w-2/3" />{Array.from({ length: 6 }, (_, i) => <Skeleton key={i} className="h-8" />)}</div>
        ) : isError ? (
          <ErrorState message={errorMessage(error)} onRetry={() => refetch()} />
        ) : (
          <ProductDetail product={data} />
        )}
      </Card>
    </div>
  );
}
