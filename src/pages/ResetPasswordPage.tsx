import { useEffect, useState, type FormEvent } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { verifyPasswordResetCode, confirmPasswordReset } from 'firebase/auth';
import { Eye, EyeOff, Loader2, CheckCircle2, AlertCircle, KeyRound } from 'lucide-react';
import { AuthShell } from '../components/AuthShell';
import { PageMeta } from '../components/PageMeta';
import { auth, isFirebaseConfigured } from '../lib/firebase';
import { getFirebaseErrorMessage } from '../lib/validation';

export function ResetPasswordPage() {
  const [searchParams] = useSearchParams();
  const oobCode = searchParams.get('oobCode') || '';

  const [verifying, setVerifying] = useState(Boolean(oobCode && isFirebaseConfigured));
  const [targetEmail, setTargetEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirm, setConfirm] = useState('');
  const [showPass, setShowPass] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [done, setDone] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!oobCode || !auth || !isFirebaseConfigured) {
      setVerifying(false);
      return;
    }
    verifyPasswordResetCode(auth, oobCode)
      .then((email) => setTargetEmail(email))
      .catch((err) => setError(getFirebaseErrorMessage(err)))
      .finally(() => setVerifying(false));
  }, [oobCode]);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError('');

    if (password.length < 8 || !/[A-Za-z]/.test(password) || !/[0-9]/.test(password)) {
      setError('Password must be at least 8 characters and include letters and numbers.');
      return;
    }
    if (password !== confirm) {
      setError('Passwords do not match.');
      return;
    }
    if (!auth || !oobCode) {
      setError('Invalid or missing reset code. Please request a new reset email.');
      return;
    }

    setSubmitting(true);
    try {
      await confirmPasswordReset(auth, oobCode, password);
      setDone(true);
    } catch (err) {
      setError(getFirebaseErrorMessage(err));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <>
      <PageMeta
        title="Reset Password — RIKZEN TECHNOLOGY"
        description="Set a new password for your RIKZEN TECHNOLOGY account."
      />
      <AuthShell
        title="Reset Password"
        subtitle={
          targetEmail
            ? `Choose a new strong password for ${targetEmail}.`
            : 'Set a new secure password using the link from your email.'
        }
        footer={
          <Link to="/login" className="font-semibold text-[#398BFA] hover:underline">
            Return to Login
          </Link>
        }
      >
        {verifying ? (
          <div className="py-8 flex flex-col items-center gap-3 text-sm text-[#5A6B85] dark:text-slate-300">
            <Loader2 className="w-6 h-6 animate-spin text-[#398BFA]" />
            Verifying reset link...
          </div>
        ) : done ? (
          <div className="text-center space-y-4 py-2">
            <div className="w-12 h-12 rounded-2xl bg-emerald-100 dark:bg-emerald-950/60 text-emerald-600 mx-auto flex items-center justify-center">
              <CheckCircle2 className="w-6 h-6" />
            </div>
            <p className="text-sm text-[#263449] dark:text-slate-200 font-medium">
              Your password has been updated successfully. You can now sign in with your new password.
            </p>
            <Link
              to="/login"
              className="inline-flex items-center justify-center px-6 py-3 rounded-2xl bg-[#398BFA] hover:bg-[#256EE0] text-white font-semibold text-sm transition-colors"
            >
              Continue to Login
            </Link>
          </div>
        ) : !oobCode ? (
          <div className="space-y-4 text-center text-sm text-[#5A6B85] dark:text-slate-300">
            <p>
              This page is used when opening a password reset link sent from Firebase. Request a reset link first if you haven&apos;t received one.
            </p>
            <Link
              to="/forgot-password"
              className="inline-flex items-center justify-center px-5 py-2.5 rounded-xl bg-[#398BFA] text-white font-semibold text-sm"
            >
              Request Reset Email
            </Link>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-4">
            {error && (
              <div
                role="alert"
                className="p-3.5 rounded-2xl bg-rose-50 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-700/50 text-rose-800 dark:text-rose-200 text-xs sm:text-sm flex items-start gap-2.5"
              >
                <AlertCircle className="w-4 h-4 shrink-0 mt-0.5 text-rose-600" />
                <span>{error}</span>
              </div>
            )}

            <div>
              <label htmlFor="rp-new" className="block text-xs font-semibold text-[#172B4D] dark:text-slate-200 mb-1.5">
                New Password
              </label>
              <div className="relative">
                <input
                  id="rp-new"
                  type={showPass ? 'text' : 'password'}
                  autoComplete="new-password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Min 8 chars, letters + numbers"
                  className="w-full px-4 py-3 pr-11 rounded-xl bg-white dark:bg-[#0f1a2e] border border-[#172B4D]/12 dark:border-white/15 text-sm text-[#172B4D] dark:text-white focus:border-[#398BFA] focus:outline-none focus:ring-2 focus:ring-[#398BFA]/20"
                />
                <button
                  type="button"
                  onClick={() => setShowPass((p) => !p)}
                  aria-label={showPass ? 'Hide password' : 'Show password'}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-[#398BFA] p-1 cursor-pointer"
                >
                  {showPass ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>

            <div>
              <label htmlFor="rp-confirm" className="block text-xs font-semibold text-[#172B4D] dark:text-slate-200 mb-1.5">
                Confirm New Password
              </label>
              <input
                id="rp-confirm"
                type="password"
                autoComplete="new-password"
                required
                value={confirm}
                onChange={(e) => setConfirm(e.target.value)}
                placeholder="Re-enter new password"
                className="w-full px-4 py-3 rounded-xl bg-white dark:bg-[#0f1a2e] border border-[#172B4D]/12 dark:border-white/15 text-sm text-[#172B4D] dark:text-white focus:border-[#398BFA] focus:outline-none focus:ring-2 focus:ring-[#398BFA]/20"
              />
            </div>

            <button
              type="submit"
              disabled={submitting || !targetEmail}
              className="w-full inline-flex items-center justify-center gap-2 py-3.5 rounded-2xl bg-[#398BFA] hover:bg-[#256EE0] disabled:opacity-60 text-white font-semibold text-sm shadow-lg shadow-[#398BFA]/25 transition-all cursor-pointer"
            >
              {submitting ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  Updating...
                </>
              ) : (
                <>
                  <KeyRound className="w-4 h-4" />
                  Update Password
                </>
              )}
            </button>
          </form>
        )}
      </AuthShell>
    </>
  );
}
