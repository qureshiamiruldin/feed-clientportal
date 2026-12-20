import { forwardRef, type ComponentPropsWithoutRef, type ElementRef } from 'react';
import * as L from '@radix-ui/react-label';
import { cn } from '@/core/utils/cn';

export const Label = forwardRef<ElementRef<typeof L.Root>, ComponentPropsWithoutRef<typeof L.Root>>(({ className, ...p }, ref) => (
  <L.Root ref={ref} className={cn('text-sm font-medium', className)} {...p} />
));
Label.displayName = 'Label';
