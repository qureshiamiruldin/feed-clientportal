import { ArrowRight, HeartPulse, Package } from 'lucide-react';
import { Link } from 'react-router-dom';
import { Button } from '@/core/ui/button';
import { Card } from '@/core/ui/card';
import { NoFeedState, QueryErrorState } from '@/core/ui/QueryErrorState';
import { Skeleton } from '@/core/ui/skeleton';
import { BeforeAfterCard } from '../components/BeforeAfterCard';
import { HealthHero } from '../components/HealthHero';
import { RemainingIssuesCard } from '../components/RemainingIssuesCard';
import { TopFixesCard } from '../components/TopFixesCard';
import { useOverview } from '../hooks/useOverview';

export default function OverviewPage() {
  const { data, isPending, isError, error, refetch, noFeed } = useOverview();

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl font-semibold">Overview</h1>
          <p className="text-sm text-muted">Is your feed healthy? Here is the short answer.</p>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" asChild><Link to="/products"><Package /> See all products</Link></Button>
          <Button variant="outline" asChild><Link to="/health"><HeartPulse /> View feed health <ArrowRight /></Link></Button>
        </div>
      </div>

      {noFeed ? (
        <Card><NoFeedState /></Card>
      ) : isPending ? (
        <div className="grid gap-4 lg:grid-cols-2">
          <Skeleton className="h-48 lg:col-span-2" /><Skeleton className="h-44" /><Skeleton className="h-44" /><Skeleton className="h-56" /><Skeleton className="h-56" />
        </div>
      ) : isError ? (
        <Card><QueryErrorState error={error} onRetry={() => refetch()} /></Card>
      ) : (
        <div className="grid gap-4 lg:grid-cols-2">
          <div className="lg:col-span-2"><HealthHero data={data} /></div>
          <div className="lg:col-span-2"><BeforeAfterCard before={data.before} after={data.after} /></div>
          <TopFixesCard rules={data.topFixes} total={data.after.products} />
          <RemainingIssuesCard issues={data.remainingIssues} />
        </div>
      )}
    </div>
  );
}
