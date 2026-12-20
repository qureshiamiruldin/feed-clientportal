import { Badge } from '@/core/ui/badge';
import type { Run } from '../../domain/entities/Feed';

export function RunStatusBadge({ run }: { run: Run | null }) {
  if (!run) return <Badge variant="outline">Not run yet</Badge>;
  switch (run.status) {
    case 'queued': return <Badge variant="default">Queued</Badge>;
    case 'running': return <Badge variant="primary"><span className="h-1.5 w-1.5 animate-pulse rounded-full bg-primary" aria-hidden /> Running</Badge>;
    case 'done': return <Badge variant="success">Done</Badge>;
    case 'failed': return <Badge variant="danger" title={run.error ?? undefined}>Failed</Badge>;
  }
}
