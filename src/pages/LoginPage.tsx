import { useState, type FormEvent } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { Eye, EyeOff, Loader2, AlertCircle, LogIn, Mail, Lock, ArrowRight } from 'lucide-react';
import { AuthShell } from '../components/AuthShell';
import { GoogleSignInButton } from '../components/GoogleSignInButton';
import { PageMeta } from '../components/PageMeta';
import { useAuth } from '../context/AuthContext';
import { loginSchema, getFirebaseErrorMessage } from '../lib/validation';

export function LoginPage() {
  const { login, loginWithGoogle, isConfigured } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const from = (location.state as { from?: string })?.from || '/dashboard';

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [rememberMe, setRememberMe] = useState(true);
  const [showPassword, setShowPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [googleLoading, setGoogleLoading] = useState(false);
  const [error, setError] = useState('');

  const handleGoogleLogin = async () => {
    setError('');
    setGoogleLoading(true);
    try {
      await loginWithGoogle();
      navigate(from, { replace: true });
    } catch (err) {
      setError(getFirebaseErrorMessage(err));
    } finally {
      setGoogleLoading(false);
    }
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError('');

    const parsed = loginSchema.safeParse({ email, password, rememberMe });
    if (!parsed.success) {
      setError(parsed.error.issues[0]?.message || 'Please check your credentials.');
      return;
    }

    setSubmitting(true);
    try {
      await login(parsed.data.email, parsed.data.password, parsed.data.rememberMe);
      navigate(from, { replace: true });
    } catch (err) {
      setError(getFirebaseErrorMessage(err));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <>
      <PageMeta
        title="Login — RIKZEN TECHNOLOGY"
        description="Sign in to your RIKZEN TECHNOLOGY account to manage your profile and project enquiries."
      />
      <AuthShell
        showModeTabs
        title="Welcome back"
        subtitle="Sign in with your email and password to continue to your dashboard."
        footer={
          <span>
            New to RIKZEN TECHNOLOGY?{' '}
            <Link to="/signup" className="font-semibold text-[#398BFA] hover:underline">
              Create an account
            </Link>
          </span>
        }
      >
        {error && (
          <div
            role="alert"
            className="p-3.5 rounded-2xl bg-rose-50 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-700/50 text-rose-800 dark:text-rose-200 text-xs sm:text-sm flex items-start gap-2.5"
          >
            <AlertCircle className="w-4 h-4 shrink-0 mt-0.5 text-rose-600" />
            <span>{error}</span>
          </div>
        )}

        <div className="space-y-4">
          <GoogleSignInButton
            onClick={handleGoogleLogin}
            loading={googleLoading}
            disabled={!isConfigured || submitting}
            label="Continue with Google (Gmail)"
          />
          <div className="flex items-center gap-3 text-[11px] font-medium text-[#5A6B85] dark:text-slate-400">
            <span className="h-px flex-1 bg-[#172B4D]/10 dark:bg-white/10" />
            <span>or sign in with email</span>
            <span className="h-px flex-1 bg-[#172B4D]/10 dark:bg-white/10" />
          </div>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4" noValidate>
          <div>
            <label htmlFor="login-email" className="block text-xs font-semibold text-[#172B4D] dark:text-slate-200 mb-1.5">
              Email address
            </label>
            <div className="relative">
              <Mail className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                id="login-email"
                type="email"
                autoComplete="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@company.com"
                className="input-premium pl-10 pr-4 py-3 text-sm"
              />
            </div>
          </div>

          <div>
            <div className="flex items-center justify-between mb-1.5">
              <label htmlFor="login-password" className="block text-xs font-semibold text-[#172B4D] dark:text-slate-200">
                Password
              </label>
              <Link
                to="/forgot-password"
                className="text-xs font-semibold text-[#398BFA] hover:text-[#1F6FEB] hover:underline"
              >
                Forgot password?
              </Link>
            </div>
            <div className="relative">
              <Lock className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                id="login-password"
                type={showPassword ? 'text' : 'password'}
                autoComplete="current-password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Enter your password"
                className="input-premium pl-10 pr-11 py-3 text-sm"
              />
              <button
                type="button"
                onClick={() => setShowPassword((p) => !p)}
                aria-label={showPassword ? 'Hide password' : 'Show password'}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-[#398BFA] p-1 cursor-pointer transition-colors"
              >
                {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            </div>
          </div>

          <label className="flex items-center gap-2.5 text-xs sm:text-sm text-[#263449] dark:text-slate-300 cursor-pointer select-none pt-0.5">
            <input
              type="checkbox"
              checked={rememberMe}
              onChange={(e) => setRememberMe(e.target.checked)}
              className="w-4 h-4 rounded accent-[#398BFA]"
            />
            Keep me signed in on this device
          </label>

          <button
            type="submit"
            disabled={submitting || !isConfigured}
            className="btn-premium w-full inline-flex items-center justify-center gap-2 py-3.5 rounded-2xl disabled:opacity-55 disabled:pointer-events-none text-white font-semibold text-sm cursor-pointer"
          >
            {submitting ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" />
                Signing In...
              </>
            ) : (
              <>
                <LogIn className="w-4 h-4" />
                Sign In
                <ArrowRight className="w-4 h-4" />
              </>
            )}
          </button>
        </form>
      </AuthShell>
    </>
  );
}
