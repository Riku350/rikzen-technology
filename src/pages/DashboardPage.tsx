import { useEffect, useState, type FormEvent } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  User,
  MailCheck,
  AlertTriangle,
  Calendar,
  KeyRound,
  LogOut,
  FileText,
  Save,
  Loader2,
  CheckCircle2,
  AlertCircle,
  ShieldCheck,
  RefreshCw,
  MessageCircle,
  ArrowLeft,
  Moon,
  Sun,
} from 'lucide-react';
import { RikzenLogo } from '../components/RikzenLogo';
import { PageMeta } from '../components/PageMeta';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';
import { useSiteData } from '../context/SiteDataContext';
import { fetchUserEnquiries, updateOwnProfile } from '../lib/firestore';
import {
  profileUpdateSchema,
  changePasswordSchema,
  formatDate,
  getFirebaseErrorMessage,
  normalizeWhatsAppDigits,
  buildWaMeUrl,
} from '../lib/validation';
import { buildWelcomeMessage } from '../lib/constants';
import type { EnquiryItem } from '../types';

const STATUS_BADGE: Record<string, string> = {
  pending: 'bg-amber-100 text-amber-800 dark:bg-amber-900/40 dark:text-amber-200',
  contacted: 'bg-[#398BFA]/15 text-[#1d5ec4] dark:bg-[#398BFA]/25 dark:text-[#86b8ff]',
  completed: 'bg-emerald-100 text-emerald-800 dark:bg-emerald-900/40 dark:text-[#A7E8D0]',
};

export function DashboardPage() {
  const { user, profile, isAdmin, logout, resendVerification, refreshUser, refreshProfile, changePassword } = useAuth();
  const { isDark, toggleTheme } = useTheme();
  const { settings } = useSiteData();
  const navigate = useNavigate();

  const [enquiries, setEnquiries] = useState<EnquiryItem[]>([]);
  const [loadingEnquiries, setLoadingEnquiries] = useState(true);

  // Profile form state
  const [fullName, setFullName] = useState('');
  const [whatsappNumber, setWhatsappNumber] = useState('');
  const [whatsappConsent, setWhatsappConsent] = useState(false);
  const [savingProfile, setSavingProfile] = useState(false);
  const [profileMsg, setProfileMsg] = useState<{ type: 'ok' | 'err'; text: string } | null>(null);

  // Password form state
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmNewPassword, setConfirmNewPassword] = useState('');
  const [savingPass, setSavingPass] = useState(false);
  const [passMsg, setPassMsg] = useState<{ type: 'ok' | 'err'; text: string } | null>(null);

  // Email verify notice
  const [verifyMsg, setVerifyMsg] = useState('');
  const [verifyingBusy, setVerifyingBusy] = useState(false);

  useEffect(() => {
    if (profile) {
      setFullName(profile.fullName || user?.displayName || '');
      setWhatsappNumber(profile.whatsappNumber || '');
      setWhatsappConsent(Boolean(profile.whatsappConsent));
    } else if (user?.displayName) {
      setFullName(user.displayName);
    }
  }, [profile, user]);

  useEffect(() => {
    if (!user?.uid) return;
    setLoadingEnquiries(true);
    fetchUserEnquiries(user.uid)
      .then((list) => setEnquiries(list))
      .catch(() => setEnquiries([]))
      .finally(() => setLoadingEnquiries(false));
  }, [user?.uid]);

  const handleSaveProfile = async (e: FormEvent) => {
    e.preventDefault();
    if (!user) return;
    setProfileMsg(null);
    const parsed = profileUpdateSchema.safeParse({ fullName, whatsappNumber, whatsappConsent });
    if (!parsed.success) {
      setProfileMsg({ type: 'err', text: parsed.error.issues[0]?.message || 'Invalid profile data.' });
      return;
    }
    setSavingProfile(true);
    try {
      await updateOwnProfile(user.uid, {
        fullName: parsed.data.fullName,
        whatsappNumber: normalizeWhatsAppDigits(parsed.data.whatsappNumber),
        whatsappConsent: Boolean(
          parsed.data.whatsappConsent && normalizeWhatsAppDigits(parsed.data.whatsappNumber).length >= 10
        ),
        emailVerified: user.emailVerified,
      });
      await refreshProfile();
      setProfileMsg({ type: 'ok', text: 'Profile updated successfully.' });
    } catch (err) {
      setProfileMsg({ type: 'err', text: getFirebaseErrorMessage(err) });
    } finally {
      setSavingProfile(false);
    }
  };

  const handleChangePassword = async (e: FormEvent) => {
    e.preventDefault();
    setPassMsg(null);
    const parsed = changePasswordSchema.safeParse({ currentPassword, newPassword, confirmNewPassword });
    if (!parsed.success) {
      setPassMsg({ type: 'err', text: parsed.error.issues[0]?.message || 'Check password fields.' });
      return;
    }
    setSavingPass(true);
    try {
      await changePassword(parsed.data.currentPassword, parsed.data.newPassword);
      setCurrentPassword('');
      setNewPassword('');
      setConfirmNewPassword('');
      setPassMsg({ type: 'ok', text: 'Password updated successfully.' });
    } catch (err) {
      setPassMsg({ type: 'err', text: getFirebaseErrorMessage(err) });
    } finally {
      setSavingPass(false);
    }
  };

  const handleResend = async () => {
    setVerifyingBusy(true);
    setVerifyMsg('');
    try {
      await resendVerification();
      setVerifyMsg('Verification email sent. Check your inbox and spam folder.');
    } catch (err) {
      setVerifyMsg(getFirebaseErrorMessage(err));
    } finally {
      setVerifyingBusy(false);
    }
  };

  const handleRefreshVerify = async () => {
    setVerifyingBusy(true);
    setVerifyMsg('');
    try {
      await refreshUser();
      setVerifyMsg('Verification status refreshed.');
    } catch (err) {
      setVerifyMsg(getFirebaseErrorMessage(err));
    } finally {
      setVerifyingBusy(false);
    }
  };

  const handleLogout = async () => {
    await logout();
    navigate('/', { replace: true });
  };

  const displayName = profile?.fullName || user?.displayName || 'Valued Member';
  const waMessage = buildWelcomeMessage(
    displayName,
    import.meta.env.VITE_PUBLIC_SITE_URL?.trim() || window.location.origin
  );
  const waDigits =
    normalizeWhatsAppDigits(settings.socialLinks.whatsapp) ||
    normalizeWhatsAppDigits(profile?.whatsappNumber);

  return (
    <div className="min-h-screen bg-[#F1F7FF] dark:bg-[#0b1220]">
      <PageMeta
        title="Dashboard — RIKZEN TECHNOLOGY"
        description="Manage your RIKZEN TECHNOLOGY profile, password, email verification, and project enquiry history."
      />

      {/* Top Bar */}
      <header className="sticky top-0 z-30 glass-nav border-b border-[#172B4D]/8 dark:border-white/10">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-4">
          <Link to="/" aria-label="RIKZEN Home">
            <RikzenLogo />
          </Link>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={toggleTheme}
              aria-label="Toggle theme"
              className="p-2 rounded-xl hover:bg-[#F1F7FF] dark:hover:bg-white/10 text-[#172B4D] dark:text-slate-200 cursor-pointer"
            >
              {isDark ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
            </button>
            <Link
              to="/"
              className="hidden sm:inline-flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-semibold text-[#172B4D] dark:text-slate-200 hover:bg-[#F1F7FF] dark:hover:bg-white/10"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              Website
            </Link>
            {isAdmin && (
              <Link
                to="/admin"
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-semibold bg-[#172B4D] text-white hover:bg-[#398BFA] transition-colors"
              >
                <ShieldCheck className="w-3.5 h-3.5 text-[#A7E8D0]" />
                Admin Panel
              </Link>
            )}
            <button
              type="button"
              onClick={handleLogout}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-semibold border border-[#172B4D]/15 dark:border-white/20 text-[#172B4D] dark:text-white hover:bg-rose-50 hover:text-rose-600 hover:border-rose-200 dark:hover:bg-rose-950/30 transition-colors cursor-pointer"
            >
              <LogOut className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Logout</span>
            </button>
          </div>
        </div>
      </header>

      <main className="max-w-6xl mx-auto px-4 sm:px-6 py-8 sm:py-10 space-y-6">
        {/* Welcome Banner */}
        <section className="rounded-3xl p-6 sm:p-8 bg-gradient-to-br from-[#172B4D] via-[#1b3664] to-[#265094] text-white shadow-xl relative overflow-hidden">
          <div className="absolute -right-12 -top-12 w-56 h-56 rounded-full bg-[#398BFA]/25 blur-3xl pointer-events-none" />
          <div className="relative flex flex-col md:flex-row md:items-center justify-between gap-5">
            <div className="space-y-2">
              <p className="font-mono text-xs uppercase tracking-[0.2em] text-[#A7E8D0]">
                User Dashboard
              </p>
              <h1 className="font-display text-2xl sm:text-3xl font-extrabold">
                Welcome, {displayName}!
              </h1>
              <p className="text-sm text-slate-200/90 max-w-xl">
                Manage your account details, email verification, security settings, and track your project enquiries with RIKZEN TECHNOLOGY.
              </p>
            </div>
            <div className="flex flex-wrap gap-2.5">
              <a
                href="/#contact"
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#398BFA] hover:bg-[#256EE0] text-white text-xs sm:text-sm font-semibold shadow-md transition-colors"
              >
                New Project Enquiry
              </a>
              <a
                href={buildWaMeUrl(waDigits, waMessage)}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-white/10 hover:bg-[#25D366] border border-white/20 text-white text-xs sm:text-sm font-semibold transition-colors"
                title="Opens WhatsApp with a pre-filled welcome message (you press Send)"
              >
                <MessageCircle className="w-4 h-4" />
                WhatsApp Welcome
              </a>
            </div>
          </div>
        </section>

        {/* Email Verification Alert */}
        {!user?.emailVerified && (
          <div
            role="status"
            className="rounded-2xl p-4 sm:p-5 bg-amber-50 dark:bg-amber-950/35 border border-amber-300/70 dark:border-amber-700/60 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
          >
            <div className="flex items-start gap-3">
              <AlertTriangle className="w-5 h-5 text-amber-600 shrink-0 mt-0.5" />
              <div>
                <p className="font-display text-sm font-bold text-amber-900 dark:text-amber-100">
                  Your email address is not verified yet
                </p>
                <p className="text-xs text-amber-800/90 dark:text-amber-200/80 mt-0.5">
                  Please click the verification link sent to <strong>{user?.email}</strong>. {verifyMsg}
                </p>
              </div>
            </div>
            <div className="flex items-center gap-2 shrink-0">
              <button
                type="button"
                disabled={verifyingBusy}
                onClick={handleRefreshVerify}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-amber-600 hover:bg-amber-700 text-white text-xs font-semibold cursor-pointer"
              >
                <RefreshCw className={`w-3.5 h-3.5 ${verifyingBusy ? 'animate-spin' : ''}`} />
                Refresh
              </button>
              <button
                type="button"
                disabled={verifyingBusy}
                onClick={handleResend}
                className="px-3.5 py-2 rounded-xl border border-amber-600/40 text-amber-900 dark:text-amber-100 hover:bg-amber-100 dark:hover:bg-amber-900/40 text-xs font-semibold cursor-pointer"
              >
                Resend
              </button>
            </div>
          </div>
        )}

        {/* Quick Profile Summary Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div className="glass-card rounded-2xl p-5 flex items-center gap-4">
            <div className="w-11 h-11 rounded-2xl bg-[#398BFA]/15 text-[#398BFA] flex items-center justify-center shrink-0">
              <User className="w-5 h-5" />
            </div>
            <div className="min-w-0">
              <p className="text-xs text-[#5A6B85] dark:text-slate-400">Account Email</p>
              <p className="text-sm font-bold text-[#172B4D] dark:text-white truncate">
                {user?.email}
              </p>
            </div>
          </div>

          <div className="glass-card rounded-2xl p-5 flex items-center gap-4">
            <div
              className={`w-11 h-11 rounded-2xl flex items-center justify-center shrink-0 ${
                user?.emailVerified
                  ? 'bg-emerald-100 dark:bg-emerald-900/40 text-emerald-600 dark:text-[#A7E8D0]'
                  : 'bg-amber-100 dark:bg-amber-900/40 text-amber-600'
              }`}
            >
              <MailCheck className="w-5 h-5" />
            </div>
            <div>
              <p className="text-xs text-[#5A6B85] dark:text-slate-400">Email Verification</p>
              <p className="text-sm font-bold text-[#172B4D] dark:text-white">
                {user?.emailVerified ? 'Verified' : 'Pending Verification'}
              </p>
            </div>
          </div>

          <div className="glass-card rounded-2xl p-5 flex items-center gap-4">
            <div className="w-11 h-11 rounded-2xl bg-[#A78BFA]/18 text-[#6d4ee3] dark:text-[#c9b8ff] flex items-center justify-center shrink-0">
              <Calendar className="w-5 h-5" />
            </div>
            <div>
              <p className="text-xs text-[#5A6B85] dark:text-slate-400">Account Created</p>
              <p className="text-sm font-bold text-[#172B4D] dark:text-white">
                {formatDate(profile?.createdAt || user?.metadata?.creationTime)}
              </p>
            </div>
          </div>
        </div>

        {/* Edit Profile + Change Password Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Edit Profile */}
          <section className="glass-card rounded-3xl p-6 space-y-5">
            <div className="flex items-center gap-2.5">
              <User className="w-5 h-5 text-[#398BFA]" />
              <h2 className="font-display text-lg font-bold text-[#172B4D] dark:text-white">
                Edit Profile
              </h2>
            </div>

            {profileMsg && (
              <div
                className={`p-3 rounded-xl text-xs flex items-center gap-2 ${
                  profileMsg.type === 'ok'
                    ? 'bg-emerald-50 text-emerald-800 dark:bg-emerald-950/40 dark:text-emerald-200'
                    : 'bg-rose-50 text-rose-800 dark:bg-rose-950/40 dark:text-rose-200'
                }`}
              >
                {profileMsg.type === 'ok' ? (
                  <CheckCircle2 className="w-4 h-4 shrink-0" />
                ) : (
                  <AlertCircle className="w-4 h-4 shrink-0" />
                )}
                {profileMsg.text}
              </div>
            )}

            <form onSubmit={handleSaveProfile} className="space-y-4">
              <div>
                <label htmlFor="prof-name" className="block text-xs font-semibold text-[#172B4D] dark:text-slate-200 mb-1.5">
                  Full Name
                </label>
                <input
                  id="prof-name"
                  type="text"
                  required
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  className="w-full px-4 py-2.5 rounded-xl bg-white dark:bg-[#0f1a2e] border border-[#172B4D]/12 dark:border-white/15 text-sm text-[#172B4D] dark:text-white focus:border-[#398BFA] focus:outline-none focus:ring-2 focus:ring-[#398BFA]/20"
                />
              </div>

              <div>
                <label htmlFor="prof-wa" className="block text-xs font-semibold text-[#172B4D] dark:text-slate-200 mb-1.5">
                  WhatsApp Number (Optional)
                </label>
                <input
                  id="prof-wa"
                  type="tel"
                  value={whatsappNumber}
                  onChange={(e) => setWhatsappNumber(e.target.value)}
                  placeholder="+91 ..."
                  className="w-full px-4 py-2.5 rounded-xl bg-white dark:bg-[#0f1a2e] border border-[#172B4D]/12 dark:border-white/15 text-sm text-[#172B4D] dark:text-white focus:border-[#398BFA] focus:outline-none focus:ring-2 focus:ring-[#398BFA]/20"
                />
              </div>

              <label className="flex items-start gap-2.5 text-xs text-[#263449] dark:text-slate-300 cursor-pointer">
                <input
                  type="checkbox"
                  checked={whatsappConsent}
                  onChange={(e) => setWhatsappConsent(e.target.checked)}
                  className="w-4 h-4 mt-0.5 rounded accent-[#25D366]"
                />
                <span>Allow optional WhatsApp welcome/project notifications when official Cloud API is enabled.</span>
              </label>

              <button
                type="submit"
                disabled={savingProfile}
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#398BFA] hover:bg-[#256EE0] disabled:opacity-60 text-white text-sm font-semibold transition-colors cursor-pointer"
              >
                {savingProfile ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
                Save Changes
              </button>
            </form>
          </section>

          {/* Change Password */}
          <section className="glass-card rounded-3xl p-6 space-y-5">
            <div className="flex items-center gap-2.5">
              <KeyRound className="w-5 h-5 text-[#A78BFA]" />
              <h2 className="font-display text-lg font-bold text-[#172B4D] dark:text-white">
                Change Password
              </h2>
            </div>

            {passMsg && (
              <div
                className={`p-3 rounded-xl text-xs flex items-center gap-2 ${
                  passMsg.type === 'ok'
                    ? 'bg-emerald-50 text-emerald-800 dark:bg-emerald-950/40 dark:text-emerald-200'
                    : 'bg-rose-50 text-rose-800 dark:bg-rose-950/40 dark:text-rose-200'
                }`}
              >
                {passMsg.type === 'ok' ? (
                  <CheckCircle2 className="w-4 h-4 shrink-0" />
                ) : (
                  <AlertCircle className="w-4 h-4 shrink-0" />
                )}
                {passMsg.text}
              </div>
            )}

            <form onSubmit={handleChangePassword} className="space-y-4">
              <div>
                <label htmlFor="cp-curr" className="block text-xs font-semibold text-[#172B4D] dark:text-slate-200 mb-1.5">
                  Current Password
                </label>
                <input
                  id="cp-curr"
                  type="password"
                  required
                  value={currentPassword}
                  onChange={(e) => setCurrentPassword(e.target.value)}
                  className="w-full px-4 py-2.5 rounded-xl bg-white dark:bg-[#0f1a2e] border border-[#172B4D]/12 dark:border-white/15 text-sm text-[#172B4D] dark:text-white focus:border-[#398BFA] focus:outline-none focus:ring-2 focus:ring-[#398BFA]/20"
                />
              </div>
              <div>
                <label htmlFor="cp-new" className="block text-xs font-semibold text-[#172B4D] dark:text-slate-200 mb-1.5">
                  New Password
                </label>
                <input
                  id="cp-new"
                  type="password"
                  required
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                  placeholder="Min 8 chars, letters + numbers"
                  className="w-full px-4 py-2.5 rounded-xl bg-white dark:bg-[#0f1a2e] border border-[#172B4D]/12 dark:border-white/15 text-sm text-[#172B4D] dark:text-white focus:border-[#398BFA] focus:outline-none focus:ring-2 focus:ring-[#398BFA]/20"
                />
              </div>
              <div>
                <label htmlFor="cp-conf" className="block text-xs font-semibold text-[#172B4D] dark:text-slate-200 mb-1.5">
                  Confirm New Password
                </label>
                <input
                  id="cp-conf"
                  type="password"
                  required
                  value={confirmNewPassword}
                  onChange={(e) => setConfirmNewPassword(e.target.value)}
                  className="w-full px-4 py-2.5 rounded-xl bg-white dark:bg-[#0f1a2e] border border-[#172B4D]/12 dark:border-white/15 text-sm text-[#172B4D] dark:text-white focus:border-[#398BFA] focus:outline-none focus:ring-2 focus:ring-[#398BFA]/20"
                />
              </div>

              <button
                type="submit"
                disabled={savingPass}
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#172B4D] hover:bg-[#398BFA] disabled:opacity-60 text-white text-sm font-semibold transition-colors cursor-pointer"
              >
                {savingPass ? <Loader2 className="w-4 h-4 animate-spin" /> : <KeyRound className="w-4 h-4" />}
                Update Password
              </button>
            </form>
          </section>
        </div>

        {/* Project Enquiry History */}
        <section className="glass-card rounded-3xl p-6 space-y-5">
          <div className="flex items-center justify-between gap-4">
            <div className="flex items-center gap-2.5">
              <FileText className="w-5 h-5 text-[#398BFA]" />
              <h2 className="font-display text-lg font-bold text-[#172B4D] dark:text-white">
                Project Enquiry History
              </h2>
            </div>
            <a
              href="/#contact"
              className="text-xs font-semibold text-[#398BFA] hover:underline"
            >
              + Submit New Enquiry
            </a>
          </div>

          {loadingEnquiries ? (
            <div className="py-10 flex items-center justify-center gap-2 text-sm text-[#5A6B85]">
              <Loader2 className="w-4 h-4 animate-spin text-[#398BFA]" />
              Loading your enquiries...
            </div>
          ) : enquiries.length === 0 ? (
            <div className="py-10 text-center text-sm text-[#5A6B85] dark:text-slate-400">
              You have not submitted any enquiries while signed in yet.
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead className="text-xs uppercase font-mono text-[#5A6B85] dark:text-slate-400 border-b border-[#172B4D]/8 dark:border-white/10">
                  <tr>
                    <th className="py-3 pr-4">Service</th>
                    <th className="py-3 pr-4">Type</th>
                    <th className="py-3 pr-4">Message</th>
                    <th className="py-3 pr-4">Date</th>
                    <th className="py-3">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#172B4D]/6 dark:divide-white/8">
                  {enquiries.map((item) => (
                    <tr key={item.id}>
                      <td className="py-3.5 pr-4 font-semibold text-[#172B4D] dark:text-white whitespace-nowrap">
                        {item.service}
                      </td>
                      <td className="py-3.5 pr-4 capitalize text-[#5A6B85] dark:text-slate-300">
                        {item.type}
                      </td>
                      <td className="py-3.5 pr-4 text-[#5A6B85] dark:text-slate-300 max-w-xs truncate">
                        {item.message}
                      </td>
                      <td className="py-3.5 pr-4 text-xs text-[#5A6B85] dark:text-slate-400 whitespace-nowrap">
                        {formatDate(item.createdAt)}
                      </td>
                      <td className="py-3.5">
                        <span
                          className={`inline-block px-2.5 py-1 rounded-full text-xs font-semibold capitalize ${
                            STATUS_BADGE[item.status] || STATUS_BADGE.pending
                          }`}
                        >
                          {item.status}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>
      </main>
    </div>
  );
}
