import { useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { applyActionCode } from 'firebase/auth';
import {
  MailCheck,
  RefreshCw,
  Send,
  CheckCircle2,
  AlertCircle,
  Loader2,
  MessageCircle,
  ArrowRight,
} from 'lucide-react';
import { AuthShell } from '../components/AuthShell';
import { PageMeta } from '../components/PageMeta';
import { useAuth } from '../context/AuthContext';
import { useSiteData } from '../context/SiteDataContext';
import { auth } from '../lib/firebase';
import { buildWelcomeMessage } from '../lib/constants';
import { buildWaMeUrl, getFirebaseErrorMessage, normalizeWhatsAppDigits } from '../lib/validation';

export function VerifyEmailPage() {
  const [searchParams] = useSearchParams();
  const oobCode = searchParams.get('oobCode') || '';
  const { user, profile, resendVerification, refreshUser } = useAuth();
  const { settings } = useSiteData();

  const [checking, setChecking] = useState(false);
  const [resending, setResending] = useState(false);
  const [notice, setNotice] = useState('');
  const [error, setError] = useState('');

  // Support clicking Firebase verification links routed to /verify-email?oobCode=...
  useEffect(() => {
    if (!oobCode || !auth) return;
    setChecking(true);
    applyActionCode(auth, oobCode)
      .then(async () => {
        setNotice('Email verified successfully! Welcome to RIKZEN TECHNOLOGY.');
        await refreshUser();
      })
      .catch((err) => setError(getFirebaseErrorMessage(err)))
      .finally(() => setChecking(false));
  }, [oobCode, refreshUser]);

  const handleResend = async () => {
    setError('');
    setNotice('');
    setResending(true);
    try {
      await resendVerification();
      setNotice('A fresh verification email has been sent. Please check your inbox and spam folder.');
    } catch (err) {
      setError(getFirebaseErrorMessage(err));
    } finally {
      setResending(false);
    }
  };

  const handleCheckStatus = async () => {
    setError('');
    setNotice('');
    setChecking(true);
    try {
      await refreshUser();
      if (auth?.currentUser?.emailVerified) {
        setNotice('Your email is verified! You now have full access.');
      } else {
        setNotice('Still awaiting verification. Click the link in your inbox, then check again.');
      }
    } catch (err) {
      setError(getFirebaseErrorMessage(err));
    } finally {
      setChecking(false);
    }
  };

  const welcomeMessage = buildWelcomeMessage(
    profile?.fullName || user?.displayName || 'Friend',
    import.meta.env.VITE_PUBLIC_SITE_URL?.trim() || window.location.origin
  );

  // Free wa.me fallback (clearly notes user must tap Send!)
  const waTargetDigits =
    normalizeWhatsAppDigits(settings.socialLinks.whatsapp) ||
    normalizeWhatsAppDigits(profile?.whatsappNumber);

  return (
    <>
      <PageMeta
        title="Verify Email — RIKZEN TECHNOLOGY"
        description="Verify your email address to activate your RIKZEN TECHNOLOGY account."
      />
      <AuthShell
        title={user?.emailVerified ? 'Email Verified!' : 'Verify Your Email'}
        subtitle={
          user?.emailVerified
            ? 'Thank you for verifying your account with RIKZEN TECHNOLOGY.'
            : `We sent a verification link to ${user?.email || 'your email address'}. Please verify to unlock full access.`
        }
        footer={
          <Link to="/dashboard" className="font-semibold text-[#398BFA] hover:underline">
            Go to Dashboard
          </Link>
        }
      >
        <div className="space-y-4">
          {notice && (
            <div
              role="status"
              className="p-3.5 rounded-2xl bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-700/50 text-emerald-900 dark:text-emerald-100 text-xs sm:text-sm flex items-start gap-2.5"
            >
              <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5 text-emerald-600" />
              <span>{notice}</span>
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

          <div className="flex justify-center py-2">
            <div
              className={`w-16 h-16 rounded-3xl flex items-center justify-center ${
                user?.emailVerified
                  ? 'bg-emerald-100 dark:bg-emerald-900/40 text-emerald-600 dark:text-[#A7E8D0]'
                  : 'bg-[#F1F7FF] dark:bg-[#398BFA]/15 text-[#398BFA]'
              }`}
            >
              <MailCheck className="w-8 h-8" />
            </div>
          </div>

          {!user ? (
            <Link
              to="/login"
              className="w-full inline-flex items-center justify-center gap-2 py-3 rounded-2xl bg-[#398BFA] hover:bg-[#256EE0] text-white font-semibold text-sm"
            >
              Sign In to Continue <ArrowRight className="w-4 h-4" />
            </Link>
          ) : user.emailVerified ? (
            <div className="space-y-3">
              <Link
                to="/dashboard"
                className="w-full inline-flex items-center justify-center gap-2 py-3.5 rounded-2xl bg-[#398BFA] hover:bg-[#256EE0] text-white font-semibold text-sm shadow-md"
              >
                Open My Dashboard <ArrowRight className="w-4 h-4" />
              </Link>
            </div>
          ) : (
            <div className="space-y-3">
              <button
                type="button"
                onClick={handleCheckStatus}
                disabled={checking}
                className="w-full inline-flex items-center justify-center gap-2 py-3.5 rounded-2xl bg-[#398BFA] hover:bg-[#256EE0] disabled:opacity-60 text-white font-semibold text-sm cursor-pointer"
              >
                {checking ? (
                  <Loader2 className="w-4 h-4 animate-spin" />
                ) : (
                  <RefreshCw className="w-4 h-4" />
                )}
                I&apos;ve Verified — Refresh Status
              </button>

              <button
                type="button"
                onClick={handleResend}
                disabled={resending}
                className="w-full inline-flex items-center justify-center gap-2 py-3 rounded-2xl border border-[#172B4D]/15 dark:border-white/20 text-[#172B4D] dark:text-white hover:bg-[#F1F7FF] dark:hover:bg-white/10 font-semibold text-sm cursor-pointer"
              >
                {resending ? <Loader2 className="w-4 h-4 animate-spin" /> : <Send className="w-4 h-4" />}
                Resend Verification Email
              </button>
            </div>
          )}

          {/* Free Optional WhatsApp Welcome Button (wa.me fallback) */}
          {user && (
            <div className="pt-4 border-t border-[#172B4D]/8 dark:border-white/10 space-y-2">
              <a
                href={buildWaMeUrl(waTargetDigits, welcomeMessage)}
                target="_blank"
                rel="noopener noreferrer"
                className="w-full inline-flex items-center justify-center gap-2 py-3 rounded-2xl bg-[#25D366]/15 hover:bg-[#25D366] text-[#146c37] dark:text-[#7df2a8] hover:text-white font-semibold text-xs sm:text-sm transition-colors"
              >
                <MessageCircle className="w-4 h-4" />
                Open Welcome Message in WhatsApp (Free)
              </a>
              <p className="text-[11px] text-center text-[#5A6B85] dark:text-slate-400 leading-relaxed">
                This free <code className="font-mono">wa.me</code> option opens WhatsApp with a pre-filled welcome message—you must press <strong>Send</strong>. Automatic server-sent WhatsApp messages use the official Meta WhatsApp Cloud API when configured by the admin.
              </p>
            </div>
          )}
        </div>
      </AuthShell>
    </>
  );
}
