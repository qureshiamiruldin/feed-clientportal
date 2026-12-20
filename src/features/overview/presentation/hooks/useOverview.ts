import { useQuery } from '@tanstack/react-query';
import { useDeps } from '@/core/di/useDeps';
import { useFeedScope } from '@/core/state/selectionStore';
import { getOverview } from '../../domain/usecases/getOverview';

export function useOverview() {
  const { feedId, noFeed } = useFeedScope();
  const { feedRepository } = useDeps();
  const query = useQuery({ queryKey: ['overview', feedId], queryFn: () => getOverview(feedRepository, feedId!), enabled: !!feedId });
  return { ...query, noFeed };
}
