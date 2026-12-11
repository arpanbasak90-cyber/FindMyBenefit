import { Navigate, Outlet, useLocation } from 'react-router-dom';
import { useAuth } from '@/context/AuthContext';
import { useOnboarding } from '@/context/OnboardingContext';

function AuthGuardLoading() {
  return (
    <div
      role="status"
      aria-live="polite"
      className="min-h-screen bg-light-surface flex flex-col items-center justify-center p-gutter-lg gap-gutter-md"
    >
      <div className="w-10 h-10 rounded-full border-2 border-light-outline-variant border-t-light-primary animate-spin" />
      <p className="font-label text-label-md text-brand-navy">Verifying session...</p>
    </div>
  );
}

/**
 * Redirects authenticated users away from login/register screens.
 * Unfinished onboarding resumes at the last saved onboarding step.
 */
export function PublicOnlyGuard() {
  const { isAuthenticated, isBootstrapping, user } = useAuth();
  const { lastStepPath } = useOnboarding();

  if (isBootstrapping) return <AuthGuardLoading />;

  if (isAuthenticated && user) {
    if (user.role === 'admin') {
      return <Navigate to="/admin" replace />;
    }
    if (!user.onboardingCompleted) {
      return <Navigate to={lastStepPath || '/onboarding/personal'} replace />;
    }
    return <Navigate to="/dashboard" replace />;
  }
  return <Outlet />;
}

/**
 * Requires an active authenticated backend session to enter user routes.
 * Incomplete onboarding is directed to the saved onboarding step.
 */
export function AuthGuard() {
  const { isAuthenticated, isBootstrapping, user } = useAuth();
  const { lastStepPath } = useOnboarding();
  const location = useLocation();

  if (isBootstrapping) return <AuthGuardLoading />;

  if (!isAuthenticated) {
    return <Navigate to="/login" state={{ from: location }} replace />;
  }
  if (user && user.role !== 'admin' && !user.onboardingCompleted) {
    return <Navigate to={lastStepPath || '/onboarding/personal'} replace />;
  }
  return <Outlet />;
}

/**
 * Ensures only authenticated users can access onboarding steps.
 */
export function OnboardingGuard() {
  const { isAuthenticated, isBootstrapping } = useAuth();
  const location = useLocation();

  if (isBootstrapping) return <AuthGuardLoading />;

  if (!isAuthenticated) {
    return <Navigate to="/register" state={{ from: location }} replace />;
  }
  return <Outlet />;
}

/**
 * Restricts /admin to authenticated users with server-verified role === 'admin'.
 */
export function AdminGuard() {
  const { isAuthenticated, isBootstrapping, user } = useAuth();
  const location = useLocation();

  if (isBootstrapping) return <AuthGuardLoading />;

  if (!isAuthenticated) {
    return <Navigate to="/login" state={{ from: location }} replace />;
  }
  if (user?.role !== 'admin') {
    return <Navigate to="/dashboard" replace />;
  }
  return <Outlet />;
}
