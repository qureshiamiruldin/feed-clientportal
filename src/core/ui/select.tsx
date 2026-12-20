import { forwardRef, type SelectHTMLAttributes, type TextareaHTMLAttributes } from 'react';
import { cn } from '@/core/utils/cn';

/** Native select styled like Input (keyboard and screen-reader friendly by default). */
export const Select = forwardRef<HTMLSelectElement, SelectHTMLAttributes<HTMLSelectElement>>(({ className, ...p }, ref) => (
  <select ref={ref} className={cn('h-9 w-full rounded-md border border-border bg-surface px-2 text-sm disabled:opacity-50', className)} {...p} />
));
Select.displayName = 'Select';

export const Textarea = forwardRef<HTMLTextAreaElement, TextareaHTMLAttributes<HTMLTextAreaElement>>(({ className, ...p }, ref) => (
  <textarea ref={ref} className={cn('w-full rounded-md border border-border bg-surface px-3 py-2 text-sm placeholder:text-muted disabled:opacity-50', className)} {...p} />
));
Textarea.displayName = 'Textarea';
