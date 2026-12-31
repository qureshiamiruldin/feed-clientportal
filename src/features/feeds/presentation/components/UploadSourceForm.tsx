import { Link } from 'react-router-dom';
import { useRef, useState } from 'react';
import { AlertTriangle, FileUp } from 'lucide-react';
import { errorMessage } from '@/core/errors/AppError';
import { Button } from '@/core/ui/button';
import { formatNumber } from '@/core/utils/format';
import type { UploadResult } from '../../domain/entities/Feed';
import { useUploadSource } from '../hooks/useWorkspaces';

const MAX_BYTES = 10 * 1024 * 1024;
const DELIMS: Record<string, string> = { ',': 'commas', '\t': 'tabs', ';': 'semicolons', '|': 'pipes' };

/** Pick a CSV/TSV file, upload it as the feed's source, then show the detected columns and a sample. */
export function UploadSourceForm({ feedId, onDone }: { feedId: string; onDone?: (r: UploadResult) => void }) {
  const input = useRef<HTMLInputElement>(null);
  const upload = useUploadSource();
  const [file, setFile] = useState<File | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<UploadResult | null>(null);

  const pick = (f: File | null) => {
    setResult(null);
    setError(f && f.size > MAX_BYTES ? 'The file is larger than 10 MB. Split it or remove unused columns.' : null);
    setFile(f);
  };

  const submit = async () => {
    if (!file) return;
    setError(null);
    try {
      const r = await upload.mutateAsync({ feedId, file });
      setResult(r);
      onDone?.(r);
    } catch (e) {
      setError(errorMessage(e));
    }
  };

  return (
    <div className="space-y-4">
      <div
        className="rounded-lg border border-dashed border-border p-5 text-center"
        onDragOver={(e) => e.preventDefault()}
        onDrop={(e) => { e.preventDefault(); pick(e.dataTransfer.files[0] ?? null); }}
      >
        <FileUp className="mx-auto mb-2 h-5 w-5 text-muted" />
        <p className="text-sm">{file ? <><span className="font-medium">{file.name}</span> · {formatNumber(Math.ceil(file.size / 1024))} KB</> : 'Drop a CSV or tab-separated file here'}</p>
        <p className="mb-3 text-xs text-muted">Needs a product id column (id, sku or similar). Up to 10 MB and 100,000 rows.</p>
        <input ref={input} type="file" accept=".csv,.tsv,.txt,.xlsx,text/csv,text/tab-separated-values" className="sr-only" aria-label="Product file" onChange={(e) => pick(e.target.files?.[0] ?? null)} />
        <Button type="button" variant="outline" size="sm" onClick={() => input.current?.click()}>Choose file</Button>
      </div>
      {error && <p role="alert" className="text-sm text-danger">{error}</p>}
      <Button type="button" onClick={submit} disabled={!file || !!error || upload.isPending} className="w-full">
        {upload.isPending ? 'Uploading…' : 'Upload and run checks'}
      </Button>
      {result && (
        <div className="space-y-2" aria-live="polite">
          <p className="text-sm">
            Imported <span className="font-semibold">{formatNumber(result.source.rowCount)}</span> products with {result.source.columns.length} columns. Checks are running now.
          </p>
          <p className="text-xs text-muted">Read as {result.encoding.toUpperCase()}, separated by {DELIMS[result.delimiter] ?? result.delimiter}.</p>
          {result.warnings.length > 0 && (
            <ul className="space-y-1 rounded-md bg-warning/10 p-2 text-xs" aria-label="Things to check">
              {result.warnings.map((w) => <li key={w} className="flex gap-1.5"><AlertTriangle className="mt-0.5 h-3 w-3 shrink-0" /> {w}</li>)}
            </ul>
          )}
          {result.mapping && (result.mapping.added.length > 0 || result.mapping.missingRequired.length > 0) && (
            <div className="space-y-1 rounded-md border border-border p-2 text-xs" aria-label="Column matching">
              {result.mapping.added.length > 0 && (
                <p>Matched automatically: {result.mapping.added.map((a) => `${a.column} → ${a.field}`).join(', ')}.</p>
              )}
              {result.mapping.missingRequired.length > 0 && (
                <p className="text-[rgb(var(--warning-fg))]">No column found for {result.mapping.missingRequired.join(', ')}.</p>
              )}
              <Link to="/mapping" className="font-medium text-primary underline-offset-4 hover:underline">Review column mapping</Link>
            </div>
          )}
          <div className="flex flex-wrap gap-1">{result.source.fileColumns.map((c) => <code key={c} className="rounded border border-border bg-surface-muted px-1.5 py-0.5 text-xs">{c}</code>)}</div>
          <div className="max-h-56 overflow-auto rounded-md border border-border">
            <table className="w-full text-xs">
              <thead className="sticky top-0 bg-surface-muted"><tr>{result.source.fileColumns.slice(0, 6).map((c) => <th key={c} className="px-2 py-1 text-left font-medium">{c}</th>)}</tr></thead>
              <tbody>
                {result.sample.map((row, i) => (
                  <tr key={i} className="border-t border-border">{result.source.fileColumns.slice(0, 6).map((c) => <td key={c} className="max-w-[160px] truncate px-2 py-1">{row[c]}</td>)}</tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}
