import { useQuery } from '@tanstack/react-query';
import { useDeps } from '@/core/di/useDeps';
import { useFeedScope } from '@/core/state/selectionStore';
import { getFeedHealth } from '../../domain/usecases/getFeedHealth';

export function useFeedHealth() {
  const { feedId, noFeed } = useFeedScope();
  const { feedRepository } = useDeps();
  const query = useQuery({ queryKey: ['feed-health', feedId], queryFn: () => getFeedHealth(feedRepository, feedId!), enabled: !!feedId });
  return { ...query, noFeed };
}
