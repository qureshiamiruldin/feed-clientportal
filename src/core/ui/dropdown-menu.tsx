import { forwardRef, type ComponentPropsWithoutRef, type ElementRef } from 'react';
import * as D from '@radix-ui/react-dropdown-menu';
import { cn } from '@/core/utils/cn';

export const DropdownMenu = D.Root;
export const DropdownMenuTrigger = D.Trigger;
export const DropdownMenuContent = forwardRef<ElementRef<typeof D.Content>, ComponentPropsWithoutRef<typeof D.Content>>(
  ({ className, sideOffset = 6, ...p }, ref) => (
    <D.Portal>
      <D.Content ref={ref} sideOffset={sideOffset} className={cn('z-50 min-w-48 rounded-md border border-border bg-surface p-1 shadow-lg animate-fade-in', className)} {...p} />
    </D.Portal>
  ),
);
DropdownMenuContent.displayName = 'DropdownMenuContent';
export const DropdownMenuItem = forwardRef<ElementRef<typeof D.Item>, ComponentPropsWithoutRef<typeof D.Item>>(({ className, ...p }, ref) => (
  <D.Item ref={ref} className={cn('flex cursor-pointer items-center gap-2 rounded-[6px] px-2 py-1.5 text-sm outline-none data-[highlighted]:bg-surface-muted [&_svg]:size-4', className)} {...p} />
));
DropdownMenuItem.displayName = 'DropdownMenuItem';
export const DropdownMenuLabel = ({ className, ...p }: ComponentPropsWithoutRef<typeof D.Label>) => (
  <D.Label className={cn('px-2 py-1.5 text-sm', className)} {...p} />
);
export const DropdownMenuSeparator = () => <D.Separator className="my-1 h-px bg-border" />;
