import { useState, type FormEvent } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  Eye,
  EyeOff,
  Loader2,
  AlertCircle,
  UserPlus,
  MessageCircle,
  User,
  Mail,
  Lock,
  Phone,
} from 'lucide-react';
import { AuthShell } from '../components/AuthShell';
import { GoogleSignInButton } from '../components/GoogleSignInButton';
import { PageMeta } from '../components/PageMeta';
import { useAuth } from '../context/AuthContext';
import {
  signupSchema,
  getPasswordStrength,
  getFirebaseErrorMessage,
} from '../lib/validation';

export function SignupPage() {
  const { signup, loginWithGoogle, isConfigured } = useAuth();
  const navigate = useNavigate();

  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [whatsappNumber, setWhatsappNumber] = useState('');
  const [whatsappConsent, setWhatsappConsent] = useState(false);
  const [acceptedTerms, setAcceptedTerms] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);

  const [submitting, setSubmitting] = useState(false);
  const [googleLoading, setGoogleLoading] = useState(false);
  const [error, setError] = useState('');

  const handleGoogleSignup = async () => {
    setError('');
    setGoogleLoading(true);
    try {
      await loginWithGoogle();
      navigate('/dashboard', { replace: true });
    } catch (err) {
      setError(getFirebaseErrorMessage(err));
    } finally {
      setGoogleLoading(false);
    }
  };

  const strength = getPasswordStrength(password);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError('');

    const parsed = signupSchema.safeParse({
      fullName,
      email,
      password,
      confirmPassword,
      whatsappNumber,
      whatsappConsent,
      acceptedTerms,
    });

    if (!parsed.success) {
      setError(parsed.error.issues[0]?.message || 'Please check the form fields.');
      return;
    }

    setSubmitting(true);
    try {
      await signup({
        fullName: parsed.data.fullName,
        email: parsed.data.email,
        password: parsed.data.password,
        whatsappNumber: parsed.data.whatsappNumber,
        whatsappConsent: parsed.data.whatsappConsent,
        acceptedTerms: true,
      });
      navigate('/verify-email', { replace: true });
    } catch (err) {
      setError(getFirebaseErrorMessage(err));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <>
      <PageMeta
        title="Create Account — RIKZEN TECHNOLOGY"
        description="Create your free RIKZEN TECHNOLOGY account to track project enquiries and manage your profile."
      />
      <AuthShell
        showModeTabs
        title="Create your account"
        subtitle="Get started in under a minute to track enquiries and connect with our team."
        footer={
          <span>
            Already have an account?{' '}
            <Link to="/login" className="font-semibold text-[#398BFA] hover:underline">
              Sign in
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

        <div className="space-y-3.5">
          <GoogleSignInButton
            onClick={handleGoogleSignup}
            loading={googleLoading}
            disabled={!isConfigured || submitting}
            label="Sign up with Google (Gmail)"
          />
          <div className="flex items-center gap-3 text-[11px] font-medium text-[#5A6B85] dark:text-slate-400">
            <span className="h-px flex-1 bg-[#172B4D]/10 dark:bg-white/10" />
            <span>or create with email</span>
            <span className="h-px flex-1 bg-[#172B4D]/10 dark:bg-white/10" />
          </div>
        </div>

        <form onSubmit={handleSubmit} className="space-y-3.5" noValidate>
          <div>
            <label htmlFor="su-name" className="block text-xs font-semibold text-[#172B4D] dark:text-slate-200 mb-1.5">
              Full Name <span className="text-rose-500">*</span>
            </label>
            <div className="relative">
              <User className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                id="su-name"
                type="text"
                autoComplete="name"
                required
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                placeholder="Your full name"
                className="input-premium pl-10 pr-4 py-2.5 text-sm"
              />
            </div>
          </div>

          <div>
            <label htmlFor="su-email" className="block text-xs font-semibold text-[#172B4D] dark:text-slate-200 mb-1.5">
              Email Address <span className="text-rose-500">*</span>
            </label>
            <div className="relative">
              <Mail className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                id="su-email"
                type="email"
                autoComplete="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@company.com"
                className="input-premium pl-10 pr-4 py-2.5 text-sm"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label htmlFor="su-password" className="block text-xs font-semibold text-[#172B4D] dark:text-slate-200 mb-1.5">
                Password <span className="text-rose-500">*</span>
              </label>
              <div className="relative">
                <Lock className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  id="su-password"
                  type={showPassword ? 'text' : 'password'}
                  autoComplete="new-password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="8+ chars (A-z, 0-9)"
                  className="input-premium pl-9 pr-9 py-2.5 text-sm"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((p) => !p)}
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-[#398BFA] p-1 cursor-pointer"
                >
                  {showPassword ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
                </button>
              </div>
            </div>

            <div>
              <label htmlFor="su-confirm" className="block text-xs font-semibold text-[#172B4D] dark:text-slate-200 mb-1.5">
                Confirm <span className="text-rose-500">*</span>
              </label>
              <div className="relative">
                <Lock className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  id="su-confirm"
                  type={showConfirm ? 'text' : 'password'}
                  autoComplete="new-password"
                  required
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  placeholder="Re-enter"
                  className="input-premium pl-9 pr-9 py-2.5 text-sm"
                />
                <button
                  type="button"
                  onClick={() => setShowConfirm((p) => !p)}
                  aria-label={showConfirm ? 'Hide confirm password' : 'Show confirm password'}
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-[#398BFA] p-1 cursor-pointer"
                >
                  {showConfirm ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
                </button>
              </div>
            </div>
          </div>

          {password.length > 0 && (
            <div className="space-y-1 px-0.5">
              <div className="h-1.5 w-full rounded-full bg-slate-200 dark:bg-white/10 overflow-hidden">
                <div
                  className={`h-full transition-all duration-300 ${strength.color}`}
                  style={{ width: `${strength.score}%` }}
                />
              </div>
              <p className="text-[11px] text-[#5A6B85] dark:text-slate-400">
                Password strength: <span className="font-semibold text-[#172B4D] dark:text-white">{strength.label}</span>
              </p>
            </div>
          )}

          <div>
            <label htmlFor="su-whatsapp" className="block text-xs font-semibold text-[#172B4D] dark:text-slate-200 mb-1.5">
              WhatsApp Number <span className="text-slate-400 font-normal">(Optional)</span>
            </label>
            <div className="relative">
              <Phone className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                id="su-whatsapp"
                type="tel"
                autoComplete="tel"
                value={whatsappNumber}
                onChange={(e) => setWhatsappNumber(e.target.value)}
                placeholder="+91 9876543210"
                className="input-premium pl-10 pr-4 py-2.5 text-sm"
              />
            </div>
          </div>

          {/* Separate WhatsApp Notifications Consent Checkbox */}
          <label className="flex items-start gap-2.5 p-3 rounded-2xl bg-[#F1F7FF]/90 dark:bg-white/[0.04] border border-[#398BFA]/15 text-[11.5px] text-[#263449] dark:text-slate-300 cursor-pointer select-none">
            <input
              type="checkbox"
              checked={whatsappConsent}
              onChange={(e) => setWhatsappConsent(e.target.checked)}
              className="w-4 h-4 mt-0.5 rounded accent-[#25D366] shrink-0"
            />
            <span className="leading-relaxed">
              <span className="inline-flex items-center gap-1 font-semibold text-[#172B4D] dark:text-white">
                <MessageCircle className="w-3.5 h-3.5 text-[#25D366]" />
                Optional WhatsApp Welcome Alert
              </span>
              <br />
              I consent to receive a welcome message after verified signup (when official Cloud API is enabled).
            </span>
          </label>

          {/* Accept Terms Checkbox */}
          <label className="flex items-start gap-2.5 text-xs text-[#263449] dark:text-slate-300 cursor-pointer select-none">
            <input
              type="checkbox"
              required
              checked={acceptedTerms}
              onChange={(e) => setAcceptedTerms(e.target.checked)}
              className="w-4 h-4 mt-0.5 rounded accent-[#398BFA] shrink-0"
            />
            <span className="leading-relaxed">
              I agree to the{' '}
              <Link to="/terms" target="_blank" className="text-[#398BFA] font-semibold hover:underline">
                Terms &amp; Conditions
              </Link>{' '}
              and{' '}
              <Link to="/privacy-policy" target="_blank" className="text-[#398BFA] font-semibold hover:underline">
                Privacy Policy
              </Link>
              .
            </span>
          </label>

          <button
            type="submit"
            disabled={submitting || !isConfigured}
            className="btn-premium w-full inline-flex items-center justify-center gap-2 py-3.5 rounded-2xl disabled:opacity-55 disabled:pointer-events-none text-white font-semibold text-sm cursor-pointer"
          >
            {submitting ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" />
                Creating Account...
              </>
            ) : (
              <>
                <UserPlus className="w-4 h-4" />
                Create Account
              </>
            )}
          </button>
        </form>
      </AuthShell>
    </>
  );
}
