import { useMemo, useState } from 'react';
import { motion } from 'framer-motion';
import { ArrowUpRight } from 'lucide-react';
import { DynamicIcon } from '../DynamicIcon';
import { SpotlightCard } from '../SpotlightCard';
import { useSiteData } from '../../context/SiteDataContext';

export function ServicesSection() {
  const { services } = useSiteData();
  const [activeCat, setActiveCat] = useState('All');

  const categories = useMemo(() => {
    const unique = new Set(services.map((s) => s.category || 'Software'));
    return ['All', ...Array.from(unique)];
  }, [services]);

  const filtered = useMemo(() => {
    if (activeCat === 'All') return services;
    return services.filter((s) => (s.category || 'Software') === activeCat);
  }, [services, activeCat]);

  const handleEnquire = (serviceTitle: string) => {
    const selectEl = document.getElementById('enquiry-service-select') as HTMLSelectElement | null;
    if (selectEl) {
      selectEl.value = serviceTitle;
      selectEl.dispatchEvent(new Event('change', { bubbles: true }));
    }
    const contactEl = document.getElementById('contact');
    if (contactEl) contactEl.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  return (
    <section
      id="services"
      className="py-20 sm:py-28 bg-gradient-to-b from-[#F1F7FF] via-[#F6FAFF] to-[#F1F7FF] dark:from-[#0a1324] dark:via-[#0d182d] dark:to-[#0a1324] relative overflow-hidden"
    >
      <div className="pointer-events-none absolute inset-0 dot-pattern-bg opacity-45" aria-hidden="true" />

      <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-end mb-10">
          <div className="lg:col-span-7 space-y-3">
            <span className="inline-flex items-center gap-2 font-mono text-xs font-semibold uppercase tracking-[0.2em] text-[#398BFA]">
              <span className="w-2 h-2 rounded-xs bg-[#398BFA]" />
              Our Services
            </span>
            <h2 className="font-display text-3xl sm:text-4xl lg:text-[2.6rem] font-extrabold tracking-tight text-[#0F1E38] dark:text-white leading-[1.1]">
              End-to-end software &amp; digital craftsmanship.
            </h2>
          </div>
          <p className="lg:col-span-5 text-sm sm:text-base text-[#5A6B85] dark:text-slate-300 leading-relaxed">
            From high-converting business websites and Android apps to complete management systems, Firebase clouds, and intelligent automation.
          </p>
        </div>

        {/* Animated Category Filter Pills */}
        <div className="flex flex-wrap gap-2 mb-10">
          {categories.map((cat) => {
            const isActive = activeCat === cat;
            return (
              <button
                key={cat}
                type="button"
                onClick={() => setActiveCat(cat)}
                className={`relative px-4 py-2 rounded-full text-xs sm:text-sm font-semibold transition-colors cursor-pointer ${
                  isActive
                    ? 'text-white'
                    : 'text-[#263449] dark:text-slate-200 bg-white/80 dark:bg-white/[0.05] border border-[#172B4D]/8 dark:border-white/10 hover:border-[#398BFA]/40'
                }`}
              >
                {isActive && (
                  <motion.span
                    layoutId="serviceFilterPill"
                    transition={{ type: 'spring', stiffness: 400, damping: 32 }}
                    className="absolute inset-0 rounded-full bg-gradient-to-r from-[#172B4D] to-[#24467c] dark:from-[#398BFA] dark:to-[#1F6FEB] shadow-md"
                  />
                )}
                <span className="relative z-10">{cat}</span>
              </button>
            );
          })}
        </div>

        {/* Spotlight Bento Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {filtered.map((service, idx) => (
            <motion.div
              key={`${activeCat}-${service.id}`}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.24, delay: Math.min(idx * 0.02, 0.14) }}
            >
              <SpotlightCard
                className="group h-full rounded-3xl p-6 glass-card hover:border-[#398BFA]/40 hover:-translate-y-1 transition-all duration-300"
                spotlightColor="rgba(57, 139, 250, 0.14)"
              >
                <div className="flex items-start justify-between gap-4 mb-5">
                  <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-[#F1F7FF] to-[#E2EEFF] dark:from-[#398BFA]/20 dark:to-[#A78BFA]/15 text-[#398BFA] group-hover:from-[#398BFA] group-hover:to-[#1F6FEB] group-hover:text-white group-hover:shadow-lg group-hover:shadow-[#398BFA]/25 transition-all duration-300 flex items-center justify-center shrink-0">
                    <DynamicIcon name={service.iconName} className="w-5 h-5" />
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="font-mono text-[10px] font-bold text-[#398BFA]/70">
                      {String(service.order || idx + 1).padStart(2, '0')}
                    </span>
                    {service.category && (
                      <span className="font-mono text-[10px] font-semibold uppercase tracking-wider px-2.5 py-1 rounded-full bg-[#F1F7FF] dark:bg-white/[0.07] text-[#5A6B85] dark:text-slate-300 border border-[#172B4D]/6 dark:border-white/8">
                        {service.category}
                      </span>
                    )}
                  </div>
                </div>

                <h3 className="font-display text-lg font-bold text-[#0F1E38] dark:text-white mb-2 group-hover:text-[#398BFA] dark:group-hover:text-[#70B0FF] transition-colors">
                  {service.title}
                </h3>

                <p className="text-sm leading-relaxed text-[#5A6B85] dark:text-slate-300 flex-1">
                  {service.description}
                </p>

                <button
                  type="button"
                  onClick={() => handleEnquire(service.title)}
                  className="mt-5 inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-[#F1F7FF] dark:bg-white/[0.06] group-hover:bg-[#398BFA] text-xs font-semibold text-[#172B4D] dark:text-slate-200 group-hover:text-white transition-all self-start cursor-pointer"
                >
                  Discuss service
                  <ArrowUpRight className="w-3.5 h-3.5 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                </button>
              </SpotlightCard>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}
