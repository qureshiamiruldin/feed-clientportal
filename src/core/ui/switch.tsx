import { forwardRef, type ComponentPropsWithoutRef, type ElementRef } from 'react';
import * as S from '@radix-ui/react-switch';
import { cn } from '@/core/utils/cn';

export const Switch = forwardRef<ElementRef<typeof S.Root>, ComponentPropsWithoutRef<typeof S.Root>>(({ className, ...p }, ref) => (
  <S.Root
    ref={ref}
    className={cn('inline-flex h-5 w-9 shrink-0 items-center rounded-full bg-border transition-colors data-[state=checked]:bg-primary', className)}
    {...p}
  >
    <S.Thumb className="block h-4 w-4 translate-x-0.5 rounded-full bg-surface shadow transition-transform data-[state=checked]:translate-x-[18px]" />
  </S.Root>
));
Switch.displayName = 'Switch';
