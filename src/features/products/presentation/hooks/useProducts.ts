import { useQuery } from '@tanstack/react-query';
import { useDeps } from '@/core/di/useDeps';
import { useFeedScope } from '@/core/state/selectionStore';
import { getProduct } from '../../domain/usecases/getProduct';
import { getProducts } from '../../domain/usecases/getProducts';

export function useProducts() {
  const { feedId, noFeed } = useFeedScope();
  const { productRepository } = useDeps();
  const query = useQuery({ queryKey: ['products', feedId], queryFn: () => getProducts(productRepository, feedId!), enabled: !!feedId });
  return { ...query, noFeed };
}

export function useProduct(id: string) {
  const { feedId, noFeed } = useFeedScope();
  const { productRepository } = useDeps();
  const query = useQuery({ queryKey: ['products', feedId, id], queryFn: () => getProduct(productRepository, feedId!, id), enabled: !!feedId });
  return { ...query, noFeed };
}
