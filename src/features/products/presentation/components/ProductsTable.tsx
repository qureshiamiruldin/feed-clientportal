import { ArrowDown, ArrowUp, ArrowUpDown } from 'lucide-react';
import { Badge } from '@/core/ui/badge';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/core/ui/table';
import type { Product } from '../../domain/entities/Product';
import { isChanged } from '../../domain/usecases/isChanged';
import { ProductImage } from './ProductImage';

export type SortKey = 'id' | 'title' | 'price' | 'availability';
export interface SortState { key: SortKey; dir: 'asc' | 'desc' }

function SortHeader({ label, k, sort, onSort, className }: { label: string; k: SortKey; sort: SortState; onSort: (k: SortKey) => void; className?: string }) {
  const active = sort.key === k;
  const Icon = !active ? ArrowUpDown : sort.dir === 'asc' ? ArrowUp : ArrowDown;
  return (
    <TableHead className={className} aria-sort={active ? (sort.dir === 'asc' ? 'ascending' : 'descending') : 'none'}>
      <button onClick={() => onSort(k)} className="inline-flex items-center gap-1 uppercase hover:text-text">
        {label} <Icon className="h-3 w-3" aria-hidden />
      </button>
    </TableHead>
  );
}

const dash = (v: string) => v || <span className="text-muted">—</span>;

export function ProductsTable({ products, sort, onSort, onOpen }: { products: Product[]; sort: SortState; onSort: (k: SortKey) => void; onOpen: (p: Product) => void }) {
  return (
    <Table>
      <TableHeader>
        <TableRow>
          <TableHead className="w-14"><span className="sr-only">Image</span></TableHead>
          <SortHeader label="ID" k="id" sort={sort} onSort={onSort} />
          <SortHeader label="Title" k="title" sort={sort} onSort={onSort} className="min-w-64" />
          <SortHeader label="Price" k="price" sort={sort} onSort={onSort} />
          <SortHeader label="Availability" k="availability" sort={sort} onSort={onSort} />
          <TableHead>Gender</TableHead>
          <TableHead>Color / material</TableHead>
          <TableHead>Category</TableHead>
          <TableHead><span className="sr-only">Changed</span></TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        {products.map((p) => {
          const a = p.after;
          return (
            <TableRow
              key={p.id}
              tabIndex={0}
              onClick={() => onOpen(p)}
              onKeyDown={(e) => (e.key === 'Enter' || e.key === ' ') && (e.preventDefault(), onOpen(p))}
              aria-label={`Open ${a.title || p.id}`}
              className="cursor-pointer hover:bg-surface-muted/60 focus-visible:bg-surface-muted/60"
            >
              <TableCell><ProductImage src={a.image_link} alt="" className="h-10 w-10" /></TableCell>
              <TableCell className="whitespace-nowrap font-mono text-xs">{p.id}</TableCell>
              <TableCell><span className="line-clamp-2" title={a.title}>{dash(a.title)}</span></TableCell>
              <TableCell className="whitespace-nowrap tabular-nums">
                {a.sale_price ? (<><div>{a.sale_price}</div><div className="text-xs text-muted line-through">{a.price}</div></>) : dash(a.price)}
              </TableCell>
              <TableCell className="whitespace-nowrap">
                <Badge variant={a.availability === 'in stock' ? 'success' : 'outline'}>{a.availability || '—'}</Badge>
              </TableCell>
              <TableCell className="capitalize">{dash(a.gender)}</TableCell>
              <TableCell className="whitespace-nowrap">{dash(a.color === a.material ? a.color : [a.color, a.material].filter(Boolean).join(' / '))}</TableCell>
              <TableCell>
                <div className="whitespace-nowrap">{dash(a.product_type)}</div>
                {a.google_product_category && <div className="font-mono text-xs text-muted">GPC {a.google_product_category}</div>}
              </TableCell>
              <TableCell>{isChanged(p) && <Badge variant="primary">Changed</Badge>}</TableCell>
            </TableRow>
          );
        })}
      </TableBody>
    </Table>
  );
}
