import { NavLink } from 'react-router-dom';
import type { ReactNode } from 'react';
import { ChevronsLeft, ChevronsRight, Database, FileOutput, HeartPulse, LayoutDashboard, Layers, Columns3, ListChecks, Package, Settings } from 'lucide-react';
import { APP_NAME } from '@/core/config/app';
import { useUiStore } from '@/core/theme/uiStore';
import { cn } from '@/core/utils/cn';
import { Tooltip } from './tooltip';

const NAV = [
  { to: '/', label: 'Overview', Icon: LayoutDashboard, end: true },
  { to: '/health', label: 'Feed health', Icon: HeartPulse, end: false },
  { to: '/products', label: 'Products', Icon: Package, end: false },
  { to: '/mapping', label: 'Column mapping', Icon: Columns3, end: false },
  { to: '/rules', label: 'Rules', Icon: ListChecks, end: false },
  { to: '/output', label: 'Output', Icon: FileOutput, end: false },
  { to: '/feeds', label: 'Feeds', Icon: Database, end: false },
];

type Slot = (collapsed: boolean) => ReactNode;

export function SidebarNav({ collapsed = false, onNavigate, workspaceSlot }: { collapsed?: boolean; onNavigate?: () => void; workspaceSlot?: Slot }) {
  const item = (content: React.ReactNode, label: string) => (collapsed ? <Tooltip content={label}>{content}</Tooltip> : content);
  return (
    <div className="flex h-full flex-col">
      <div className={cn('flex h-14 items-center gap-2 px-4', collapsed && 'justify-center px-0')}>
        <span className="grid h-8 w-8 shrink-0 place-items-center rounded-md bg-primary text-primary-fg"><Layers className="h-4 w-4" /></span>
        {workspaceSlot ? workspaceSlot(collapsed) : !collapsed && <div className="font-semibold">{APP_NAME}</div>}
      </div>
      <nav aria-label="Main" className="flex-1 space-y-1 px-2 py-3">
        {NAV.map(({ to, label, Icon, end }) =>
          item(
            <NavLink
              key={to}
              to={to}
              end={end}
              onClick={onNavigate}
              aria-label={collapsed ? label : undefined}
              className={({ isActive }) =>
                cn(
                  'flex h-9 items-center gap-3 rounded-md px-3 text-sm font-medium text-muted transition-colors hover:bg-surface-muted hover:text-text',
                  isActive && 'bg-primary-soft text-primary hover:bg-primary-soft hover:text-primary',
                  collapsed && 'justify-center px-0',
                )
              }
            >
              <Icon className="h-4 w-4 shrink-0" />
              {!collapsed && label}
            </NavLink>,
            label,
          ),
        )}
        <div
          aria-disabled="true"
          title="Settings: coming soon"
          className={cn('flex h-9 cursor-not-allowed items-center gap-3 rounded-md px-3 text-sm font-medium text-muted/70', collapsed && 'justify-center px-0')}
        >
          <Settings className="h-4 w-4 shrink-0" />
          {!collapsed && (<>Settings <span className="ml-auto rounded-full bg-surface-muted px-1.5 py-0.5 text-[10px] font-semibold uppercase tracking-wide text-muted">Soon</span></>)}
        </div>
      </nav>
    </div>
  );
}

export function Sidebar({ workspaceSlot }: { workspaceSlot?: Slot }) {
  const { sidebarCollapsed, toggleSidebar } = useUiStore();
  return (
    <aside className={cn('sticky top-0 hidden h-screen shrink-0 flex-col border-r border-border bg-surface transition-[width] md:flex', sidebarCollapsed ? 'w-16' : 'w-60')}>
      <SidebarNav collapsed={sidebarCollapsed} workspaceSlot={workspaceSlot} />
      <button
        onClick={toggleSidebar}
        aria-label={sidebarCollapsed ? 'Expand sidebar' : 'Collapse sidebar'}
        className="m-2 flex h-9 items-center justify-center gap-2 rounded-md text-xs text-muted hover:bg-surface-muted hover:text-text"
      >
        {sidebarCollapsed ? <ChevronsRight className="h-4 w-4" /> : (<><ChevronsLeft className="h-4 w-4" /> Collapse</>)}
      </button>
    </aside>
  );
}
