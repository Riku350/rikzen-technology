import { useRef } from 'react';
import { motion, useScroll, useTransform } from 'framer-motion';
import { PROCESS_STEPS } from '../../lib/constants';

export function ProcessSection() {
  const containerRef = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({
    target: containerRef,
    offset: ['start 75%', 'end 65%'],
  });
  const lineScaleY = useTransform(scrollYProgress, [0, 1], [0, 1]);

  return (
    <section
      id="process"
      className="py-20 sm:py-28 bg-white dark:bg-[#0b1220] relative overflow-hidden"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-16 items-start">
          {/* Sticky Left Editorial Intro */}
          <div className="lg:col-span-5 lg:sticky lg:top-28 space-y-5">
            <span className="inline-flex items-center gap-2 font-mono text-xs font-semibold uppercase tracking-[0.2em] text-[#398BFA]">
              <span className="w-2 h-2 rounded-xs bg-[#398BFA]" />
              Our Development Process
            </span>
            <h2 className="font-display text-3xl sm:text-4xl font-extrabold tracking-tight text-[#172B4D] dark:text-white leading-tight">
              A clear 7-step journey from idea to launch.
            </h2>
            <p className="text-sm sm:text-base text-[#5A6B85] dark:text-slate-300 leading-relaxed">
              Every project follows a structured, transparent engineering workflow so you always know what is being designed, built, tested, and prepared for release.
            </p>
            <div className="p-5 rounded-2xl bg-[#F1F7FF] dark:bg-[#13203a] border border-[#398BFA]/15 text-sm text-[#263449] dark:text-slate-300">
              <p className="font-display font-bold text-[#172B4D] dark:text-white mb-1">
                Ready to start Step 01?
              </p>
              <p className="text-xs sm:text-sm text-[#5A6B85] dark:text-slate-300 mb-3">
                Share your goals and we will schedule a clear requirement discussion.
              </p>
              <a
                href="/#contact"
                className="btn-premium inline-flex items-center px-5 py-2.5 rounded-xl text-white text-xs font-semibold"
              >
                Start Requirement Discussion
              </a>
            </div>
          </div>

          {/* Right Scroll-Linked Vertical Timeline */}
          <div ref={containerRef} className="lg:col-span-7 relative pl-14 sm:pl-16 space-y-5">
            {/* Static background rail */}
            <div
              className="absolute left-5 sm:left-6 top-3 bottom-3 w-[2px] bg-[#DCEAFE] dark:bg-white/10 rounded-full"
              aria-hidden="true"
            />
            {/* Animated progress rail */}
            <motion.div
              style={{ scaleY: lineScaleY, transformOrigin: 'top' }}
              className="absolute left-5 sm:left-6 top-3 bottom-3 w-[2px] bg-gradient-to-b from-[#398BFA] via-[#A78BFA] to-[#A7E8D0] rounded-full"
              aria-hidden="true"
            />

            {PROCESS_STEPS.map((item, idx) => (
              <motion.div
                key={item.step}
                initial={{ opacity: 0, x: 16 }}
                whileInView={{ opacity: 1, x: 0 }}
                viewport={{ once: true, amount: 0.4 }}
                transition={{ duration: 0.4, delay: idx * 0.03 }}
                className="relative group"
              >
                {/* Step Number Badge on Rail */}
                <span className="absolute -left-14 sm:-left-16 top-4 w-10 h-10 sm:w-12 sm:h-12 rounded-2xl bg-[#F1F7FF] dark:bg-[#13203a] border-2 border-[#398BFA]/30 group-hover:bg-[#398BFA] group-hover:text-white group-hover:border-[#398BFA] text-[#172B4D] dark:text-white font-mono text-xs sm:text-sm font-bold flex items-center justify-center shadow-sm transition-colors duration-300">
                  {item.step}
                </span>

                <div className="rounded-2xl p-5 sm:p-6 glass-card hover:border-[#398BFA]/35 transition-all">
                  <h3 className="font-display text-lg font-bold text-[#172B4D] dark:text-white mb-1.5">
                    {item.title}
                  </h3>
                  <p className="text-sm text-[#5A6B85] dark:text-slate-300 leading-relaxed">
                    {item.description}
                  </p>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
