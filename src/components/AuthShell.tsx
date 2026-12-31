import { type ReactNode } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { motion } from 'framer-motion';
import { ArrowLeft, ShieldCheck, Layers, Sparkles, Lock, Globe, Zap } from 'lucide-react';
import { RikzenLogo } from './RikzenLogo';
import { FirebaseNotice } from './FirebaseNotice';
import { COMPANY_INFO } from '../lib/constants';
import rikzenBanner from '../assets/rikzen-banner.jpg';

interface AuthShellProps {
  title: string;
  subtitle: string;
  children: ReactNode;
  footer?: ReactNode;
  showModeTabs?: boolean;
}

export function AuthShell({ title, subtitle, children, footer, showModeTabs = false }: AuthShellProps) {
  const { pathname } = useLocation();

  return (
    <div className="min-h-screen grid grid-cols-1 lg:grid-cols-12 bg-white dark:bg-[#060d1b]">
      {/* LEFT — Architectural Deep Navy Brand & Visual Showcase */}
      <aside className="hidden lg:flex lg:col-span-5 xl:col-span-6 relative flex-col justify-between p-10 xl:p-14 bg-[#091326] text-white overflow-hidden">
        {/* Ambient Aurora Mesh */}
        <div
          className="pointer-events-none absolute -top-32 -left-24 w-[480px] h-[480px] rounded-full bg-[#398BFA]/30 blur-[120px] animate-aurora-a"
          aria-hidden="true"
        />
        <div
          className="pointer-events-none absolute bottom-0 right-0 w-[440px] h-[440px] rounded-full bg-[#A78BFA]/22 blur-[120px] animate-aurora-b"
          aria-hidden="true"
        />
        <div
          className="pointer-events-none absolute inset-0 opacity-[0.14]"
          style={{
            backgroundImage:
              'linear-gradient(to right, rgba(255,255,255,0.12) 1px, transparent 1px), linear-gradient(to bottom, rgba(255,255,255,0.12) 1px, transparent 1px)',
            backgroundSize: '48px 48px',
            maskImage: 'radial-gradient(ellipse 80% 70% at 50% 45%, #000 35%, transparent 100%)',
          }}
          aria-hidden="true"
        />

        {/* Top Logo */}
        <div className="relative z-10 flex items-center justify-between">
          <Link to="/" aria-label="RIKZEN TECHNOLOGY Home">
            <RikzenLogo inverted />
          </Link>
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/8 border border-white/12 font-mono text-[10.5px] uppercase tracking-widest text-[#A7E8D0]">
            <span className="w-1.5 h-1.5 rounded-full bg-[#A7E8D0] animate-pulse" />
            Client Portal
          </span>
        </div>

        {/* Center Visual Card Composition */}
        <div className="relative z-10 my-auto py-8 space-y-8 max-w-xl">
          <div className="space-y-4">
            <p className="font-mono text-xs font-semibold uppercase tracking-[0.22em] text-[#70B0FF]">
              {COMPANY_INFO.tagline}
            </p>
            <h2 className="font-display text-3xl xl:text-4xl font-extrabold leading-[1.12] tracking-tight text-white">
              Engineered for teams &amp; founders building what&apos;s next.
            </h2>
            <p className="text-sm xl:text-[15px] text-slate-300/90 leading-relaxed">
              Track project enquiries, manage your profile, verify your account securely, and connect directly with our engineering team.
            </p>
          </div>

          {/* Floating Framed 16:9 Banner Preview (100% unobstructed) */}
          <div className="space-y-4">
            <div className="rounded-3xl overflow-hidden border border-white/15 bg-white/5 p-2 shadow-2xl shadow-black/40 backdrop-blur-md">
              <div className="aspect-video w-full rounded-2xl overflow-hidden">
                <img
                  src={rikzenBanner}
                  alt="RIKZEN TECHNOLOGY — Founder & CEO Riku Kumar"
                  className="w-full h-full object-cover object-center opacity-95"
                />
              </div>
            </div>

            {/* Clean Glass Feature Pills below banner (no corner overlap) */}
            <div className="grid grid-cols-2 gap-3">
              <motion.div
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.25 }}
                className="rounded-2xl px-4 py-2.5 bg-[#0f1d38]/90 backdrop-blur-xl border border-white/12 shadow-lg flex items-center gap-2.5"
              >
                <span className="w-8 h-8 rounded-xl bg-[#398BFA]/20 text-[#70B0FF] flex items-center justify-center shrink-0">
                  <Lock className="w-4 h-4" />
                </span>
                <div>
                  <p className="text-[11px] font-bold text-white leading-tight">Firebase Auth</p>
                  <p className="text-[10px] text-slate-400">Encrypted sessions</p>
                </div>
              </motion.div>

              <motion.div
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.35 }}
                className="rounded-2xl px-4 py-2.5 bg-[#0f1d38]/90 backdrop-blur-xl border border-white/12 shadow-lg flex items-center gap-2.5"
              >
                <span className="w-8 h-8 rounded-xl bg-[#A7E8D0]/20 text-[#A7E8D0] flex items-center justify-center shrink-0">
                  <Zap className="w-4 h-4" />
                </span>
                <div>
                  <p className="text-[11px] font-bold text-white leading-tight">Direct Tracking</p>
                  <p className="text-[10px] text-slate-400">Enquiries &amp; updates</p>
                </div>
              </motion.div>
            </div>
          </div>

          {/* Honest Capability Highlights */}
          <div className="grid grid-cols-3 gap-3 pt-2">
            {[
              { icon: Layers, label: 'Web & Mobile' },
              { icon: Globe, label: 'Cloud Ready' },
              { icon: Sparkles, label: 'Custom Built' },
            ].map(({ icon: Icon, label }) => (
              <div
                key={label}
                className="rounded-2xl bg-white/[0.05] border border-white/10 px-3.5 py-3 flex items-center gap-2.5 text-xs font-medium text-slate-200"
              >
                <Icon className="w-4 h-4 text-[#70B0FF] shrink-0" />
                <span>{label}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Bottom Attribution */}
        <div className="relative z-10 flex items-center justify-between text-xs text-slate-400 pt-6 border-t border-white/10">
          <span>{COMPANY_INFO.name}</span>
          <span>{COMPANY_INFO.locationShort}</span>
        </div>
      </aside>

      {/* RIGHT — Clean High-Craft Auth Form Workspace */}
      <div className="lg:col-span-7 xl:col-span-6 relative flex flex-col min-h-screen bg-gradient-to-br from-[#F8FBFF] via-white to-[#F1F7FF] dark:from-[#060d1b] dark:via-[#0a1428] dark:to-[#0d1930] overflow-y-auto">
        {/* Subtle top-right ambient tint */}
        <div
          className="pointer-events-none fixed top-0 right-0 w-96 h-96 rounded-full bg-[#398BFA]/8 blur-[100px]"
          aria-hidden="true"
        />

        {/* Top Bar */}
        <div className="relative z-10 px-5 sm:px-8 pt-6 pb-2 flex items-center justify-between">
          <div className="lg:hidden">
            <Link to="/" aria-label="RIKZEN Home">
              <RikzenLogo />
            </Link>
          </div>
          <Link
            to="/"
            className="ml-auto inline-flex items-center gap-1.5 text-xs sm:text-sm font-semibold text-[#172B4D] dark:text-slate-200 hover:text-[#398BFA] px-3.5 py-2 rounded-full border border-[#172B4D]/10 dark:border-white/12 bg-white/80 dark:bg-white/5 hover:border-[#398BFA]/35 shadow-xs transition-all"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            Back to Website
          </Link>
        </div>

        {/* Form Container */}
        <main className="relative z-10 flex-1 flex items-center justify-center px-5 sm:px-8 py-5 sm:py-8">
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
            className="w-full max-w-[440px] space-y-5"
          >
            {/* Segmented Login / Signup Switch */}
            {showModeTabs && (
              <div className="p-1.5 rounded-2xl bg-[#EBF3FF]/80 dark:bg-white/[0.06] border border-[#398BFA]/12 dark:border-white/10 grid grid-cols-2 gap-1">
                <Link
                  to="/login"
                  className={`relative py-2.5 rounded-xl text-center text-xs sm:text-sm font-bold transition-all ${
                    pathname === '/login'
                      ? 'bg-white dark:bg-[#172B4D] text-[#172B4D] dark:text-white shadow-sm'
                      : 'text-[#5A6B85] dark:text-slate-400 hover:text-[#172B4D] dark:hover:text-white'
                  }`}
                >
                  Sign In
                </Link>
                <Link
                  to="/signup"
                  className={`relative py-2.5 rounded-xl text-center text-xs sm:text-sm font-bold transition-all ${
                    pathname === '/signup'
                      ? 'bg-white dark:bg-[#172B4D] text-[#172B4D] dark:text-white shadow-sm'
                      : 'text-[#5A6B85] dark:text-slate-400 hover:text-[#172B4D] dark:hover:text-white'
                  }`}
                >
                  Create Account
                </Link>
              </div>
            )}

            <div className="rounded-3xl glass-card p-6 sm:p-8 space-y-6">
              <div className="space-y-1.5">
                <h1 className="font-display text-2xl sm:text-[28px] font-extrabold text-[#172B4D] dark:text-white tracking-tight">
                  {title}
                </h1>
                <p className="text-sm text-[#5A6B85] dark:text-slate-300 leading-relaxed">
                  {subtitle}
                </p>
              </div>

              <FirebaseNotice />

              {children}

              {footer && (
                <div className="pt-4 border-t border-[#172B4D]/8 dark:border-white/10 text-center text-xs sm:text-sm text-[#5A6B85] dark:text-slate-300">
                  {footer}
                </div>
              )}
            </div>

            <p className="text-center text-[11.5px] text-[#5A6B85] dark:text-slate-400 leading-relaxed">
              <ShieldCheck className="inline-block w-3.5 h-3.5 text-[#398BFA] mr-1.5 -mt-0.5 align-middle" />
              Secured with Firebase Authentication • {COMPANY_INFO.name}
            </p>
          </motion.div>
        </main>
      </div>
    </div>
  );
}
