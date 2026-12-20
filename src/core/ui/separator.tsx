import * as S from '@radix-ui/react-separator';
import type { ComponentPropsWithoutRef } from 'react';
import { cn } from '@/core/utils/cn';
export const Separator = ({ className, orientation = 'horizontal', ...p }: ComponentPropsWithoutRef<typeof S.Root>) => (
  <S.Root orientation={orientation} className={cn('shrink-0 bg-border', orientation === 'horizontal' ? 'h-px w-full' : 'h-full w-px', className)} {...p} />
);
