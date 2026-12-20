import { cn } from '@/core/utils/cn';
export const FieldChip = ({ name, className }: { name: string; className?: string }) => (
  <code className={cn('inline-block rounded-[6px] border border-border bg-surface-muted px-1.5 py-0.5 font-mono text-xs', className)}>{name}</code>
);
