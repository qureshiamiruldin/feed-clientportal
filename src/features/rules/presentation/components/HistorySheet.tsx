import { RotateCcw } from 'lucide-react';
import { toast } from 'sonner';
import { errorMessage } from '@/core/errors/AppError';
import { Badge } from '@/core/ui/badge';
import { Button } from '@/core/ui/button';
import { ErrorState } from '@/core/ui/ErrorState';
import { Sheet } from '@/core/ui/sheet';
import { Skeleton } from '@/core/ui/skeleton';
import { formatDateTime } from '@/core/utils/format';
import { useRestoreVersion, useVersions } from '../hooks/useRules';

/** Published versions, newest first. Restore copies a version into the draft; it goes live when published. */
export function HistorySheet({ feedId, open, onOpenChange, canEdit, liveVersion, onRestored }: {
  feedId: string; open: boolean; onOpenChange: (o: boolean) => void; canEdit: boolean; liveVersion: number | null; onRestored: () => void;
}) {
  const versions = useVersions(feedId, open);
  const restore = useRestoreVersion(feedId);
  const doRestore = (v: number) =>
    restore.mutate(v, {
      onSuccess: () => { toast.success(`Version ${v} copied into your draft. Publish to make it live.`); onRestored(); onOpenChange(false); },
      onError: (e) => toast.error(errorMessage(e)),
    });

  return (
    <Sheet open={open} onOpenChange={onOpenChange} title="Rule history" description="Every published version. Restoring puts it in your draft so you can check the preview before publishing.">
      {versions.isPending ? (
        <div className="space-y-2">{Array.from({ length: 3 }, (_, i) => <Skeleton key={i} className="h-16" />)}</div>
      ) : versions.isError ? (
        <ErrorState message={errorMessage(versions.error)} onRetry={() => versions.refetch()} />
      ) : versions.data.length === 0 ? (
        <p className="text-sm text-muted">Nothing published yet.</p>
      ) : (
        <ol className="space-y-2">
          {versions.data.map((v) => (
            <li key={v.version} className="flex items-start justify-between gap-3 rounded-md border border-border p-3">
              <div className="min-w-0">
                <div className="flex items-center gap-2 text-sm font-semibold">Version {v.version} {v.version === liveVersion && <Badge variant="success">Live</Badge>}</div>
                <p className="text-xs text-muted">{formatDateTime(v.publishedAt)}{v.publishedBy ? ` · ${v.publishedBy}` : ''} · {v.ruleCount} rules</p>
                {v.note && <p className="mt-1 text-sm">{v.note}</p>}
              </div>
              {canEdit && <Button size="sm" variant="outline" disabled={restore.isPending} onClick={() => doRestore(v.version)}><RotateCcw /> Restore</Button>}
            </li>
          ))}
        </ol>
      )}
    </Sheet>
  );
}
