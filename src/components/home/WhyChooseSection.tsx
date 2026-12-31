import { motion } from 'framer-motion';
import { DynamicIcon } from '../DynamicIcon';
import { SpotlightCard } from '../SpotlightCard';
import { WHY_CHOOSE_ITEMS } from '../../lib/constants';

export function WhyChooseSection() {
  return (
    <section
      id="why-choose"
      className="py-20 sm:py-28 bg-[#091326] text-white relative overflow-hidden"
    >
      {/* Ambient Aurora */}
      <div
        className="pointer-events-none absolute -top-24 right-0 w-[440px] h-[440px] rounded-full bg-[#398BFA]/22 blur-[130px] animate-aurora-a"
        aria-hidden="true"
      />
      <div
        className="pointer-events-none absolute bottom-0 left-0 w-[380px] h-[380px] rounded-full bg-[#A7E8D0]/12 blur-[120px] animate-aurora-b"
        aria-hidden="true"
      />
      <div
        className="pointer-events-none absolute inset-0 opacity-[0.09]"
        style={{
          backgroundImage:
            'linear-gradient(to right, rgba(255,255,255,0.2) 1px, transparent 1px), linear-gradient(to bottom, rgba(255,255,255,0.2) 1px, transparent 1px)',
          backgroundSize: '56px 56px',
        }}
        aria-hidden="true"
      />

      <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-end mb-14">
          <div className="lg:col-span-7 space-y-3">
            <span className="inline-flex items-center gap-2 font-mono text-xs font-semibold uppercase tracking-[0.2em] text-[#A7E8D0]">
              <span className="w-2 h-2 rounded-xs bg-[#A7E8D0]" />
              Why Choose RIKZEN?
            </span>
            <h2 className="font-display text-3xl sm:text-4xl lg:text-[2.6rem] font-extrabold tracking-tight text-white leading-[1.1]">
              Built on honest engineering &amp; long-term trust.
            </h2>
          </div>
          <p className="lg:col-span-5 text-sm sm:text-base text-slate-300 leading-relaxed">
            No exaggerated claims, fake counters, or shortcuts. Every decision reflects our seven core principles of software craftsmanship.
          </p>
        </div>

        {/* Unified Spotlight Hairline Bento Grid */}
        <div className="rounded-[30px] border border-white/12 bg-white/[0.025] backdrop-blur-md overflow-hidden grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4">
          {WHY_CHOOSE_ITEMS.map((item, idx) => (
            <motion.div
              key={item.title}
              initial={{ opacity: 0, y: 12 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.12 }}
              transition={{ duration: 0.35, delay: idx * 0.04 }}
              className={`border-white/10 border-b sm:border-r ${
                idx === 6 ? 'lg:col-span-2 bg-gradient-to-br from-[#398BFA]/16 to-[#A78BFA]/12' : ''
              }`}
            >
              <SpotlightCard
                spotlightColor="rgba(112, 176, 255, 0.16)"
                className="p-7 h-full"
              >
                <div className="flex items-center justify-between mb-6">
                  <div className="w-11 h-11 rounded-2xl bg-[#398BFA]/18 text-[#A7E8D0] flex items-center justify-center border border-[#398BFA]/35 shadow-inner">
                    <DynamicIcon name={item.iconName} className="w-5 h-5" />
                  </div>
                  <span className="font-mono text-[11px] font-bold text-white/30">
                    {String(idx + 1).padStart(2, '0')}
                  </span>
                </div>
                <h3 className="font-display text-lg font-bold text-white mb-2">
                  {item.title}
                </h3>
                <p className="text-sm text-slate-300/90 leading-relaxed">
                  {item.description}
                </p>
              </SpotlightCard>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}
