import { Link } from 'react-router-dom';
import { Check, ChevronDown, Plus, Rss } from 'lucide-react';
import { useSelectionStore } from '@/core/state/selectionStore';
import { Button } from '@/core/ui/button';
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuSeparator, DropdownMenuTrigger } from '@/core/ui/dropdown-menu';
import { formatDateTime, formatPercent } from '@/core/utils/format';
import { isRunActive } from '../../domain/entities/Feed';
import { useRunWatcher, useSelection } from '../hooks/useWorkspaces';
import { RunStatusBadge } from './RunStatusBadge';

/** Top bar: current feed, switch feed, and the latest run's status. */
export function FeedPicker() {
  const { feeds, feed } = useSelection();
  const setFeed = useSelectionStore((s) => s.setFeed);
  useRunWatcher(feed);
  const run = feed?.lastRun ?? null;

  return (
    <>
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <Button variant="outline" size="sm" aria-label={`Feed: ${feed?.name ?? 'none'}. Change feed`} className="hidden max-w-[260px] sm:inline-flex">
            <Rss className="text-accent" /> <span className="truncate">{feed?.name ?? 'No feed'}</span> <ChevronDown className="text-muted" />
          </Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end" className="w-64">
          {feeds.data?.map((f) => (
            <DropdownMenuItem key={f.id} role="menuitemradio" aria-checked={f.id === feed?.id} onSelect={() => setFeed(f.id)}>
              <Check className={f.id === feed?.id ? 'opacity-100' : 'opacity-0'} /> <span className="truncate">{f.name}</span>
            </DropdownMenuItem>
          ))}
          {feeds.data?.length ? <DropdownMenuSeparator /> : null}
          <DropdownMenuItem asChild><Link to="/feeds"><Plus /> Manage feeds</Link></DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>
      {run && (
        <span className="hidden items-center gap-2 text-xs text-muted lg:inline-flex">
          {isRunActive(run) || run.status === 'failed' ? <RunStatusBadge run={run} /> : null}
          {run.finishedAt && run.status === 'done'
            ? <>Last run {formatDateTime(run.finishedAt)}{run.counts ? ` · ${formatPercent(run.counts.cleanShare)} clean` : ''}</>
            : null}
        </span>
      )}
    </>
  );
}
