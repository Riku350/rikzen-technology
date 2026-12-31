import { useId, type ReactNode } from 'react';
import { Smartphone, Globe, ShieldCheck, Layers, Server, Cloud } from 'lucide-react';
import { TECH_STACK_ROW_1, TECH_STACK_ROW_2 } from '../../lib/constants';

function BrandBadge({ name, uid }: { name: string; uid: string }): { icon: ReactNode; bg: string; ring: string } {
  switch (name) {
    case 'React':
      return {
        bg: 'bg-[#61DAFB]/12',
        ring: 'border-[#61DAFB]/30',
        icon: (
          <svg viewBox="0 0 24 24" className="w-4 h-4" fill="none" aria-hidden="true">
            <circle cx="12" cy="12" r="2.1" fill="#00B8D9" />
            <ellipse cx="12" cy="12" rx="10" ry="3.9" stroke="#00B8D9" strokeWidth="1.4" />
            <ellipse cx="12" cy="12" rx="10" ry="3.9" transform="rotate(60 12 12)" stroke="#00B8D9" strokeWidth="1.4" />
            <ellipse cx="12" cy="12" rx="10" ry="3.9" transform="rotate(120 12 12)" stroke="#00B8D9" strokeWidth="1.4" />
          </svg>
        ),
      };
    case 'TypeScript':
      return {
        bg: 'bg-[#3178C6]/12',
        ring: 'border-[#3178C6]/30',
        icon: (
          <svg viewBox="0 0 24 24" className="w-4 h-4" aria-hidden="true">
            <rect width="24" height="24" rx="5" fill="#3178C6" />
            <text x="12" y="16.5" textAnchor="middle" fill="#FFFFFF" fontSize="10.5" fontWeight="800" fontFamily="Inter, sans-serif">
              TS
            </text>
          </svg>
        ),
      };
    case 'Tailwind CSS':
      return {
        bg: 'bg-[#06B6D4]/12',
        ring: 'border-[#06B6D4]/30',
        icon: (
          <svg viewBox="0 0 24 24" className="w-4 h-4" aria-hidden="true">
            <path
              fill="#06B6D4"
              d="M12 6c-2.67 0-4.33 1.33-5 4 1-1.33 2.17-1.83 3.5-1.5.76.19 1.31.74 1.91 1.35.98 1 2.09 2.15 4.59 2.15 2.67 0 4.33-1.33 5-4-1 1.33-2.17 1.83-3.5 1.5-.76-.19-1.31-.74-1.91-1.35C15.61 7.15 14.5 6 12 6ZM7 12c-2.67 0-4.33 1.33-5 4 1-1.33 2.17-1.83 3.5-1.5.76.19 1.31.74 1.91 1.35.98 1 2.09 2.15 4.59 2.15 2.67 0 4.33-1.33 5-4-1 1.33-2.17 1.83-3.5 1.5-.76-.19-1.31-.74-1.91-1.35C10.61 13.15 9.5 12 7 12Z"
            />
          </svg>
        ),
      };
    case 'Firebase Auth':
      return {
        bg: 'bg-[#FFA000]/14',
        ring: 'border-[#FFA000]/35',
        icon: (
          <svg viewBox="0 0 24 24" className="w-4 h-4" aria-hidden="true">
            <path fill="#FFA000" d="M5.2 18.2 7.5 3.6c.1-.7 1-.9 1.4-.3l2.9 5.4-6.6 9.5Z" />
            <path fill="#F57C00" d="m11.8 8.7 2.1-3.9c.3-.6 1.2-.5 1.4.2l3.5 13.2-7-9.5Z" />
            <path fill="#FFCA28" d="M5.2 18.2 12 22l6.8-3.8-3.3-7.6c-.2-.5-.8-.7-1.3-.3l-9 7.9Z" />
          </svg>
        ),
      };
    case 'Cloud Firestore':
      return {
        bg: 'bg-[#FF9100]/14',
        ring: 'border-[#FF9100]/35',
        icon: (
          <svg viewBox="0 0 24 24" className="w-4 h-4" aria-hidden="true">
            <path fill="#FFA000" d="M12 2 4 5.6v3.2L12 12l8-3.2V5.6L12 2Z" />
            <path fill="#FFCA28" d="M4 11.4v3.2L12 18l8-3.4v-3.2L12 14.8 4 11.4Z" />
            <path fill="#F57C00" d="M4 17.2v1.6L12 22l8-3.2v-1.6l-8 3.2-8-3.2Z" />
          </svg>
        ),
      };
    case 'Firebase Storage':
      return {
        bg: 'bg-[#F57C00]/12',
        ring: 'border-[#F57C00]/30',
        icon: (
          <svg viewBox="0 0 24 24" className="w-4 h-4" aria-hidden="true">
            <rect x="3" y="4" width="18" height="16" rx="3" fill="#FFCA28" />
            <path d="M3 10h18v7a3 3 0 0 1-3 3H6a3 3 0 0 1-3-3v-7Z" fill="#FFA000" />
            <rect x="8.5" y="13" width="7" height="2.4" rx="1.2" fill="#FFFFFF" />
          </svg>
        ),
      };
    case 'Cloud Functions':
      return {
        bg: 'bg-[#4285F4]/12',
        ring: 'border-[#4285F4]/30',
        icon: (
          <svg viewBox="0 0 24 24" className="w-4 h-4" fill="none" aria-hidden="true">
            <path d="M8.5 7 3.5 12l5 5M15.5 7l5 5-5 5" stroke="#4285F4" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
            <circle cx="12" cy="12" r="1.6" fill="#34A853" />
          </svg>
        ),
      };
    case 'Vite':
      return {
        bg: 'bg-[#646CFF]/12',
        ring: 'border-[#646CFF]/30',
        icon: (
          <svg viewBox="0 0 24 24" className="w-4 h-4" aria-hidden="true">
            <defs>
              <linearGradient id={`vite-${uid}`} x1="0" y1="0" x2="1" y2="1">
                <stop offset="0%" stopColor="#41D1FF" />
                <stop offset="100%" stopColor="#BD34FE" />
              </linearGradient>
            </defs>
            <path fill={`url(#vite-${uid})`} d="M21.2 4.6 12.6 20.1c-.3.5-1 .5-1.3 0L2.8 4.6c-.3-.6.2-1.3.9-1.1l8.1 1.5c.1 0 .3 0 .4 0l8.1-1.5c.7-.2 1.2.5.9 1.1Z" />
            <path fill="#FFD62E" d="M16.2 2.4 10.3 3.5c-.2 0-.4.2-.4.4l-.4 6.1c0 .3.3.5.6.4l1.7-.4c.3-.1.6.2.5.5l-.5 2.4c-.1.3.2.6.5.5l1-.3c.3-.1.6.2.5.5l-.8 3.8c-.1.3.4.5.6.2l.2-.3 5.2-10.3c.1-.3-.1-.6-.4-.5l-1.7.3c-.3.1-.6-.2-.5-.5l1.1-3.8c.1-.3-.2-.6-.5-.5Z" />
          </svg>
        ),
      };
    case 'Node.js':
      return {
        bg: 'bg-[#339933]/12',
        ring: 'border-[#339933]/30',
        icon: (
          <svg viewBox="0 0 24 24" className="w-4 h-4" aria-hidden="true">
            <path fill="#339933" d="M12 2 3.5 6.9v9.8L12 21.6l8.5-4.9V6.9L12 2Z" />
            <text x="12" y="15.2" textAnchor="middle" fill="#FFFFFF" fontSize="7.5" fontWeight="800" fontFamily="Inter, sans-serif">
              JS
            </text>
          </svg>
        ),
      };
    case 'Android':
      return {
        bg: 'bg-[#3DDC84]/15',
        ring: 'border-[#3DDC84]/35',
        icon: (
          <svg viewBox="0 0 24 24" className="w-4 h-4" aria-hidden="true">
            <path fill="#3DDC84" d="M7.6 9.5 6 6.8a.5.5 0 1 1 .9-.5l1.6 2.8a7.4 7.4 0 0 1 7 0l1.6-2.8a.5.5 0 1 1 .9.5l-1.6 2.7A6.6 6.6 0 0 1 19 14.8v1.2a1 1 0 0 1-1 1H6a1 1 0 0 1-1-1v-1.2a6.6 6.6 0 0 1 2.6-5.3Z" />
            <circle cx="9.2" cy="13.2" r="0.9" fill="#FFFFFF" />
            <circle cx="14.8" cy="13.2" r="0.9" fill="#FFFFFF" />
          </svg>
        ),
      };
    case 'Kotlin':
      return {
        bg: 'bg-[#7F52FF]/12',
        ring: 'border-[#7F52FF]/30',
        icon: (
          <svg viewBox="0 0 24 24" className="w-4 h-4" aria-hidden="true">
            <defs>
              <linearGradient id={`kotlin-${uid}`} x1="0" y1="1" x2="1" y2="0">
                <stop offset="0%" stopColor="#E44857" />
                <stop offset="55%" stopColor="#C711E1" />
                <stop offset="100%" stopColor="#7F52FF" />
              </linearGradient>
            </defs>
            <path fill={`url(#kotlin-${uid})`} d="M3 3h18L12 12l9 9H3V3Z" />
          </svg>
        ),
      };
    case 'REST APIs':
      return {
        bg: 'bg-[#0EA5E9]/12',
        ring: 'border-[#0EA5E9]/30',
        icon: <Server className="w-3.5 h-3.5 text-[#0EA5E9]" />,
      };
    case 'Security Rules':
      return {
        bg: 'bg-[#10B981]/12',
        ring: 'border-[#10B981]/30',
        icon: <ShieldCheck className="w-3.5 h-3.5 text-[#10B981]" />,
      };
    case 'UI/UX Systems':
      return {
        bg: 'bg-[#A259FF]/12',
        ring: 'border-[#A259FF]/30',
        icon: <Layers className="w-3.5 h-3.5 text-[#A259FF]" />,
      };
    case 'Responsive Web':
      return {
        bg: 'bg-[#398BFA]/12',
        ring: 'border-[#398BFA]/30',
        icon: <Smartphone className="w-3.5 h-3.5 text-[#398BFA]" />,
      };
    case 'Framer Motion':
      return {
        bg: 'bg-[#E11D84]/10',
        ring: 'border-[#E11D84]/25',
        icon: (
          <svg viewBox="0 0 24 24" className="w-4 h-4" aria-hidden="true">
            <path fill="#0055FF" d="M5 3h14v6h-7L5 3Z" />
            <path fill="#8A3FFC" d="M5 9h7l7 6H5V9Z" />
            <path fill="#FF2B97" d="M5 15h7v6l-7-6Z" />
          </svg>
        ),
      };
    case 'Cloud Hosting':
      return {
        bg: 'bg-[#4285F4]/12',
        ring: 'border-[#4285F4]/30',
        icon: <Cloud className="w-3.5 h-3.5 text-[#4285F4]" />,
      };
    case 'Git & CI/CD':
      return {
        bg: 'bg-[#F05032]/12',
        ring: 'border-[#F05032]/30',
        icon: (
          <svg viewBox="0 0 24 24" className="w-4 h-4" aria-hidden="true">
            <rect x="4" y="4" width="16" height="16" rx="3" transform="rotate(45 12 12)" fill="#F05032" />
            <circle cx="12" cy="8.2" r="1.4" fill="#FFFFFF" />
            <circle cx="12" cy="15.8" r="1.4" fill="#FFFFFF" />
            <circle cx="15.6" cy="12" r="1.4" fill="#FFFFFF" />
            <path d="M12 8.2v7.6M12 8.2l3.6 3.8" stroke="#FFFFFF" strokeWidth="1.2" />
          </svg>
        ),
      };
    default:
      return {
        bg: 'bg-[#398BFA]/12',
        ring: 'border-[#398BFA]/30',
        icon: <Globe className="w-3.5 h-3.5 text-[#398BFA]" />,
      };
  }
}

function TechPill({ name }: { name: string }) {
  const uid = useId().replace(/:/g, '');
  const { icon, bg, ring } = BrandBadge({ name, uid });
  return (
    <span className="group inline-flex items-center gap-2.5 pl-2 pr-4.5 py-2 rounded-2xl bg-white dark:bg-[#13203a] border border-[#172B4D]/8 dark:border-white/10 text-sm font-semibold text-[#172B4D] dark:text-slate-100 shadow-sm hover:shadow-md hover:border-[#398BFA]/40 hover:-translate-y-0.5 transition-all whitespace-nowrap">
      <span className={`w-7 h-7 rounded-xl border ${bg} ${ring} flex items-center justify-center shrink-0`}>
        {icon}
      </span>
      <span>{name}</span>
    </span>
  );
}

export function TechStackSection() {
  const row1 = [...TECH_STACK_ROW_1, ...TECH_STACK_ROW_1, ...TECH_STACK_ROW_1];
  const row2 = [...TECH_STACK_ROW_2, ...TECH_STACK_ROW_2, ...TECH_STACK_ROW_2];

  return (
    <section className="py-16 sm:py-20 bg-[#F1F7FF] dark:bg-[#0a1324] overflow-hidden border-y border-[#398BFA]/10 dark:border-white/8 relative">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mb-9 text-center space-y-2">
        <p className="font-mono text-xs font-semibold uppercase tracking-[0.22em] text-[#398BFA]">
          Modern Engineering Stack
        </p>
        <p className="text-xs sm:text-sm text-[#5A6B85] dark:text-slate-400">
          Powered by battle-tested frameworks, cloud infrastructure &amp; security tools
        </p>
      </div>

      {/* Smooth side edge fade masks */}
      <div className="relative">
        <div
          className="pointer-events-none absolute inset-y-0 left-0 w-14 sm:w-28 z-10 bg-gradient-to-r from-[#F1F7FF] dark:from-[#0a1324] to-transparent"
          aria-hidden="true"
        />
        <div
          className="pointer-events-none absolute inset-y-0 right-0 w-14 sm:w-28 z-10 bg-gradient-to-l from-[#F1F7FF] dark:from-[#0a1324] to-transparent"
          aria-hidden="true"
        />

        <div className="space-y-4 py-1">
          <div className="overflow-hidden">
            <div className="animate-marquee flex gap-3.5 pr-3.5">
              {row1.map((tech, idx) => (
                <TechPill key={`r1-${tech}-${idx}`} name={tech} />
              ))}
            </div>
          </div>

          <div className="overflow-hidden">
            <div className="animate-marquee-reverse flex gap-3.5 pr-3.5">
              {row2.map((tech, idx) => (
                <TechPill key={`r2-${tech}-${idx}`} name={tech} />
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
