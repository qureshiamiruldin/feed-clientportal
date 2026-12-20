import { forwardRef, type ComponentPropsWithoutRef, type ElementRef } from 'react';
import * as C from '@radix-ui/react-checkbox';
import { Check } from 'lucide-react';
import { cn } from '@/core/utils/cn';

export const Checkbox = forwardRef<ElementRef<typeof C.Root>, ComponentPropsWithoutRef<typeof C.Root>>(({ className, ...p }, ref) => (
  <C.Root
    ref={ref}
    className={cn(
      'grid h-4 w-4 shrink-0 place-items-center rounded-[4px] border border-border bg-surface data-[state=checked]:border-primary data-[state=checked]:bg-primary data-[state=checked]:text-primary-fg aria-[invalid=true]:border-danger',
      className,
    )}
    {...p}
  >
    <C.Indicator><Check className="h-3 w-3" strokeWidth={3} /></C.Indicator>
  </C.Root>
));
Checkbox.displayName = 'Checkbox';
