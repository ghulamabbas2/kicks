// Route guard for the admin area. Waits for the session check, then sends signed-out
// visitors to login and non-admins home. This only controls what UI renders — every
// admin action is authorized again on the server (see docs/admin.md).
import { Navigate, Outlet } from 'react-router';

import { useAuth } from '@/features/auth/use-auth';

export function RequireAdmin(): React.JSX.Element {
  const { user, loading } = useAuth();

  if (loading) {
    return (
      <p className="mx-auto max-w-6xl px-4 py-24 text-center font-mono text-sm text-concrete">
        Checking access…
      </p>
    );
  }

  if (!user) {
    return <Navigate to="/login" replace />;
  }

  if (user.role !== 'admin') {
    return <Navigate to="/" replace />;
  }

  return <Outlet />;
}
