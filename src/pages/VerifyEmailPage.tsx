import { useEffect, useRef, useState, type ClipboardEvent, type KeyboardEvent } from 'react';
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
  KeyRound,
} from 'lucide-react';
import { AuthShell } from '../components/AuthShell';
import { PageMeta } from '../components/PageMeta';
import { useAuth } from '../context/AuthContext';
import { useSiteData } from '../context/SiteDataContext';
import { auth } from '../lib/firebase';
import { sendEmailOtpCode, verifyEmailOtpCode } from '../lib/firestore';
import { buildWelcomeMessage } from '../lib/constants';
import { buildWaMeUrl, getFirebaseErrorMessage, normalizeWhatsAppDigits } from '../lib/validation';

export function VerifyEmailPage() {
  const [searchParams] = useSearchParams();
  const oobCode = searchParams.get('oobCode') || '';
  const { user, profile, resendVerification, refreshUser } = useAuth();
  const { settings } = useSiteData();

  const [digits, setDigits] = useState<string[]>(['', '', '', '', '', '']);
  const inputRefs = useRef<Array<HTMLInputElement | null>>([]);
  const [otpSending, setOtpSending] = useState(false);
  const [otpVerifying, setOtpVerifying] = useState(false);
  const [cooldown, setCooldown] = useState(0);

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

  // Countdown timer for OTP resend
  useEffect(() => {
    if (cooldown <= 0) return;
    const timer = setTimeout(() => setCooldown((c) => Math.max(0, c - 1)), 1000);
    return () => clearTimeout(timer);
  }, [cooldown]);

  const handleDigitChange = (idx: number, val: string) => {
    const clean = val.replace(/[^\d]/g, '').slice(-1);
    setDigits((prev) => {
      const next = [...prev];
      next[idx] = clean;
      return next;
    });
    if (clean && idx < 5) {
      inputRefs.current[idx + 1]?.focus();
    }
  };

  const handleKeyDown = (idx: number, e: KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Backspace' && !digits[idx] && idx > 0) {
      inputRefs.current[idx - 1]?.focus();
    }
  };

  const handlePaste = (e: ClipboardEvent<HTMLInputElement>) => {
    e.preventDefault();
    const pasted = e.clipboardData.getData('text').replace(/[^\d]/g, '').slice(0, 6);
    if (!pasted) return;
    const next = ['', '', '', '', '', ''];
    for (let i = 0; i < pasted.length; i++) next[i] = pasted[i];
    setDigits(next);
    inputRefs.current[Math.min(pasted.length, 5)]?.focus();
  };

  const handleSendOtp = async () => {
    setError('');
    setNotice('');
    setOtpSending(true);
    try {
      const res = await sendEmailOtpCode();
      if (res.status === 'already_verified') {
        await refreshUser();
        setNotice('Your email is already verified!');
      } else {
        setCooldown(60);
        setNotice(`A 6-digit OTP has been sent to ${user?.email}. It expires in 10 minutes.`);
      }
    } catch (err) {
      setError(getFirebaseErrorMessage(err));
    } finally {
      setOtpSending(false);
    }
  };

  const handleVerifyOtp = async () => {
    const code = digits.join('');
    if (code.length !== 6) {
      setError('Please enter all 6 digits of the OTP code.');
      return;
    }
    setError('');
    setNotice('');
    setOtpVerifying(true);
    try {
      const res = await verifyEmailOtpCode(code);
      if (res.verified) {
        await refreshUser();
        setNotice(
          res.welcomeEmail === 'sent'
            ? 'Email verified! A Congratulations welcome email has been sent to your inbox.'
            : 'Email verified successfully! Welcome to RIKZEN TECHNOLOGY.'
        );
      }
    } catch (err) {
      setError(getFirebaseErrorMessage(err));
    } finally {
      setOtpVerifying(false);
    }
  };

  const handleResendLink = async () => {
    setError('');
    setNotice('');
    setResending(true);
    try {
      await resendVerification();
      setNotice('A fresh Firebase verification link has been sent to your inbox (check spam too).');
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
        setNotice('Your email is verified! Welcome to RIKZEN TECHNOLOGY.');
      } else {
        setNotice('Still awaiting verification. Verify via OTP or click the email link.');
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

  const waTargetDigits =
    normalizeWhatsAppDigits(settings.socialLinks.whatsapp) ||
    normalizeWhatsAppDigits(profile?.whatsappNumber);

  return (
    <>
      <PageMeta
        title="Verify Email — RIKZEN TECHNOLOGY"
        description="Verify your email address via 6-digit OTP or verification link."
      />
      <AuthShell
        title={user?.emailVerified ? 'Email Verified!' : 'Verify your email'}
        subtitle={
          user?.emailVerified
            ? 'Your account is verified and ready to use.'
            : `Verify ${user?.email || 'your email'} using a 6-digit OTP code or the verification link in your inbox.`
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

          {!user ? (
            <Link
              to="/login"
              className="btn-premium w-full inline-flex items-center justify-center gap-2 py-3.5 rounded-2xl text-white font-semibold text-sm"
            >
              Sign In to Continue <ArrowRight className="w-4 h-4" />
            </Link>
          ) : user.emailVerified ? (
            <div className="text-center space-y-4 py-2">
              <div className="w-16 h-16 rounded-3xl bg-emerald-100 dark:bg-emerald-900/40 text-emerald-600 dark:text-[#A7E8D0] mx-auto flex items-center justify-center">
                <MailCheck className="w-8 h-8" />
              </div>
              <Link
                to="/dashboard"
                className="btn-premium w-full inline-flex items-center justify-center gap-2 py-3.5 rounded-2xl text-white font-semibold text-sm"
              >
                Open My Dashboard <ArrowRight className="w-4 h-4" />
              </Link>
            </div>
          ) : (
            <div className="space-y-5">
              {/* 6-Digit Email OTP Section */}
              <div className="rounded-2xl p-4 bg-[#F1F7FF]/90 dark:bg-white/[0.04] border border-[#398BFA]/20 space-y-3.5">
                <div className="flex items-center justify-between gap-2">
                  <span className="inline-flex items-center gap-1.5 text-xs font-bold text-[#172B4D] dark:text-white">
                    <KeyRound className="w-3.5 h-3.5 text-[#398BFA]" />
                    6-Digit Email OTP
                  </span>
                  <button
                    type="button"
                    onClick={handleSendOtp}
                    disabled={otpSending || cooldown > 0}
                    className="text-xs font-semibold text-[#398BFA] hover:underline disabled:opacity-50 cursor-pointer"
                  >
                    {otpSending
                      ? 'Sending...'
                      : cooldown > 0
                      ? `Resend in ${cooldown}s`
                      : 'Send OTP'}
                  </button>
                </div>

                <div className="grid grid-cols-6 gap-2" onPaste={handlePaste}>
                  {digits.map((d, idx) => (
                    <input
                      key={idx}
                      ref={(el) => {
                        inputRefs.current[idx] = el;
                      }}
                      type="text"
                      inputMode="numeric"
                      maxLength={1}
                      value={d}
                      aria-label={`OTP digit ${idx + 1}`}
                      onChange={(e) => handleDigitChange(idx, e.target.value)}
                      onKeyDown={(e) => handleKeyDown(idx, e)}
                      className="input-premium h-12 text-center font-mono text-lg font-extrabold px-0"
                    />
                  ))}
                </div>

                <button
                  type="button"
                  onClick={handleVerifyOtp}
                  disabled={otpVerifying || digits.join('').length !== 6}
                  className="btn-premium w-full inline-flex items-center justify-center gap-2 py-3 rounded-xl text-white font-semibold text-sm disabled:opacity-50 cursor-pointer"
                >
                  {otpVerifying ? <Loader2 className="w-4 h-4 animate-spin" /> : <CheckCircle2 className="w-4 h-4" />}
                  Verify OTP Code
                </button>
              </div>

              <div className="flex items-center gap-3 text-[11px] font-medium text-[#5A6B85] dark:text-slate-400">
                <span className="h-px flex-1 bg-[#172B4D]/10 dark:bg-white/10" />
                <span>or verify via free email link</span>
                <span className="h-px flex-1 bg-[#172B4D]/10 dark:bg-white/10" />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                <button
                  type="button"
                  onClick={handleCheckStatus}
                  disabled={checking}
                  className="inline-flex items-center justify-center gap-1.5 py-2.5 px-3 rounded-xl bg-[#172B4D] hover:bg-[#398BFA] text-white text-xs font-semibold transition-colors cursor-pointer"
                >
                  {checking ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <RefreshCw className="w-3.5 h-3.5" />}
                  Refresh Status
                </button>
                <button
                  type="button"
                  onClick={handleResendLink}
                  disabled={resending}
                  className="inline-flex items-center justify-center gap-1.5 py-2.5 px-3 rounded-xl border border-[#172B4D]/15 dark:border-white/20 text-[#172B4D] dark:text-white hover:bg-[#F1F7FF] dark:hover:bg-white/10 text-xs font-semibold cursor-pointer"
                >
                  {resending ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Send className="w-3.5 h-3.5" />}
                  Resend Link
                </button>
              </div>
            </div>
          )}

          {/* Free Optional WhatsApp Welcome Button */}
          {user && (
            <div className="pt-4 border-t border-[#172B4D]/8 dark:border-white/10 space-y-2">
              <a
                href={buildWaMeUrl(waTargetDigits, welcomeMessage)}
                target="_blank"
                rel="noopener noreferrer"
                className="w-full inline-flex items-center justify-center gap-2 py-2.5 rounded-2xl bg-[#25D366]/14 hover:bg-[#25D366] text-[#146c37] dark:text-[#7df2a8] hover:text-white font-semibold text-xs transition-colors"
              >
                <MessageCircle className="w-4 h-4" />
                Open Welcome Message in WhatsApp (Free)
              </a>
              <p className="text-[11px] text-center text-[#5A6B85] dark:text-slate-400">
                Free <code className="font-mono">wa.me</code> opens WhatsApp pre-filled (press Send).
              </p>
            </div>
          )}
        </div>
      </AuthShell>
    </>
  );
}
