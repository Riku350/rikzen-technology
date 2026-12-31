import { Link } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';
import { RikzenLogo } from '../components/RikzenLogo';
import { PageMeta } from '../components/PageMeta';
import { COMPANY_INFO } from '../lib/constants';

export function PrivacyPolicyPage() {
  return (
    <div className="min-h-screen bg-[#F1F7FF] dark:bg-[#0b1220] py-10 px-4 sm:px-6">
      <PageMeta
        title="Privacy Policy — RIKZEN TECHNOLOGY"
        description="Learn how RIKZEN TECHNOLOGY collects, secures, and handles user information."
      />
      <div className="max-w-3xl mx-auto space-y-6">
        <div className="flex items-center justify-between">
          <Link to="/"><RikzenLogo /></Link>
          <Link
            to="/"
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#172B4D] dark:text-slate-200 hover:text-[#398BFA]"
          >
            <ArrowLeft className="w-4 h-4" /> Home
          </Link>
        </div>

        <article className="glass-card rounded-3xl p-7 sm:p-10 space-y-6 text-sm leading-relaxed text-[#263449] dark:text-slate-200">
          <div>
            <p className="font-mono text-xs uppercase tracking-widest text-[#398BFA] font-semibold">
              Legal
            </p>
            <h1 className="font-display text-3xl font-extrabold text-[#172B4D] dark:text-white mt-1">
              Privacy Policy
            </h1>
            <p className="text-xs text-[#5A6B85] dark:text-slate-400 mt-1">
              Last updated: January 2027 • {COMPANY_INFO.name}
            </p>
          </div>

          <section className="space-y-2">
            <h2 className="font-display text-lg font-bold text-[#172B4D] dark:text-white">
              1. Information We Collect
            </h2>
            <p>
              When you register for an account or submit an enquiry, we collect only the information you voluntarily provide: full name, email address, optional company name, optional WhatsApp/phone number, and message details. Passwords are handled exclusively by Firebase Authentication and are <strong>never</strong> stored in Cloud Firestore or readable by administrators.
            </p>
          </section>

          <section className="space-y-2">
            <h2 className="font-display text-lg font-bold text-[#172B4D] dark:text-white">
              2. How We Use Your Information
            </h2>
            <ul className="list-disc pl-5 space-y-1">
              <li>To create, verify, and secure your user account via Firebase Authentication.</li>
              <li>To respond to your contact messages and project enquiries.</li>
              <li>To send an optional WhatsApp welcome message <strong>only</strong> if you provide your WhatsApp number, explicitly opt in via the consent checkbox, verify your email, and the official Meta WhatsApp Cloud API is enabled.</li>
              <li>To maintain platform security and prevent spam or abuse.</li>
            </ul>
          </section>

          <section className="space-y-2">
            <h2 className="font-display text-lg font-bold text-[#172B4D] dark:text-white">
              3. Data Security &amp; Third-Party Services
            </h2>
            <p>
              Our platform runs on Google Firebase services (Authentication, Cloud Firestore, Storage, Hosting, and Cloud Functions) protected by server-side security rules and role-based access control. We do not sell, rent, or trade your personal information to third-party advertisers.
            </p>
          </section>

          <section className="space-y-2">
            <h2 className="font-display text-lg font-bold text-[#172B4D] dark:text-white">
              4. Essential Browser Storage
            </h2>
            <p>
              We use essential browser storage solely for login session persistence, light/dark theme preference, basic enquiry cooldown spam prevention, and remembering dismissal of the privacy notice.
            </p>
          </section>

          <section className="space-y-2">
            <h2 className="font-display text-lg font-bold text-[#172B4D] dark:text-white">
              5. Your Rights &amp; Contact
            </h2>
            <p>
              You may update your profile details and revoke WhatsApp notification consent anytime inside your User Dashboard. To request account or data deletion, email{' '}
              <a href={`mailto:${COMPANY_INFO.email}`} className="text-[#398BFA] font-semibold hover:underline">
                {COMPANY_INFO.email}
              </a>
              .
            </p>
            <p className="text-xs text-[#5A6B85] dark:text-slate-400">
              {COMPANY_INFO.name} — Founder: {COMPANY_INFO.founder} — {COMPANY_INFO.locationFull}
            </p>
          </section>
        </article>
      </div>
    </div>
  );
}
