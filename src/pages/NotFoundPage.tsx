import { Link } from 'react-router-dom';
import { Home, ArrowLeft } from 'lucide-react';
import { RikzenLogo } from '../components/RikzenLogo';
import { PageMeta } from '../components/PageMeta';

export function NotFoundPage() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-[#F1F7FF] via-white to-[#F4F0FF] dark:from-[#0b1220] dark:via-[#0f1a2e] dark:to-[#131a33] hero-grid-bg flex flex-col items-center justify-center px-4 text-center">
      <PageMeta title="404 Page Not Found — RIKZEN TECHNOLOGY" />
      <div className="mb-8">
        <RikzenLogo />
      </div>
      <div className="glass-card rounded-3xl p-8 sm:p-12 max-w-lg w-full space-y-5">
        <p className="font-display text-7xl sm:text-8xl font-extrabold text-brand-gradient leading-none">
          404
        </p>
        <h1 className="font-display text-2xl font-bold text-[#172B4D] dark:text-white">
          Page not found
        </h1>
        <p className="text-sm text-[#5A6B85] dark:text-slate-300 leading-relaxed">
          The page you are looking for may have moved or does not exist. Let&apos;s get you back to RIKZEN TECHNOLOGY.
        </p>
        <div className="flex flex-col sm:flex-row gap-3 justify-center pt-2">
          <Link
            to="/"
            className="inline-flex items-center justify-center gap-2 px-6 py-3 rounded-2xl bg-[#398BFA] hover:bg-[#256EE0] text-white text-sm font-semibold shadow-md transition-colors"
          >
            <Home className="w-4 h-4" /> Go to Homepage
          </Link>
          <button
            type="button"
            onClick={() => window.history.back()}
            className="inline-flex items-center justify-center gap-2 px-6 py-3 rounded-2xl border border-[#172B4D]/15 dark:border-white/20 text-[#172B4D] dark:text-white text-sm font-semibold hover:bg-white/60 dark:hover:bg-white/10 transition-colors cursor-pointer"
          >
            <ArrowLeft className="w-4 h-4" /> Go Back
          </button>
        </div>
      </div>
    </div>
  );
}
