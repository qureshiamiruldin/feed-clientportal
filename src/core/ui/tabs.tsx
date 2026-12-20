import { forwardRef, type ComponentPropsWithoutRef, type ElementRef } from 'react';
import * as T from '@radix-ui/react-tabs';
import { cn } from '@/core/utils/cn';

export const Tabs = T.Root;
export const TabsList = forwardRef<ElementRef<typeof T.List>, ComponentPropsWithoutRef<typeof T.List>>(({ className, ...p }, ref) => (
  <T.List ref={ref} className={cn('inline-flex h-9 items-center rounded-md bg-surface-muted p-1', className)} {...p} />
));
TabsList.displayName = 'TabsList';
export const TabsTrigger = forwardRef<ElementRef<typeof T.Trigger>, ComponentPropsWithoutRef<typeof T.Trigger>>(({ className, ...p }, ref) => (
  <T.Trigger
    ref={ref}
    className={cn('rounded-[8px] px-3 py-1 text-sm font-medium text-muted transition-colors data-[state=active]:bg-surface data-[state=active]:text-text data-[state=active]:shadow-sm', className)}
    {...p}
  />
));
TabsTrigger.displayName = 'TabsTrigger';
export const TabsContent = T.Content;
