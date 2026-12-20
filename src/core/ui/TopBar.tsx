import type { ReactNode } from 'react';
import { LogOut, Menu } from 'lucide-react';
import { useUiStore } from '@/core/theme/uiStore';
import { Avatar } from './avatar';
import { Button } from './button';
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuLabel, DropdownMenuSeparator, DropdownMenuTrigger } from './dropdown-menu';
import { ThemeToggle } from './ThemeToggle';

interface TopBarProps {
  crumbs: string[];
  user: { name: string; email: string } | null;
  feedSlot?: ReactNode;
  onLogout: () => void;
}

export function TopBar({ crumbs, user, feedSlot, onLogout }: TopBarProps) {
  const setMobileNav = useUiStore((s) => s.setMobileNav);
  return (
    <header className="sticky top-0 z-30 flex h-14 items-center gap-2 border-b border-border bg-surface/90 px-4 backdrop-blur md:px-6">
      <Button variant="ghost" size="icon" className="md:hidden" aria-label="Open navigation" onClick={() => setMobileNav(true)}>
        <Menu />
      </Button>
      <nav aria-label="Breadcrumb" className="min-w-0 flex-1">
        <ol className="flex items-center gap-1.5 truncate text-sm">
          {crumbs.map((c, i) => (
            <li key={i} className="flex min-w-0 items-center gap-1.5">
              {i > 0 && <span className="text-muted" aria-hidden>/</span>}
              <span className={i === crumbs.length - 1 ? 'truncate font-semibold' : 'text-muted'} aria-current={i === crumbs.length - 1 ? 'page' : undefined}>{c}</span>
            </li>
          ))}
        </ol>
      </nav>
      {feedSlot}
      <ThemeToggle />
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <button aria-label="Account menu" className="rounded-full"><Avatar name={user?.name ?? ''} /></button>
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end">
          <DropdownMenuLabel>
            <div className="font-medium">{user?.name}</div>
            <div className="text-xs font-normal text-muted">{user?.email}</div>
          </DropdownMenuLabel>
          <DropdownMenuSeparator />
          <DropdownMenuItem onSelect={onLogout}><LogOut /> Log out</DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>
    </header>
  );
}
