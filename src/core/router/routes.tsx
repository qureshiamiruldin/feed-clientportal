import { createBrowserRouter, Navigate, Outlet, type RouteObject } from 'react-router-dom';
import { AuthProvider } from '@/features/auth/presentation/components/AuthProvider';
import LoginPage from '@/features/auth/presentation/pages/LoginPage';
import SignupPage from '@/features/auth/presentation/pages/SignupPage';
import OverviewPage from '@/features/overview/presentation/pages/OverviewPage';
import FeedHealthPage from '@/features/feed-health/presentation/pages/FeedHealthPage';
import ProductsPage from '@/features/products/presentation/pages/ProductsPage';
import ProductDetailPage from '@/features/products/presentation/pages/ProductDetailPage';
import FeedsPage from '@/features/feeds/presentation/pages/FeedsPage';
import OutputPage from '@/features/feeds/presentation/pages/OutputPage';
import MappingPage from '@/features/feeds/presentation/pages/MappingPage';
import { FeedPicker } from '@/features/feeds/presentation/components/FeedPicker';
import { WorkspaceSwitcher } from '@/features/feeds/presentation/components/WorkspaceSwitcher';
import RulesPage from '@/features/rules/presentation/pages/RulesPage';
import { AppShell, type RouteHandle } from '@/core/ui/AppShell';
import { PublicOnly } from './PublicOnly';
import { RequireAuth } from './RequireAuth';

const h = (...crumbs: string[]): RouteHandle => ({ crumbs });

export const routes: RouteObject[] = [
  {
    element: <AuthProvider><Outlet /></AuthProvider>,
    children: [
      { path: '/login', element: <PublicOnly><LoginPage /></PublicOnly> },
      { path: '/signup', element: <PublicOnly><SignupPage /></PublicOnly> },
      {
        element: <RequireAuth><AppShell workspaceSlot={(collapsed) => <WorkspaceSwitcher collapsed={collapsed} />} feedSlot={<FeedPicker />} /></RequireAuth>,
        children: [
          { index: true, element: <OverviewPage />, handle: h('Overview') },
          { path: '/health', element: <FeedHealthPage />, handle: h('Feed health') },
          { path: '/products', element: <ProductsPage />, handle: h('Products') },
          { path: '/products/:id', element: <ProductDetailPage />, handle: h('Products', 'Product') },
          { path: '/rules', element: <RulesPage />, handle: h('Rules') },
          { path: '/output', element: <OutputPage />, handle: h('Output') },
          { path: '/mapping', element: <MappingPage />, handle: h('Column mapping') },
          { path: '/feeds', element: <FeedsPage />, handle: h('Feeds') },
        ],
      },
      { path: '*', element: <Navigate to="/" replace /> },
    ],
  },
];

export const createRouter = () => createBrowserRouter(routes);
