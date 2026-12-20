import { render } from '@testing-library/react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { createMemoryRouter, RouterProvider } from 'react-router-dom';
import { createContainer, type Dependencies } from '@/core/di/container';
import { DependenciesProvider } from '@/core/di/DependenciesProvider';
import { routes } from '@/core/router/routes';
import { useSelectionStore } from '@/core/state/selectionStore';
import { TooltipProvider } from '@/core/ui/tooltip';
import { useAuthStore } from '@/features/auth/presentation/store/authStore';
import type { User } from '@/features/auth/domain/entities/User';

export const TEST_USER: User = { id: 'u1', name: 'Test User', email: 'test@example.com', company: 'Acme' };

/** Fake auth repo; feed/product repos use the mock data sources (no delay in tests). */
export function fakeDeps(opts: { user?: User | null; overrides?: Partial<Dependencies> } = {}): Dependencies {
  let current = opts.user ?? null;
  const base = createContainer(true);
  return {
    ...base,
    authRepository: {
      me: async () => current,
      login: async ({ email, password }) => {
        if (email !== 'demo@rulecraft.app' || password !== 'Demo1234!') throw new Error('Incorrect email or password.');
        current = { ...TEST_USER, email };
        return current;
      },
      signup: async (i) => (current = { id: 'new', name: i.name, email: i.email, company: i.company }),
      logout: async () => { current = null; },
    },
    ...opts.overrides,
  };
}

export function renderApp(path: string, deps: Dependencies = fakeDeps({ user: TEST_USER })) {
  useAuthStore.setState({ user: null, status: 'loading' });
  useSelectionStore.setState({ workspaceId: null, feedId: null, ready: false });
  const router = createMemoryRouter(routes, { initialEntries: [path] });
  const qc = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  const utils = render(
    <DependenciesProvider value={deps}>
      <QueryClientProvider client={qc}>
        <TooltipProvider><RouterProvider router={router} /></TooltipProvider>
      </QueryClientProvider>
    </DependenciesProvider>,
  );
  return { ...utils, router };
}
