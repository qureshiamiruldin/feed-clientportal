import type { HTMLAttributes } from 'react';
import { cva, type VariantProps } from 'class-variance-authority';
import { cn } from '@/core/utils/cn';

const badgeVariants = cva('inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-xs font-medium', {
  variants: {
    variant: {
      default: 'bg-surface-muted text-text',
      primary: 'bg-primary-soft text-primary',
      success: 'bg-success/10 text-[rgb(var(--success-fg))]',
      warning: 'bg-warning/10 text-[rgb(var(--warning-fg))]',
      danger: 'bg-danger/10 text-[rgb(var(--danger-fg))]',
      outline: 'border border-border text-muted',
    },
  },
  defaultVariants: { variant: 'default' },
});

export interface BadgeProps extends HTMLAttributes<HTMLSpanElement>, VariantProps<typeof badgeVariants> {}
export const Badge = ({ className, variant, ...p }: BadgeProps) => <span className={cn(badgeVariants({ variant }), className)} {...p} />;
