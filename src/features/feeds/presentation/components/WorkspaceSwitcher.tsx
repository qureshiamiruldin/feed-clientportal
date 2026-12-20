import { useState } from 'react';
import { Check, ChevronsUpDown, Plus } from 'lucide-react';
import { toast } from 'sonner';
import { APP_NAME } from '@/core/config/app';
import { errorMessage } from '@/core/errors/AppError';
import { Button } from '@/core/ui/button';
import { Dialog } from '@/core/ui/dialog';
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuLabel, DropdownMenuSeparator, DropdownMenuTrigger } from '@/core/ui/dropdown-menu';
import { Input } from '@/core/ui/input';
import { Label } from '@/core/ui/label';
import { useCreateWorkspace, useSelection, useSwitchWorkspace } from '../hooks/useWorkspaces';

const ROLE_LABEL: Record<string, string> = { platform_owner: 'Owner', agency_admin: 'Agency admin', client_admin: 'Admin', analyst: 'Analyst', viewer: 'Viewer' };

/** Sidebar header: product name, current workspace, and a menu to switch or create workspaces. */
export function WorkspaceSwitcher({ collapsed = false }: { collapsed?: boolean }) {
  const { workspaces, workspace } = useSelection();
  const switchTo = useSwitchWorkspace();
  const create = useCreateWorkspace();
  const [open, setOpen] = useState(false);
  const [name, setName] = useState('');

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await create.mutateAsync(name.trim());
      setOpen(false);
      setName('');
    } catch (err) {
      toast.error(errorMessage(err));
    }
  };

  return (
    <>
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <button
            aria-label={`Workspace: ${workspace?.name ?? 'none'}. Switch workspace`}
            className="flex min-w-0 flex-1 items-center gap-2 rounded-md px-1 py-1 text-left hover:bg-surface-muted"
          >
            {!collapsed && (
              <span className="min-w-0 flex-1 leading-tight">
                <span className="block font-semibold">{APP_NAME}</span>
                <span className="block truncate text-xs text-muted">{workspace?.name ?? (workspaces.isPending ? 'Loading…' : 'No workspace')}</span>
              </span>
            )}
            {!collapsed && <ChevronsUpDown className="h-4 w-4 shrink-0 text-muted" />}
          </button>
        </DropdownMenuTrigger>
        <DropdownMenuContent align="start" className="w-64">
          <DropdownMenuLabel>Workspaces</DropdownMenuLabel>
          {workspaces.data?.map((w) => (
            <DropdownMenuItem key={w.id} onSelect={() => switchTo(w.id)} role="menuitemradio" aria-checked={w.id === workspace?.id}>
              <Check className={w.id === workspace?.id ? 'opacity-100' : 'opacity-0'} />
              <span className="min-w-0 flex-1 truncate">{w.name}</span>
              <span className="text-[10px] uppercase tracking-wide text-muted">{ROLE_LABEL[w.role] ?? w.role}</span>
            </DropdownMenuItem>
          ))}
          <DropdownMenuSeparator />
          <DropdownMenuItem onSelect={() => setOpen(true)}><Plus /> New workspace</DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>
      <Dialog open={open} onOpenChange={setOpen} title="New workspace" description="A workspace holds one company's feeds. You can switch between workspaces at any time.">
        <form onSubmit={submit} className="space-y-4">
          <div className="space-y-1.5">
            <Label htmlFor="ws-name">Company or client name</Label>
            <Input id="ws-name" value={name} onChange={(e) => setName(e.target.value)} maxLength={100} required autoFocus />
          </div>
          <div className="flex justify-end gap-2">
            <Button type="button" variant="outline" onClick={() => setOpen(false)}>Cancel</Button>
            <Button type="submit" disabled={!name.trim() || create.isPending}>Create workspace</Button>
          </div>
        </form>
      </Dialog>
    </>
  );
}
