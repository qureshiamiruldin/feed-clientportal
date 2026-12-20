import { Link } from 'react-router-dom';
import { FileUp } from 'lucide-react';
import { AppError, errorMessage } from '@/core/errors/AppError';
import { Button } from './button';
import { EmptyState } from './EmptyState';
import { ErrorState } from './ErrorState';

/** "Not found" from feed data means there is no finished run yet: show a friendly empty state. */
export function QueryErrorState({ error, onRetry }: { error: unknown; onRetry?: () => void }) {
  if (error instanceof AppError && error.kind === 'notFound') {
    return (
      <EmptyState
        icon={<FileUp className="h-5 w-5" />}
        title="No results yet"
        description={error.message}
        action={<Button asChild variant="outline" size="sm"><Link to="/feeds">Go to Feeds</Link></Button>}
      />
    );
  }
  return <ErrorState message={errorMessage(error)} onRetry={onRetry} />;
}

export function NoFeedState() {
  return (
    <EmptyState
      icon={<FileUp className="h-5 w-5" />}
      title="No feed yet"
      description="Add a feed and upload your product file to see its health, products and rules."
      action={<Button asChild size="sm"><Link to="/feeds">Add a feed</Link></Button>}
    />
  );
}
