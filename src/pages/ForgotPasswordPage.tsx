import { useState, type FormEvent } from 'react';
import { Link } from 'react-router-dom';
import { Mail, Loader2, CheckCircle2, AlertCircle } from 'lucide-react';
import { AuthShell } from '../components/AuthShell';
import { PageMeta } from '../components/PageMeta';
import { useAuth } from '../context/AuthContext';
import { getFirebaseErrorMessage } from '../lib/validation';

export function ForgotPasswordPage() {
  const { sendResetEmail, isConfigured } = useAuth();
  const [email, setEmail] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [sent, setSent] = useState(false);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError('');
    setSent(false);

    if (!email.trim()) {
      setError('Please enter your email address.');
      return;
    }

    setSubmitting(true);
    try {
      await sendResetEmail(email);
      setSent(true);
    } catch (err) {
      setError(getFirebaseErrorMessage(err));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <>
      <PageMeta
        title="Forgot Password — RIKZEN TECHNOLOGY"
        description="Reset your RIKZEN TECHNOLOGY account password securely using Firebase email reset."
      />
      <AuthShell
        title="Forgot Password"
        subtitle="Enter your account email and we will send a secure Firebase password reset link."
        footer={
          <span>
            Remembered your password?{' '}
            <Link to="/login" className="font-semibold text-[#398BFA] hover:underline">
              Back to Login
            </Link>
          </span>
        }
      >
        {sent && (
          <div
            role="status"
            className="p-4 rounded-2xl bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-700/50 text-emerald-900 dark:text-emerald-100 text-xs sm:text-sm flex items-start gap-2.5"
          >
            <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0 mt-0.5" />
            <div>
              <p className="font-semibold">Reset email sent!</p>
              <p className="mt-1 opacity-90">
                If an account exists for <strong>{email}</strong>, check your inbox (and spam folder) for the reset link.
              </p>
            </div>
          </div>
        )}

        {error && (
          <div
            role="alert"
            className="p-3.5 rounded-2xl bg-rose-50 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-700/50 text-rose-800 dark:text-rose-200 text-xs sm:text-sm flex items-start gap-2.5"
          >
            <AlertCircle className="w-4 h-4 shrink-0 mt-0.5 text-rose-600" />
            <span>{error}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label htmlFor="fp-email" className="block text-xs font-semibold text-[#172B4D] dark:text-slate-200 mb-1.5">
              Registered Email Address
            </label>
            <input
              id="fp-email"
              type="email"
              autoComplete="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="you@example.com"
              className="w-full px-4 py-3 rounded-xl bg-white dark:bg-[#0f1a2e] border border-[#172B4D]/12 dark:border-white/15 text-sm text-[#172B4D] dark:text-white focus:border-[#398BFA] focus:outline-none focus:ring-2 focus:ring-[#398BFA]/20"
            />
          </div>

          <button
            type="submit"
            disabled={submitting || !isConfigured}
            className="w-full inline-flex items-center justify-center gap-2 py-3.5 rounded-2xl bg-[#398BFA] hover:bg-[#256EE0] disabled:opacity-60 text-white font-semibold text-sm shadow-lg shadow-[#398BFA]/25 transition-all cursor-pointer"
          >
            {submitting ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" />
                Sending Link...
              </>
            ) : (
              <>
                <Mail className="w-4 h-4" />
                Send Reset Link
              </>
            )}
          </button>
        </form>
      </AuthShell>
    </>
  );
}
