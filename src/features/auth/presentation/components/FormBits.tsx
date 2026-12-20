import { forwardRef, useState, type InputHTMLAttributes, type ReactNode } from 'react';
import { AlertCircle, Eye, EyeOff } from 'lucide-react';
import { Input } from '@/core/ui/input';
import { Label } from '@/core/ui/label';

export function Field({ id, label, error, children, extra }: { id: string; label: string; error?: string; children: ReactNode; extra?: ReactNode }) {
  return (
    <div className="space-y-1.5">
      <div className="flex items-center justify-between"><Label htmlFor={id}>{label}</Label>{extra}</div>
      {children}
      {error && <p id={`${id}-error`} className="text-xs text-[rgb(var(--danger-fg))]">{error}</p>}
    </div>
  );
}

export const PasswordInput = forwardRef<HTMLInputElement, InputHTMLAttributes<HTMLInputElement>>((props, ref) => {
  const [show, setShow] = useState(false);
  return (
    <div className="relative">
      <Input ref={ref} type={show ? 'text' : 'password'} className="pr-10" {...props} />
      <button
        type="button"
        onClick={() => setShow((s) => !s)}
        aria-label={show ? 'Hide password' : 'Show password'}
        aria-pressed={show}
        className="absolute inset-y-0 right-0 grid w-10 place-items-center rounded-r-md text-muted hover:text-text"
      >
        {show ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
      </button>
    </div>
  );
});
PasswordInput.displayName = 'PasswordInput';

export const ServerError = ({ message }: { message: string | null }) =>
  message ? (
    <div role="alert" className="mb-4 flex items-start gap-2 rounded-md border border-danger/30 bg-danger/10 p-3 text-sm text-[rgb(var(--danger-fg))]">
      <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" /> {message}
    </div>
  ) : null;

export const errProps = (id: string, error?: string) => ({ id, 'aria-invalid': !!error, 'aria-describedby': error ? `${id}-error` : undefined });
