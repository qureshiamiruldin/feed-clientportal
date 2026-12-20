import { diffTokens } from '@/core/utils/diff';

/** Shows `after` with removed text (red strikethrough) and added text (green) relative to `before`. */
export function DiffText({ before, after }: { before: string; after: string }) {
  if (before === after) return <span>{after || <Empty />}</span>;
  if (!before) return <ins className="rounded-sm bg-success/10 text-[rgb(var(--success-fg))] no-underline">{after}</ins>;
  if (!after) return <del className="rounded-sm bg-danger/10 text-[rgb(var(--danger-fg))]">{before}</del>;
  return (
    <span>
      {diffTokens(before, after).map((p, i) =>
        p.type === 'same' ? <span key={i}>{p.text}</span>
        : p.type === 'added' ? <ins key={i} className="rounded-sm bg-success/10 text-[rgb(var(--success-fg))] no-underline">{p.text}</ins>
        : <del key={i} className="rounded-sm bg-danger/10 text-[rgb(var(--danger-fg))]">{p.text}</del>,
      )}
    </span>
  );
}

export const Empty = () => <span className="italic text-muted">empty</span>;
