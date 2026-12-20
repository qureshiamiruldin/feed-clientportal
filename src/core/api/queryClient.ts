import { QueryClient } from '@tanstack/react-query';
import { AppError } from '@/core/errors/AppError';

export const createQueryClient = () =>
  new QueryClient({
    defaultOptions: {
      queries: {
        staleTime: 60_000,
        refetchOnWindowFocus: false,
        retry: (count, e) => !(e instanceof AppError && ['unauthorized', 'notFound', 'validation'].includes(e.kind)) && count < 2,
      },
    },
  });
