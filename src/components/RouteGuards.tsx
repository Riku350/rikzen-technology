import { type ReactNode } from 'react';
import { Navigate, useLocation, Link } from 'react-router-dom';
import { Loader2, ShieldAlert, ArrowLeft } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { RikzenLogo } from './RikzenLogo';
import { AUTHORIZED_ADMIN_EMAIL } from '../lib/constants';

export function ProtectedRoute({ children }: { children: ReactNode }) {
  const { user, loading } = useAuth();
  const location = useLocation();

  if (loading) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center gap-3 bg-[#F1F7FF] dark:bg-[#0b1220]">
        <Loader2 className="w-7 h-7 animate-spin text-[#398BFA]" />
        <p className="text-sm font-medium text-[#5A6B85] dark:text-slate-300">
          Verifying session...
        </p>
      </div>
    );
  }

  if (!user) {
    return <Navigate to="/login" state={{ from: location.pathname }} replace />;
  }

  return <>{children}</>;
}

export function AdminRoute({ children }: { children: ReactNode }) {
  const { user, isAdmin, loading, adminChecking, logout } = useAuth();
  const location = useLocation();

  if (loading || adminChecking) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center gap-3 bg-[#F1F7FF] dark:bg-[#0b1220]">
        <Loader2 className="w-7 h-7 animate-spin text-[#398BFA]" />
        <p className="text-sm font-medium text-[#5A6B85] dark:text-slate-300">
          Verifying administrator authorization...
        </p>
      </div>
    );
  }

  if (!user) {
    return <Navigate to="/login" state={{ from: location.pathname }} replace />;
  }

  // Real security is enforced server-side by Firestore/Storage rules & Cloud Functions;
  // this UI gate prevents unauthorized users from seeing the admin workspace.
  if (!isAdmin) {
    return (
      <div className="min-h-screen bg-[#F1F7FF] dark:bg-[#0b1220] flex flex-col items-center justify-center px-4 py-12">
        <div className="mb-8">
          <RikzenLogo />
        </div>
        <div className="max-w-md w-full glass-card rounded-3xl p-8 text-center space-y-5">
          <div className="w-14 h-14 rounded-2xl bg-rose-100 dark:bg-rose-950/50 text-rose-600 dark:text-rose-400 mx-auto flex items-center justify-center">
            <ShieldAlert className="w-7 h-7" />
          </div>
          <div className="space-y-2">
            <h1 className="font-display text-2xl font-extrabold text-[#172B4D] dark:text-white">
              Unauthorized Access
            </h1>
            <p className="text-sm text-[#5A6B85] dark:text-slate-300 leading-relaxed">
              This admin panel is strictly restricted to the verified administrator account (<code className="font-mono text-xs">{AUTHORIZED_ADMIN_EMAIL}</code>) with an active server-side admin role.
            </p>
            <p className="text-xs text-[#5A6B85] dark:text-slate-400">
              Signed in as: <strong>{user.email}</strong>
              {!user.emailVerified && ' (Email not yet verified)'}
            </p>
          </div>

          <div className="flex flex-col sm:flex-row gap-3 pt-2">
            <Link
              to="/dashboard"
              className="flex-1 inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-[#398BFA] hover:bg-[#256EE0] text-white text-sm font-semibold transition-colors"
            >
              <ArrowLeft className="w-4 h-4" />
              My Dashboard
            </Link>
            <button
              type="button"
              onClick={() => logout()}
              className="flex-1 px-4 py-2.5 rounded-xl border border-[#172B4D]/15 dark:border-white/20 text-[#172B4D] dark:text-white text-sm font-semibold hover:bg-white/60 dark:hover:bg-white/10 transition-colors cursor-pointer"
            >
              Switch Account
            </button>
          </div>
        </div>
      </div>
    );
  }

  return <>{children}</>;
}
