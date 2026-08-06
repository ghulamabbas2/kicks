import { Link, Navigate } from 'react-router';

import { AuthCard } from '@/features/auth/auth-card';
import { LoginForm } from '@/features/auth/login-form';
import { useAuth } from '@/features/auth/use-auth';

export function LoginPage(): React.JSX.Element {
  const { user, loading } = useAuth();

  if (!loading && user) {
    return <Navigate to="/" replace />;
  }

  return (
    <section className="mx-auto flex max-w-md flex-col px-4 py-16 sm:py-24">
      <p className="mb-4 font-mono text-xs tracking-widest text-concrete uppercase">
        Kicks Club <span aria-hidden="true">/</span> Members
      </p>

      <AuthCard
        eyebrow="Access"
        formCode="Form · LG-01"
        title={
          <>
            Welcome <span className="text-orange">back</span>
          </>
        }
      >
        <LoginForm />
      </AuthCard>

      <p className="mt-5 font-mono text-xs tracking-wide text-concrete">
        New to Kicks?{' '}
        <Link
          to="/signup"
          className="text-ink underline-offset-4 hover:text-orange hover:underline"
        >
          Create an account →
        </Link>
      </p>
    </section>
  );
}
