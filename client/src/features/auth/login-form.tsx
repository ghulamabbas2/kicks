// Login form. Validates with the shared LoginSchema, renders inline field errors,
// and signs in via useAuth. A wrong email/password surfaces as a form-level error.
import { useState } from 'react';
import { useNavigate } from 'react-router';

import { LoginSchema, type LoginInput } from '@kicks/shared';

import { Button } from '@/components/ui/button';
import { AuthField } from '@/features/auth/auth-field';
import { useAuth } from '@/features/auth/use-auth';
import { ApiError } from '@/lib/api';

import { fieldErrorsFromZod, type FieldErrorMap } from './form-errors';

export function LoginForm(): React.JSX.Element {
  const { login } = useAuth();
  const navigate = useNavigate();
  const [values, setValues] = useState<LoginInput>({ email: '', password: '' });
  const [fieldErrors, setFieldErrors] = useState<FieldErrorMap>({});
  const [formError, setFormError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  function update(field: keyof LoginInput, value: string): void {
    setValues((prev) => ({ ...prev, [field]: value }));
  }

  async function handleSubmit(event: React.FormEvent): Promise<void> {
    event.preventDefault();
    setFormError(null);

    const parsed = LoginSchema.safeParse(values);
    if (!parsed.success) {
      setFieldErrors(fieldErrorsFromZod(parsed.error));
      return;
    }
    setFieldErrors({});
    setSubmitting(true);
    try {
      await login(parsed.data);
      navigate('/', { replace: true });
    } catch (error) {
      if (error instanceof ApiError) {
        if (error.fields) setFieldErrors(error.fields);
        setFormError(error.fields ? null : error.message);
      } else {
        setFormError('Something went wrong. Please try again.');
      }
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <form noValidate onSubmit={handleSubmit} className="grid gap-4">
      {formError ? (
        <p
          role="alert"
          className="border border-destructive/40 bg-destructive/5 px-3 py-2 font-mono text-xs text-destructive"
        >
          {formError}
        </p>
      ) : null}

      <AuthField
        id="email"
        label="Email"
        type="email"
        autoComplete="email"
        value={values.email}
        onChange={(e) => update('email', e.target.value)}
        error={fieldErrors.email}
      />
      <AuthField
        id="password"
        label="Password"
        type="password"
        autoComplete="current-password"
        value={values.password}
        onChange={(e) => update('password', e.target.value)}
        error={fieldErrors.password}
      />

      <Button
        type="submit"
        size="lg"
        disabled={submitting}
        className="mt-2 h-11 rounded-none bg-ink font-mono text-sm tracking-widest text-paper uppercase hover:bg-orange"
      >
        {submitting ? 'Signing in…' : 'Sign in'}
      </Button>
    </form>
  );
}
