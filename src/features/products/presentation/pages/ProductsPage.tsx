import { useMemo, useState } from 'react';
import { Search, SearchX } from 'lucide-react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { Button } from '@/core/ui/button';
import { Card } from '@/core/ui/card';
import { EmptyState } from '@/core/ui/EmptyState';
import { NoFeedState, QueryErrorState } from '@/core/ui/QueryErrorState';
import { Input } from '@/core/ui/input';
import { Label } from '@/core/ui/label';
import { Skeleton } from '@/core/ui/skeleton';
import { Switch } from '@/core/ui/switch';
import type { Product } from '../../domain/entities/Product';
import { isChanged } from '../../domain/usecases/isChanged';
import { ProductSheet } from '../components/ProductSheet';
import { ProductsTable, type SortKey, type SortState } from '../components/ProductsTable';
import { useProducts } from '../hooks/useProducts';

const priceOf = (p: Product) => parseFloat(p.after.price) || 0;
const isMobile = () => typeof window !== 'undefined' && !!window.matchMedia?.('(max-width: 767px)').matches;

export default function ProductsPage() {
  const { data, isPending, isError, error, refetch, noFeed } = useProducts();
  const navigate = useNavigate();
  const [params, setParams] = useSearchParams();
  const [query, setQuery] = useState('');
  const [onlyChanged, setOnlyChanged] = useState(false);
  const [availability, setAvailability] = useState('all');
  const [sort, setSort] = useState<SortState>({ key: 'id', dir: 'asc' });

  const availabilities = useMemo(() => [...new Set((data ?? []).map((p) => p.after.availability).filter(Boolean))].sort(), [data]);

  const rows = useMemo(() => {
    const q = query.trim().toLowerCase();
    const list = (data ?? []).filter(
      (p) =>
        (!q || [p.id, p.before.id, p.after.title, p.before.title].some((s) => s.toLowerCase().includes(q))) &&
        (!onlyChanged || isChanged(p)) &&
        (availability === 'all' || p.after.availability === availability),
    );
    const dir = sort.dir === 'asc' ? 1 : -1;
    return list.sort((a, b) =>
      sort.key === 'price' ? (priceOf(a) - priceOf(b)) * dir
      : sort.key === 'id' ? a.id.localeCompare(b.id, undefined, { sensitivity: 'base' }) * dir
      : a.after[sort.key].localeCompare(b.after[sort.key], undefined, { sensitivity: 'base' }) * dir,
    );
  }, [data, query, onlyChanged, availability, sort]);

  const onSort = (key: SortKey) => setSort((s) => ({ key, dir: s.key === key && s.dir === 'asc' ? 'desc' : 'asc' }));
  const selectedId = params.get('product');
  const selected = selectedId ? (data ?? []).find((p) => p.id === selectedId) ?? null : null;
  const open = (p: Product) => (isMobile() ? navigate(`/products/${encodeURIComponent(p.id)}`) : setParams({ product: p.id }, { replace: false }));
  const close = () => setParams({}, { replace: false });
  const reset = () => { setQuery(''); setOnlyChanged(false); setAvailability('all'); };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold">Products</h1>
        <p className="text-sm text-muted">What each product looks like in the final feed.</p>
      </div>

      <Card>
        <div className="flex flex-wrap items-center gap-3 border-b border-border p-4">
          <div className="relative min-w-56 flex-1">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted" aria-hidden />
            <Input type="search" placeholder="Search by id or title" aria-label="Search products" value={query} onChange={(e) => setQuery(e.target.value)} className="pl-9" />
          </div>
          <div className="flex items-center gap-2">
            <Switch id="only-changed" checked={onlyChanged} onCheckedChange={setOnlyChanged} />
            <Label htmlFor="only-changed" className="font-normal">Only changed products</Label>
          </div>
          <div className="flex items-center gap-2">
            <Label htmlFor="availability" className="font-normal text-muted">Availability</Label>
            <select id="availability" value={availability} onChange={(e) => setAvailability(e.target.value)} className="h-9 rounded-md border border-border bg-surface px-2 text-sm">
              <option value="all">All</option>
              {availabilities.map((a) => <option key={a} value={a}>{a}</option>)}
            </select>
          </div>
          {data && <span className="text-xs text-muted" aria-live="polite">{rows.length} of {data.length}</span>}
        </div>

        {noFeed ? (
          <NoFeedState />
        ) : isPending ? (
          <div className="space-y-3 p-4">{Array.from({ length: 8 }, (_, i) => <Skeleton key={i} className="h-12" />)}</div>
        ) : isError ? (
          <QueryErrorState error={error} onRetry={() => refetch()} />
        ) : rows.length === 0 ? (
          <EmptyState icon={<SearchX className="h-5 w-5" />} title="No products match" description="Try a different search or clear the filters." action={<Button variant="outline" size="sm" onClick={reset}>Clear filters</Button>} />
        ) : (
          <ProductsTable products={rows} sort={sort} onSort={onSort} onOpen={open} />
        )}
      </Card>

      <ProductSheet product={selected} onClose={close} />
    </div>
  );
}
