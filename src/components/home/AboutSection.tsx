import { motion } from 'framer-motion';
import { Compass, MapPin, UserCheck, Target } from 'lucide-react';
import { useSiteData } from '../../context/SiteDataContext';

export function AboutSection() {
  const { settings } = useSiteData();

  return (
    <section id="about" className="py-20 sm:py-28 bg-white dark:bg-[#0b1220] relative overflow-hidden">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-start">
          {/* Editorial Left Column */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.25 }}
            transition={{ duration: 0.5 }}
            className="lg:col-span-6 space-y-6"
          >
            <span className="inline-flex items-center gap-2 font-mono text-xs font-semibold uppercase tracking-[0.2em] text-[#398BFA]">
              <span className="w-2 h-2 rounded-xs bg-[#398BFA]" />
              About RIKZEN TECHNOLOGY
            </span>

            <h2 className="font-display text-3xl sm:text-4xl font-extrabold tracking-tight text-[#172B4D] dark:text-white leading-tight">
              {settings.introHeading}
            </h2>

            <p className="text-base leading-relaxed text-[#5A6B85] dark:text-slate-300">
              {settings.introBody}
            </p>

            <div className="flex flex-wrap gap-3 pt-2">
              <span className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-[#F1F7FF] dark:bg-white/5 border border-[#398BFA]/15 text-sm font-medium text-[#172B4D] dark:text-slate-200">
                <UserCheck className="w-4 h-4 text-[#398BFA]" />
                Founder: {settings.founderName}
              </span>
              <span className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-[#F1F7FF] dark:bg-white/5 border border-[#398BFA]/15 text-sm font-medium text-[#172B4D] dark:text-slate-200">
                <MapPin className="w-4 h-4 text-[#A78BFA]" />
                Bettiah, West Champaran, Bihar
              </span>
            </div>
          </motion.div>

          {/* Vision & Approach Glass Cards */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.25 }}
            transition={{ duration: 0.5, delay: 0.1 }}
            className="lg:col-span-6 grid grid-cols-1 sm:grid-cols-2 gap-5"
          >
            <div className="sm:col-span-2 rounded-3xl p-7 bg-gradient-to-br from-[#F1F7FF] via-white to-[#F7F3FF] dark:from-[#13203a] dark:via-[#111c33] dark:to-[#1a1f3d] border border-[#398BFA]/15 shadow-sm">
              <div className="w-11 h-11 rounded-2xl bg-[#398BFA] text-white flex items-center justify-center shadow-md shadow-[#398BFA]/25 mb-5">
                <Compass className="w-5 h-5" />
              </div>
              <h3 className="font-display text-lg font-bold text-[#172B4D] dark:text-white mb-2">
                Our Vision
              </h3>
              <p className="text-sm sm:text-[15px] leading-relaxed text-[#263449] dark:text-slate-300">
                {settings.visionStatement}
              </p>
            </div>

            <div className="rounded-3xl p-6 glass-card">
              <div className="w-10 h-10 rounded-xl bg-[#A7E8D0]/55 dark:bg-[#A7E8D0]/20 text-[#172B4D] dark:text-[#A7E8D0] flex items-center justify-center mb-4">
                <Target className="w-5 h-5" />
              </div>
              <h3 className="font-display text-base font-bold text-[#172B4D] dark:text-white mb-1.5">
                Purpose-Driven Craft
              </h3>
              <p className="text-sm leading-relaxed text-[#5A6B85] dark:text-slate-300">
                Clean interfaces, resilient architecture, and clear workflows tailored to solve practical business problems.
              </p>
            </div>

            <div className="rounded-3xl p-6 bg-[#172B4D] text-white border border-white/10 shadow-lg">
              <p className="font-mono text-[11px] uppercase tracking-[0.2em] text-[#A7E8D0] mb-3">
                Brand Promise
              </p>
              <p className="font-display text-xl font-extrabold leading-snug">
                &ldquo;{settings.tagline}&rdquo;
              </p>
              <p className="text-xs text-slate-300 mt-3 leading-relaxed">
                From initial concept discussion to deployment and maintenance, we work alongside you with transparency.
              </p>
            </div>
          </motion.div>
        </div>
      </div>
    </section>
  );
}
