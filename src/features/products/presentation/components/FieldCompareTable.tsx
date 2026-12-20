import { DiffText, Empty } from '@/core/ui/DiffText';
import { FieldChip } from '@/core/ui/FieldChip';
import { cn } from '@/core/utils/cn';
import { PRODUCT_FIELDS, type Product } from '../../domain/entities/Product';

/** Every field: Original vs In feed, with changed values highlighted. */
export function FieldCompareTable({ product }: { product: Product }) {
  return (
    <table className="w-full table-fixed text-sm">
      <caption className="sr-only">Original values compared with values in the feed</caption>
      <thead>
        <tr className="border-b border-border text-left text-xs uppercase tracking-wide text-muted">
          <th className="w-[32%] px-4 py-2 font-medium">Field</th>
          <th className="px-2 py-2 font-medium">Original</th>
          <th className="px-2 py-2 pr-4 font-medium">In feed</th>
        </tr>
      </thead>
      <tbody>
        {PRODUCT_FIELDS.map((f) => {
          const before = product.before[f];
          const after = product.after[f];
          const changed = before !== after;
          return (
            <tr key={f} className={cn('border-b border-border align-top last:border-0', changed && 'bg-primary-soft/50')}>
              <th scope="row" className="px-4 py-2 text-left font-normal">
                <FieldChip name={f} className="break-all" />
                {changed && <span className="sr-only"> (changed)</span>}
              </th>
              <td className="break-words px-2 py-2 font-mono text-xs">
                {changed && before ? <del className="text-[rgb(var(--danger-fg))]">{before}</del> : before || <Empty />}
              </td>
              <td className="break-words px-2 py-2 pr-4 font-mono text-xs">
                {changed ? <DiffText before={before} after={after} /> : after || <Empty />}
              </td>
            </tr>
          );
        })}
      </tbody>
    </table>
  );
}
