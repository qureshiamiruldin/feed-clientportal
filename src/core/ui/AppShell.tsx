import { Outlet, useMatches, useNavigate } from 'react-router-dom';
import { useAuth } from '@/features/auth/presentation/hooks/useAuth';
import { useUiStore } from '@/core/theme/uiStore';
import { Sheet } from './sheet';
import { Sidebar, SidebarNav } from './Sidebar';
import { TopBar } from './TopBar';

export interface RouteHandle { crumbs: string[] }

export interface AppShellProps {
  /** Sidebar header (workspace switcher). */
  workspaceSlot?: (collapsed: boolean) => React.ReactNode;
  /** Top bar (feed picker and run status). */
  feedSlot?: React.ReactNode;
}

export function AppShell({ workspaceSlot, feedSlot }: AppShellProps) {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const { mobileNavOpen, setMobileNav } = useUiStore();
  const matches = useMatches();
  const handle = [...matches].reverse().find((m) => (m.handle as RouteHandle | undefined)?.crumbs)?.handle as RouteHandle | undefined;

  const onLogout = async () => {
    await logout();
    navigate('/login', { replace: true });
  };

  return (
    <div className="flex min-h-screen">
      <a href="#main" className="sr-only focus:not-sr-only focus:fixed focus:left-2 focus:top-2 focus:z-50 focus:rounded-md focus:bg-surface focus:p-2">Skip to content</a>
      <Sidebar workspaceSlot={workspaceSlot} />
      <Sheet open={mobileNavOpen} onOpenChange={setMobileNav} side="left" title="Navigation" className="md:hidden">
        <SidebarNav workspaceSlot={workspaceSlot} onNavigate={() => setMobileNav(false)} />
      </Sheet>
      <div className="flex min-w-0 flex-1 flex-col">
        <TopBar crumbs={handle?.crumbs ?? []} user={user} feedSlot={feedSlot} onLogout={onLogout} />
        <main id="main" className="mx-auto w-full max-w-[1280px] flex-1 p-4 sm:p-6">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
