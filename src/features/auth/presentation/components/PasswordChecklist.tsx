import { Check, X } from 'lucide-react';
import { cn } from '@/core/utils/cn';

export const PASSWORD_RULES = [
  { label: 'At least 8 characters', test: (v: string) => v.length >= 8 },
  { label: 'One number', test: (v: string) => /\d/.test(v) },
  { label: 'One upper-case letter', test: (v: string) => /[A-Z]/.test(v) },
];

export function PasswordChecklist({ value }: { value: string }) {
  return (
    <ul className="mt-2 space-y-1" aria-label="Password requirements">
      {PASSWORD_RULES.map((r) => {
        const ok = r.test(value);
        return (
          <li key={r.label} className={cn('flex items-center gap-1.5 text-xs', ok ? 'text-[rgb(var(--success-fg))]' : 'text-muted')}>
            {ok ? <Check className="h-3.5 w-3.5" aria-hidden /> : <X className="h-3.5 w-3.5" aria-hidden />}
            {r.label}<span className="sr-only">{ok ? ' (met)' : ' (not met)'}</span>
          </li>
        );
      })}
    </ul>
  );
}
