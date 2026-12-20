import { useState } from 'react';
import { Controller, useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { errorMessage } from '@/core/errors/AppError';
import { safeNext } from '@/core/router/PublicOnly';
import { Button } from '@/core/ui/button';
import { Checkbox } from '@/core/ui/checkbox';
import { Input } from '@/core/ui/input';
import { Label } from '@/core/ui/label';
import { Spinner } from '@/core/ui/Spinner';
import { AuthLayout } from '../components/AuthLayout';
import { errProps, Field, PasswordInput, ServerError } from '../components/FormBits';
import { PasswordChecklist } from '../components/PasswordChecklist';
import { useAuth } from '../hooks/useAuth';

const schema = z
  .object({
    name: z.string().trim().min(2, 'Enter your full name'),
    email: z.string().trim().min(1, 'Enter your work email').email('Enter a valid email'),
    company: z.string().trim().min(1, 'Enter your company name'),
    password: z
      .string()
      .min(8, 'Use at least 8 characters')
      .regex(/\d/, 'Include at least one number')
      .regex(/[A-Z]/, 'Include at least one upper-case letter'),
    confirm: z.string().min(1, 'Confirm your password'),
    terms: z.boolean().refine((v) => v, 'You must accept the Terms'),
  })
  .refine((v) => v.password === v.confirm, { path: ['confirm'], message: 'Passwords do not match' });
type Values = z.infer<typeof schema>;

export default function SignupPage() {
  const { signup } = useAuth();
  const navigate = useNavigate();
  const [params] = useSearchParams();
  const [serverError, setServerError] = useState<string | null>(null);
  const { register, handleSubmit, control, watch, formState: { errors, isSubmitting } } = useForm<Values>({
    resolver: zodResolver(schema),
    mode: 'onTouched',
    defaultValues: { name: '', email: '', company: '', password: '', confirm: '', terms: false },
  });

  const onSubmit = async ({ name, email, company, password }: Values) => {
    setServerError(null);
    try {
      await signup({ name, email, company, password });
      navigate(safeNext(params.get('next')), { replace: true });
    } catch (e) {
      setServerError(errorMessage(e));
    }
  };

  const e = errors;
  return (
    <AuthLayout title="Create your account" subtitle="Start seeing how healthy your feed is.">
      <ServerError message={serverError} />
      <form onSubmit={handleSubmit(onSubmit)} noValidate className="space-y-4">
        <Field id="name" label="Full name" error={e.name?.message}>
          <Input autoComplete="name" {...errProps('name', e.name?.message)} {...register('name')} />
        </Field>
        <Field id="email" label="Work email" error={e.email?.message}>
          <Input type="email" autoComplete="email" {...errProps('email', e.email?.message)} {...register('email')} />
        </Field>
        <Field id="company" label="Company name" error={e.company?.message}>
          <Input autoComplete="organization" {...errProps('company', e.company?.message)} {...register('company')} />
        </Field>
        <Field id="password" label="Password" error={e.password?.message}>
          <PasswordInput autoComplete="new-password" {...errProps('password', e.password?.message)} {...register('password')} />
          <PasswordChecklist value={watch('password')} />
        </Field>
        <Field id="confirm" label="Confirm password" error={e.confirm?.message}>
          <PasswordInput autoComplete="new-password" {...errProps('confirm', e.confirm?.message)} {...register('confirm')} />
        </Field>
        <div className="space-y-1.5">
          <div className="flex items-start gap-2">
            <Controller control={control} name="terms" render={({ field }) => (
              <Checkbox id="terms" className="mt-0.5" checked={field.value} onBlur={field.onBlur} onCheckedChange={(c) => field.onChange(c === true)} aria-invalid={!!e.terms} aria-describedby={e.terms ? 'terms-error' : undefined} />
            )} />
            <Label htmlFor="terms" className="font-normal leading-snug">I agree to the Terms of Service and Privacy Policy</Label>
          </div>
          {e.terms && <p id="terms-error" className="text-xs text-[rgb(var(--danger-fg))]">{e.terms.message}</p>}
        </div>
        <Button type="submit" className="w-full" disabled={isSubmitting}>
          {isSubmitting && <Spinner />} Create account
        </Button>
      </form>
      <p className="mt-6 text-center text-sm text-muted">
        Already have an account? <Link to={`/login${params.toString() ? `?${params}` : ''}`} className="font-medium text-primary hover:underline">Log in</Link>
      </p>
    </AuthLayout>
  );
}
