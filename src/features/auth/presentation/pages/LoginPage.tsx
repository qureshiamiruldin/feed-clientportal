import { useState } from 'react';
import { Controller, useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { toast } from 'sonner';
import { errorMessage } from '@/core/errors/AppError';
import { safeNext } from '@/core/router/PublicOnly';
import { Button } from '@/core/ui/button';
import { Checkbox } from '@/core/ui/checkbox';
import { Input } from '@/core/ui/input';
import { Label } from '@/core/ui/label';
import { Spinner } from '@/core/ui/Spinner';
import { AuthLayout } from '../components/AuthLayout';
import { errProps, Field, PasswordInput, ServerError } from '../components/FormBits';
import { useAuth } from '../hooks/useAuth';

const schema = z.object({
  email: z.string().trim().min(1, 'Enter your email').email('Enter a valid email'),
  password: z.string().min(1, 'Enter your password'),
  remember: z.boolean(),
});
type Values = z.infer<typeof schema>;

export default function LoginPage() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const [params] = useSearchParams();
  const [serverError, setServerError] = useState<string | null>(null);
  const { register, handleSubmit, control, formState: { errors, isSubmitting } } = useForm<Values>({
    resolver: zodResolver(schema),
    mode: 'onTouched',
    defaultValues: { email: '', password: '', remember: true },
  });

  const onSubmit = async (v: Values) => {
    setServerError(null);
    try {
      await login(v);
      navigate(safeNext(params.get('next')), { replace: true });
    } catch (e) {
      setServerError(errorMessage(e));
    }
  };

  return (
    <AuthLayout title="Log in" subtitle="Welcome back. Check on your product feed.">
      <ServerError message={serverError} />
      <form onSubmit={handleSubmit(onSubmit)} noValidate className="space-y-4">
        <Field id="email" label="Email" error={errors.email?.message}>
          <Input type="email" autoComplete="email" {...errProps('email', errors.email?.message)} {...register('email')} />
        </Field>
        <Field
          id="password"
          label="Password"
          error={errors.password?.message}
          extra={<button type="button" className="text-xs text-primary hover:underline" onClick={() => toast('Coming soon', { description: 'Password reset is not available yet.' })}>Forgot password?</button>}
        >
          <PasswordInput autoComplete="current-password" {...errProps('password', errors.password?.message)} {...register('password')} />
        </Field>
        <div className="flex items-center gap-2">
          <Controller control={control} name="remember" render={({ field }) => (
            <Checkbox id="remember" checked={field.value} onCheckedChange={(c) => field.onChange(c === true)} />
          )} />
          <Label htmlFor="remember" className="font-normal">Remember me</Label>
        </div>
        <Button type="submit" className="w-full" disabled={isSubmitting}>
          {isSubmitting && <Spinner />} Log in
        </Button>
      </form>
      <p className="mt-4 rounded-md bg-surface-muted p-3 text-xs text-muted">
        Demo login: <code className="font-mono text-text">demo@rulecraft.app</code> / <code className="font-mono text-text">Demo1234!</code>
      </p>
      <p className="mt-6 text-center text-sm text-muted">
        New here? <Link to={`/signup${params.toString() ? `?${params}` : ''}`} className="font-medium text-primary hover:underline">Create an account</Link>
      </p>
    </AuthLayout>
  );
}
