import { useState } from 'react';
import { Play, Plus, Upload } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { toast } from 'sonner';
import { errorMessage } from '@/core/errors/AppError';
import { useSelectionStore } from '@/core/state/selectionStore';
import { Button } from '@/core/ui/button';
import { Card } from '@/core/ui/card';
import { EmptyState } from '@/core/ui/EmptyState';
import { ErrorState } from '@/core/ui/ErrorState';
import { Input } from '@/core/ui/input';
import { Label } from '@/core/ui/label';
import { Select } from '@/core/ui/select';
import { Sheet } from '@/core/ui/sheet';
import { Skeleton } from '@/core/ui/skeleton';
import { formatDateTime, formatNumber, formatPercent } from '@/core/utils/format';
import { CHANNEL_LABELS, isRunActive, type Channel, type FeedSummary } from '../../domain/entities/Feed';
import { RunStatusBadge } from '../components/RunStatusBadge';
import { UploadSourceForm } from '../components/UploadSourceForm';
import { useCreateFeed, useSelection, useStartRun } from '../hooks/useWorkspaces';

export default function FeedsPage() {
  const { workspace, feeds } = useSelection();
  const [adding, setAdding] = useState(false);
  const [uploadFor, setUploadFor] = useState<FeedSummary | null>(null);
  const canCreate = workspace?.role !== 'viewer';

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl font-semibold">Feeds</h1>
          <p className="text-sm text-muted">Each feed is one product file sent to one channel{workspace ? ` for ${workspace.name}` : ''}.</p>
        </div>
        {canCreate && <Button onClick={() => setAdding(true)} disabled={!workspace}><Plus /> Add feed</Button>}
      </div>

      {feeds.isPending ? (
        <div className="grid gap-4 md:grid-cols-2"><Skeleton className="h-44" /><Skeleton className="h-44" /></div>
      ) : feeds.isError ? (
        <Card><ErrorState message={errorMessage(feeds.error)} onRetry={() => feeds.refetch()} /></Card>
      ) : feeds.data.length === 0 ? (
        <Card>
          <EmptyState
            icon={<Upload className="h-5 w-5" />}
            title="No feeds yet"
            description="Add a feed, upload your product CSV, and Rulecraft checks it against the channel's rules."
            action={canCreate ? <Button size="sm" onClick={() => setAdding(true)}><Plus /> Add feed</Button> : undefined}
          />
        </Card>
      ) : (
        <div className="grid gap-4 md:grid-cols-2">
          {feeds.data.map((f) => <FeedCard key={f.id} feed={f} onUpload={() => setUploadFor(f)} />)}
        </div>
      )}

      <AddFeedSheet open={adding} onOpenChange={setAdding} workspaceId={workspace?.id ?? null} />
      <Sheet open={!!uploadFor} onOpenChange={(o) => !o && setUploadFor(null)} title="Upload a new product file" description={uploadFor ? `Replaces the source of ${uploadFor.name}. Published rules run on the new file.` : undefined}>
        {uploadFor && <UploadSourceForm feedId={uploadFor.id} />}
      </Sheet>
    </div>
  );
}

function FeedCard({ feed, onUpload }: { feed: FeedSummary; onUpload: () => void }) {
  const run = useStartRun();
  const setFeed = useSelectionStore((s) => s.setFeed);
  const current = useSelectionStore((s) => s.feedId) === feed.id;
  const navigate = useNavigate();
  const counts = feed.lastRun?.counts;
  const start = () => run.mutate(feed.id, { onError: (e) => toast.error(errorMessage(e)) });

  return (
    <Card className={current ? 'border-primary' : undefined}>
      <div className="space-y-4 p-5">
        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0">
            <h2 className="truncate font-semibold">{feed.name}</h2>
            <p className="text-xs text-muted">{CHANNEL_LABELS[feed.channel]} · {feed.country}{feed.publishedVersion ? ` · rules v${feed.publishedVersion}` : ' · no rules published'}</p>
          </div>
          <RunStatusBadge run={feed.lastRun} />
        </div>
        {feed.source ? (
          <dl className="grid grid-cols-3 gap-2 text-sm">
            <div><dt className="text-xs text-muted">Products</dt><dd className="font-semibold">{formatNumber(feed.source.rowCount)}</dd></div>
            <div><dt className="text-xs text-muted">With errors</dt><dd className="font-semibold">{counts ? formatNumber(counts.errors) : '–'}</dd></div>
            <div><dt className="text-xs text-muted">Clean</dt><dd className="font-semibold">{counts ? formatPercent(counts.cleanShare) : '–'}</dd></div>
          </dl>
        ) : (
          <p className="text-sm text-muted">No product file yet. Upload a CSV to start.</p>
        )}
        <p className="text-xs text-muted">
          {feed.source ? <>File {feed.source.filename ?? 'upload'} · {formatDateTime(feed.source.createdAt)}</> : null}
          {feed.lastRun?.status === 'failed' && feed.lastRun.error ? <span className="block text-danger">Last run failed: {feed.lastRun.error}</span> : null}
        </p>
        <div className="flex flex-wrap gap-2">
          <Button size="sm" variant={current ? 'outline' : 'default'} onClick={() => { setFeed(feed.id); navigate('/'); }}>Open</Button>
          {feed.canEdit && <Button size="sm" variant="outline" onClick={onUpload}><Upload /> Upload new file</Button>}
          {feed.canEdit && feed.source && (
            <Button size="sm" variant="outline" onClick={start} disabled={run.isPending || isRunActive(feed.lastRun)}><Play /> Run now</Button>
          )}
        </div>
      </div>
    </Card>
  );
}

function AddFeedSheet({ open, onOpenChange, workspaceId }: { open: boolean; onOpenChange: (o: boolean) => void; workspaceId: string | null }) {
  const create = useCreateFeed(workspaceId);
  const setFeed = useSelectionStore((s) => s.setFeed);
  const [name, setName] = useState('');
  const [channel, setChannel] = useState<Channel>('google_shopping');
  const [country, setCountry] = useState('GB');
  const [created, setCreated] = useState<FeedSummary | null>(null);

  const close = (o: boolean) => {
    onOpenChange(o);
    if (!o) { setCreated(null); setName(''); }
  };

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const feed = await create.mutateAsync({ name: name.trim(), channel, country: country.trim().toUpperCase() });
      setCreated(feed);
      setFeed(feed.id);
    } catch (err) {
      toast.error(errorMessage(err));
    }
  };

  return (
    <Sheet open={open} onOpenChange={close} title={created ? `Upload products for ${created.name}` : 'Add a feed'} description={created ? 'Step 2 of 2: upload your product file.' : 'Step 1 of 2: name the feed and pick its channel.'}>
      {created ? (
        <div className="space-y-4">
          <UploadSourceForm feedId={created.id} />
          <Button variant="outline" className="w-full" onClick={() => close(false)}>Done</Button>
        </div>
      ) : (
        <form onSubmit={submit} className="space-y-4">
          <div className="space-y-1.5">
            <Label htmlFor="feed-name">Feed name</Label>
            <Input id="feed-name" value={name} onChange={(e) => setName(e.target.value)} placeholder="Google Shopping · UK" maxLength={100} required />
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="feed-channel">Channel</Label>
            <Select id="feed-channel" value={channel} onChange={(e) => setChannel(e.target.value as Channel)}>
              {Object.entries(CHANNEL_LABELS).map(([v, l]) => <option key={v} value={v}>{l}</option>)}
            </Select>
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="feed-country">Country code</Label>
            <Input id="feed-country" value={country} onChange={(e) => setCountry(e.target.value)} maxLength={2} pattern="[A-Za-z]{2}" required className="w-24 uppercase" />
          </div>
          <Button type="submit" className="w-full" disabled={!name.trim() || create.isPending}>Create feed and continue</Button>
        </form>
      )}
    </Sheet>
  );
}
