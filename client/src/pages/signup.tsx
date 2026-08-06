import { Link, Navigate } from 'react-router';

import { AuthCard } from '@/features/auth/auth-card';
import { SignupForm } from '@/features/auth/signup-form';
import { useAuth } from '@/features/auth/use-auth';

export function SignupPage(): React.JSX.Element {
  const { user, loading } = useAuth();

  // Already signed in — no reason to see the form.
  if (!loading && user) {
    return <Navigate to="/" replace />;
  }

  return (
    <section className="mx-auto flex max-w-md flex-col px-4 py-16 sm:py-24">
      <p className="mb-4 font-mono text-xs tracking-widest text-concrete uppercase">
        Kicks Club <span aria-hidden="true">/</span> New member
      </p>

      <AuthCard
        eyebrow="Member intake"
        formCode="Form · SU-01"
        title={
          <>
            Join the <span className="text-orange">drop</span> list
          </>
        }
      >
        <SignupForm />
      </AuthCard>

      <p className="mt-5 font-mono text-xs tracking-wide text-concrete">
        Already have an account?{' '}
        <Link to="/login" className="text-ink underline-offset-4 hover:text-orange hover:underline">
          Sign in →
        </Link>
      </p>
    </section>
  );
}
