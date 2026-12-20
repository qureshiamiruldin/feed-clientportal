import { AlertOctagon, RotateCw } from 'lucide-react';
import { Button } from './button';

export function ErrorState({ message, onRetry }: { message?: string; onRetry?: () => void }) {
  return (
    <div role="alert" className="flex flex-col items-center justify-center gap-2 px-6 py-12 text-center">
      <div className="grid h-10 w-10 place-items-center rounded-full bg-danger/10 text-[rgb(var(--danger-fg))]"><AlertOctagon className="h-5 w-5" /></div>
      <p className="font-medium">Something went wrong</p>
      <p className="max-w-sm text-sm text-muted">{message ?? 'We could not load this data.'}</p>
      {onRetry && <Button variant="outline" size="sm" onClick={onRetry}><RotateCw /> Retry</Button>}
    </div>
  );
}
