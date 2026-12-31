import { useState, useEffect, type FormEvent } from 'react';
import {
  Mail,
  MapPin,
  MessageCircle,
  Send,
  CheckCircle2,
  AlertCircle,
  Loader2,
  User,
  Instagram,
  Facebook,
  Hash,
} from 'lucide-react';
import { useSiteData } from '../../context/SiteDataContext';
import { useAuth } from '../../context/AuthContext';
import { submitEnquiry } from '../../lib/firestore';
import {
  enquirySchema,
  sanitizeHttpUrl,
  normalizeWhatsAppDigits,
  buildWaMeUrl,
  getFirebaseErrorMessage,
} from '../../lib/validation';
import { isFirebaseConfigured } from '../../lib/firebase';

const COOLDOWN_KEY = 'rikzen_last_enquiry_ts';
const COOLDOWN_MS = 20_000;

export function ContactSection() {
  const { settings, services } = useSiteData();
  const { user, profile } = useAuth();

  const [formType, setFormType] = useState<'project' | 'contact'>('project');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [company, setCompany] = useState('');
  const [whatsappNumber, setWhatsappNumber] = useState('');
  const [service, setService] = useState(services[0]?.title || 'Website Development');
  const [message, setMessage] = useState('');
  const [honeypot, setHoneypot] = useState('');

  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [successId, setSuccessId] = useState('');

  useEffect(() => {
    if (profile && !name) setName(profile.fullName || '');
    if (user?.email && !email) setEmail(user.email);
    if (profile?.whatsappNumber && !whatsappNumber) setWhatsappNumber(profile.whatsappNumber);
  }, [profile, user, name, email, whatsappNumber]);

  const waDigits = normalizeWhatsAppDigits(settings.socialLinks.whatsapp);

  const socialItems = [
    { label: 'Instagram', href: sanitizeHttpUrl(settings.socialLinks.instagram), icon: Instagram },
    { label: 'Facebook', href: sanitizeHttpUrl(settings.socialLinks.facebook), icon: Facebook },
    { label: 'Telegram', href: sanitizeHttpUrl(settings.socialLinks.telegram), icon: Send },
    { label: 'Discord', href: sanitizeHttpUrl(settings.socialLinks.discord), icon: Hash },
  ].filter((s) => Boolean(s.href));

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError('');
    setSuccessId('');

    // Anti-spam honeypot check
    if (honeypot.trim().length > 0) {
      setError('Submission blocked by spam protection.');
      return;
    }

    // Client-side rate limit cooldown
    const lastTs = Number(localStorage.getItem(COOLDOWN_KEY) || '0');
    if (Date.now() - lastTs < COOLDOWN_MS) {
      setError('Please wait a few seconds before sending another enquiry.');
      return;
    }

    const parsed = enquirySchema.safeParse({
      name,
      email,
      company,
      whatsappNumber,
      service,
      type: formType,
      message,
      website_hp: honeypot,
    });

    if (!parsed.success) {
      setError(parsed.error.issues[0]?.message || 'Please check the form fields.');
      return;
    }

    if (!isFirebaseConfigured) {
      setError('Firebase is not configured yet. Please email godrikuop@gmail.com directly or complete setup in .env.');
      return;
    }

    setSubmitting(true);
    try {
      const id = await submitEnquiry({
        name: parsed.data.name,
        email: parsed.data.email,
        company: parsed.data.company,
        whatsappNumber: parsed.data.whatsappNumber,
        service: parsed.data.service,
        type: parsed.data.type,
        message: parsed.data.message,
        userId: user?.uid || null,
      });
      localStorage.setItem(COOLDOWN_KEY, String(Date.now()));
      setSuccessId(id);
      setMessage('');
      setCompany('');
    } catch (err) {
      setError(getFirebaseErrorMessage(err));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <section
      id="contact"
      className="py-20 sm:py-28 bg-gradient-to-b from-[#F1F7FF] to-white dark:from-[#0e172a] dark:to-[#0b1220] relative overflow-hidden"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-end mb-12">
          <div className="lg:col-span-7 space-y-3">
            <span className="inline-flex items-center gap-2 font-mono text-xs font-semibold uppercase tracking-[0.2em] text-[#398BFA]">
              <span className="w-2 h-2 rounded-xs bg-[#398BFA]" />
              Contact &amp; Project Enquiry
            </span>
            <h2 className="font-display text-3xl sm:text-4xl font-extrabold tracking-tight text-[#172B4D] dark:text-white leading-tight">
              Let&apos;s build something meaningful together.
            </h2>
          </div>
          <p className="lg:col-span-5 text-sm sm:text-base text-[#5A6B85] dark:text-slate-300 leading-relaxed">
            Reach out for website development, mobile apps, custom business software, or general questions. We respond promptly through email or WhatsApp.
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Left Direct Contact Cards */}
          <div className="lg:col-span-5 space-y-4">
            <div className="rounded-3xl p-6 bg-[#172B4D] text-white space-y-5 shadow-lg">
              <div>
                <p className="font-mono text-[11px] uppercase tracking-[0.2em] text-[#A7E8D0]">
                  Company Details
                </p>
                <h3 className="font-display text-xl font-extrabold mt-1">
                  {settings.companyName}
                </h3>
              </div>

              <div className="space-y-4 text-sm text-slate-200">
                <div className="flex items-start gap-3">
                  <div className="w-9 h-9 rounded-xl bg-white/10 flex items-center justify-center shrink-0">
                    <User className="w-4 h-4 text-[#A7E8D0]" />
                  </div>
                  <div>
                    <p className="text-xs text-slate-400">Founder</p>
                    <p className="font-semibold text-white">{settings.founderName}</p>
                  </div>
                </div>

                <a
                  href={`mailto:${settings.businessEmail}`}
                  className="flex items-start gap-3 group"
                >
                  <div className="w-9 h-9 rounded-xl bg-[#398BFA]/20 flex items-center justify-center shrink-0 group-hover:bg-[#398BFA] transition-colors">
                    <Mail className="w-4 h-4 text-[#64A5FC] group-hover:text-white" />
                  </div>
                  <div>
                    <p className="text-xs text-slate-400">Business Email</p>
                    <p className="font-semibold text-white break-all group-hover:text-[#64A5FC] transition-colors">
                      {settings.businessEmail}
                    </p>
                  </div>
                </a>

                <div className="flex items-start gap-3">
                  <div className="w-9 h-9 rounded-xl bg-[#A78BFA]/20 flex items-center justify-center shrink-0">
                    <MapPin className="w-4 h-4 text-[#c9b8ff]" />
                  </div>
                  <div>
                    <p className="text-xs text-slate-400">Location</p>
                    <p className="font-medium text-white">
                      {settings.locationLine1} {settings.locationLine2}
                    </p>
                  </div>
                </div>
              </div>
            </div>

            {/* Configurable WhatsApp Card */}
            {waDigits ? (
              <a
                href={buildWaMeUrl(waDigits, 'Hello RIKZEN TECHNOLOGY! I would like to discuss a project.')}
                target="_blank"
                rel="noopener noreferrer"
                className="block rounded-3xl p-5 glass-card border-[#25D366]/35 hover:border-[#25D366] transition-colors group"
              >
                <div className="flex items-center gap-4">
                  <div className="w-12 h-12 rounded-2xl bg-[#25D366] text-white flex items-center justify-center shadow-md shadow-[#25D366]/25 shrink-0">
                    <MessageCircle className="w-5 h-5" />
                  </div>
                  <div>
                    <p className="font-display font-bold text-[#172B4D] dark:text-white group-hover:text-[#25D366] transition-colors">
                      WhatsApp Contact
                    </p>
                    <p className="text-xs text-[#5A6B85] dark:text-slate-300 mt-0.5">
                      Opens WhatsApp with a pre-filled greeting (free).
                    </p>
                  </div>
                </div>
              </a>
            ) : (
              <div className="rounded-3xl p-5 glass-card text-sm text-[#5A6B85] dark:text-slate-300 flex items-start gap-3">
                <MessageCircle className="w-5 h-5 text-[#398BFA] shrink-0 mt-0.5" />
                <div>
                  <p className="font-display font-bold text-[#172B4D] dark:text-white">
                    WhatsApp Contact
                  </p>
                  <p className="text-xs mt-1 leading-relaxed">
                    Direct WhatsApp link will appear once the administrator adds the official business number in Admin → CMS Settings.
                  </p>
                </div>
              </div>
            )}

            {/* Configurable Social Links */}
            {socialItems.length > 0 && (
              <div className="rounded-3xl p-5 glass-card space-y-3">
                <p className="font-mono text-[11px] font-semibold uppercase tracking-wider text-[#5A6B85] dark:text-slate-400">
                  Connect With Us
                </p>
                <div className="flex flex-wrap gap-2.5">
                  {socialItems.map(({ label, href, icon: Icon }) => (
                    <a
                      key={label}
                      href={href}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl bg-[#F1F7FF] dark:bg-white/8 hover:bg-[#398BFA] hover:text-white text-xs font-semibold text-[#172B4D] dark:text-slate-100 transition-colors"
                    >
                      <Icon className="w-3.5 h-3.5" />
                      {label}
                    </a>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* Right Dual Enquiry Form */}
          <div className="lg:col-span-7 rounded-3xl p-6 sm:p-8 glass-card">
            <div className="inline-flex gap-1 p-1.5 rounded-2xl bg-[#EBF3FF]/80 dark:bg-white/[0.06] border border-[#398BFA]/12 dark:border-white/10 mb-6">
              {(['project', 'contact'] as const).map((t) => (
                <button
                  key={t}
                  type="button"
                  onClick={() => setFormType(t)}
                  className={`relative px-4 py-2 rounded-xl text-xs sm:text-sm font-bold transition-colors cursor-pointer ${
                    formType === t
                      ? 'bg-white dark:bg-[#398BFA] text-[#172B4D] dark:text-white shadow-sm'
                      : 'text-[#5A6B85] dark:text-slate-300 hover:text-[#172B4D] dark:hover:text-white'
                  }`}
                >
                  {t === 'project' ? 'Project Enquiry' : 'General Contact'}
                </button>
              ))}
            </div>

            {successId && (
              <div
                role="status"
                className="mb-5 p-4 rounded-2xl bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-700/50 text-emerald-900 dark:text-emerald-100 flex items-start gap-3 text-sm"
              >
                <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0 mt-0.5" />
                <div>
                  <p className="font-semibold">Enquiry submitted successfully!</p>
                  <p className="text-xs mt-1 opacity-90">
                    Thank you for reaching out to RIKZEN TECHNOLOGY. We have saved your request (Ref: <code className="font-mono">{successId.slice(0, 8)}</code>) and will respond soon.
                  </p>
                </div>
              </div>
            )}

            {error && (
              <div
                role="alert"
                className="mb-5 p-4 rounded-2xl bg-rose-50 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-700/50 text-rose-800 dark:text-rose-200 flex items-start gap-3 text-sm"
              >
                <AlertCircle className="w-5 h-5 text-rose-600 shrink-0 mt-0.5" />
                <p>{error}</p>
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-4" noValidate>
              {/* Hidden honeypot for bots */}
              <div className="hidden" aria-hidden="true">
                <label htmlFor="website_hp">Leave blank</label>
                <input
                  id="website_hp"
                  type="text"
                  tabIndex={-1}
                  autoComplete="off"
                  value={honeypot}
                  onChange={(e) => setHoneypot(e.target.value)}
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label htmlFor="enq-name" className="block text-xs font-semibold text-[#172B4D] dark:text-slate-200 mb-1.5">
                    Full Name <span className="text-rose-500">*</span>
                  </label>
                  <input
                    id="enq-name"
                    type="text"
                    required
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="Your name"
                    className="input-premium px-4 py-3 text-sm"
                  />
                </div>

                <div>
                  <label htmlFor="enq-email" className="block text-xs font-semibold text-[#172B4D] dark:text-slate-200 mb-1.5">
                    Email Address <span className="text-rose-500">*</span>
                  </label>
                  <input
                    id="enq-email"
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="you@example.com"
                    className="input-premium px-4 py-3 text-sm"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label htmlFor="enq-company" className="block text-xs font-semibold text-[#172B4D] dark:text-slate-200 mb-1.5">
                    Company / Organization
                  </label>
                  <input
                    id="enq-company"
                    type="text"
                    value={company}
                    onChange={(e) => setCompany(e.target.value)}
                    placeholder="Optional"
                    className="input-premium px-4 py-3 text-sm"
                  />
                </div>

                <div>
                  <label htmlFor="enq-whatsapp" className="block text-xs font-semibold text-[#172B4D] dark:text-slate-200 mb-1.5">
                    WhatsApp / Phone (Optional)
                  </label>
                  <input
                    id="enq-whatsapp"
                    type="tel"
                    value={whatsappNumber}
                    onChange={(e) => setWhatsappNumber(e.target.value)}
                    placeholder="+91 ..."
                    className="input-premium px-4 py-3 text-sm"
                  />
                </div>
              </div>

              <div>
                <label
                  htmlFor="enquiry-service-select"
                  className="block text-xs font-semibold text-[#172B4D] dark:text-slate-200 mb-1.5"
                >
                  Service / Topic <span className="text-rose-500">*</span>
                </label>
                <select
                  id="enquiry-service-select"
                  value={service}
                  onChange={(e) => setService(e.target.value)}
                  className="input-premium px-4 py-3 text-sm"
                >
                  {services.map((s) => (
                    <option key={s.id} value={s.title}>
                      {s.title}
                    </option>
                  ))}
                  <option value="General Enquiry">General Enquiry</option>
                </select>
              </div>

              <div>
                <label htmlFor="enq-msg" className="block text-xs font-semibold text-[#172B4D] dark:text-slate-200 mb-1.5">
                  {formType === 'project' ? 'Project Details' : 'Your Message'}{' '}
                  <span className="text-rose-500">*</span>
                </label>
                <textarea
                  id="enq-msg"
                  rows={4}
                  required
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  placeholder={
                    formType === 'project'
                      ? 'Describe your idea, features needed, and preferred timeline...'
                      : 'How can we help you?'
                  }
                  className="input-premium px-4 py-3 text-sm resize-y"
                />
              </div>

              <button
                type="submit"
                disabled={submitting}
                className="btn-premium w-full sm:w-auto inline-flex items-center justify-center gap-2 px-8 py-4 rounded-2xl disabled:opacity-60 text-white font-semibold text-sm cursor-pointer"
              >
                {submitting ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    Sending...
                  </>
                ) : (
                  <>
                    <Send className="w-4 h-4" />
                    {formType === 'project' ? 'Submit Project Enquiry' : 'Send Message'}
                  </>
                )}
              </button>
            </form>
          </div>
        </div>
      </div>
    </section>
  );
}
