import { forwardRef, type InputHTMLAttributes } from 'react';
import { cn } from '@/core/utils/cn';

export const Input = forwardRef<HTMLInputElement, InputHTMLAttributes<HTMLInputElement>>(({ className, ...p }, ref) => (
  <input
    ref={ref}
    className={cn(
      'flex h-9 w-full rounded-md border border-border bg-surface px-3 text-sm transition-colors placeholder:text-muted disabled:opacity-50 aria-[invalid=true]:border-danger',
      className,
    )}
    {...p}
  />
));
Input.displayName = 'Input';
