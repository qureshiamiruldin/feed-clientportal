import { Loader2 } from 'lucide-react';
import { cn } from '@/core/utils/cn';
export const Spinner = ({ className }: { className?: string }) => <Loader2 aria-hidden className={cn('h-4 w-4 animate-spin', className)} />;
export const FullPageSpinner = () => (
  <div className="grid min-h-screen place-items-center" role="status" aria-label="Loading">
    <Spinner className="h-6 w-6 text-primary" />
  </div>
);
