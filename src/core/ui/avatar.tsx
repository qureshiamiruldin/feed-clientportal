import * as A from '@radix-ui/react-avatar';
import { cn } from '@/core/utils/cn';
export const Avatar = ({ name, className }: { name: string; className?: string }) => {
  const initials = name.split(/\s+/).filter(Boolean).slice(0, 2).map((s) => s[0]!.toUpperCase()).join('');
  return (
    <A.Root className={cn('grid h-8 w-8 place-items-center rounded-full bg-primary-soft text-xs font-semibold text-primary', className)}>
      <A.Fallback>{initials || '?'}</A.Fallback>
    </A.Root>
  );
};
