import { useState } from 'react';
import { ImageOff } from 'lucide-react';
import { cn } from '@/core/utils/cn';

export function ProductImage({ src, alt, className }: { src: string; alt: string; className?: string }) {
  const [failed, setFailed] = useState(!src);
  if (failed)
    return (
      <div role="img" aria-label={`${alt} (no image)`} className={cn('grid place-items-center rounded-md bg-surface-muted text-muted', className)}>
        <ImageOff className="h-1/3 w-1/3 max-h-8 max-w-8" aria-hidden />
      </div>
    );
  return <img src={src} alt={alt} loading="lazy" onError={() => setFailed(true)} className={cn('rounded-md bg-surface-muted object-cover', className)} />;
}
