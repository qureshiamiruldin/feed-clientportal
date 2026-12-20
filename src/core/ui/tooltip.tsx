import * as T from '@radix-ui/react-tooltip';
import type { ReactNode } from 'react';

export const TooltipProvider = T.Provider;
export function Tooltip({ content, children }: { content: ReactNode; children: ReactNode }) {
  return (
    <T.Root>
      <T.Trigger asChild>{children}</T.Trigger>
      <T.Portal>
        <T.Content sideOffset={6} className="z-50 max-w-sm break-all rounded-md bg-text px-2 py-1 font-mono text-xs text-bg animate-fade-in">
          {content}
        </T.Content>
      </T.Portal>
    </T.Root>
  );
}
