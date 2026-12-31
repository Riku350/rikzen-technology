import { Link } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';
import { RikzenLogo } from '../components/RikzenLogo';
import { PageMeta } from '../components/PageMeta';
import { COMPANY_INFO } from '../lib/constants';

export function TermsPage() {
  return (
    <div className="min-h-screen bg-[#F1F7FF] dark:bg-[#0b1220] py-10 px-4 sm:px-6">
      <PageMeta
        title="Terms & Conditions — RIKZEN TECHNOLOGY"
        description="Terms and conditions governing use of RIKZEN TECHNOLOGY services and website."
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
              Terms &amp; Conditions
            </h1>
            <p className="text-xs text-[#5A6B85] dark:text-slate-400 mt-1">
              Last updated: January 2027 • {COMPANY_INFO.name}
            </p>
          </div>

          <section className="space-y-2">
            <h2 className="font-display text-lg font-bold text-[#172B4D] dark:text-white">
              1. Acceptance of Terms
            </h2>
            <p>
              By accessing this website or creating an account with {COMPANY_INFO.name}, you agree to follow these Terms &amp; Conditions and our Privacy Policy.
            </p>
          </section>

          <section className="space-y-2">
            <h2 className="font-display text-lg font-bold text-[#172B4D] dark:text-white">
              2. Accounts &amp; Security
            </h2>
            <p>
              You are responsible for keeping your account credentials confidential and providing accurate information during signup. We reserve the right to suspend accounts that engage in abuse, spam, or unauthorized access attempts.
            </p>
          </section>

          <section className="space-y-2">
            <h2 className="font-display text-lg font-bold text-[#172B4D] dark:text-white">
              3. Product Showcases
            </h2>
            <p>
              Products displayed under &ldquo;Our Products&rdquo; (including RIKZEN GIFTS, RIKZEN CHAT, RIKZEN BILLBOOK, RIKZEN SAFE, RIKZEN DOCUMENT, and RIKZEN LIVE) clearly indicate their current status (Live, Development, or Coming Soon). Items marked Development or Coming Soon are showcases in progress and not guaranteed public launches.
            </p>
          </section>

          <section className="space-y-2">
            <h2 className="font-display text-lg font-bold text-[#172B4D] dark:text-white">
              4. Project Engagements &amp; Intellectual Property
            </h2>
            <p>
              Custom software development scope, timelines, deliverables, pricing, third-party hosting costs, and ownership terms are finalized separately in written project agreements before development begins. All website branding, logos, and original materials remain the property of {COMPANY_INFO.name}.
            </p>
          </section>

          <section className="space-y-2">
            <h2 className="font-display text-lg font-bold text-[#172B4D] dark:text-white">
              5. Contact Information
            </h2>
            <p>
              For questions about these terms, contact{' '}
              <a href={`mailto:${COMPANY_INFO.email}`} className="text-[#398BFA] font-semibold hover:underline">
                {COMPANY_INFO.email}
              </a>
              .
            </p>
          </section>
        </article>
      </div>
    </div>
  );
}
