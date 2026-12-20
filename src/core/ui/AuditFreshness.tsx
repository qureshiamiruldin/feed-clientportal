import { AlertTriangle, Loader2 } from 'lucide-react';
import { formatDateTime, formatNumber } from '@/core/utils/format';

export interface AuditSourceInfo { filename: string | null; rows: number; uploadedAt: string }
export interface NewerRunInfo { status: string; error: string | null }

/** Which file the audit is about, and a notice when a newer run is still going or failed. */
export function AuditFreshness({ generatedAt, source, newerRun }: { generatedAt: string; source: AuditSourceInfo | null; newerRun: NewerRunInfo | null }) {
  return (
    <div className="space-y-2">
      <p className="text-xs text-muted">
        {source ? <>Audit of {source.filename ?? 'the uploaded file'} ({formatNumber(source.rows)} products, uploaded {formatDateTime(source.uploadedAt)}) · </> : null}
        generated {formatDateTime(generatedAt)}
      </p>
      {newerRun && (newerRun.status === 'queued' || newerRun.status === 'running') && (
        <p role="status" className="flex items-center gap-2 rounded-md bg-primary-soft px-3 py-2 text-sm text-primary">
          <Loader2 className="h-4 w-4 animate-spin" /> A newer run is in progress. These results update when it finishes.
        </p>
      )}
      {newerRun?.status === 'failed' && (
        <p role="alert" className="flex items-start gap-2 rounded-md bg-danger/10 px-3 py-2 text-sm text-[rgb(var(--danger-fg))]">
          <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" /> The latest run failed{newerRun.error ? `: ${newerRun.error}` : ''}. Showing the last successful results.
        </p>
      )}
    </div>
  );
}
