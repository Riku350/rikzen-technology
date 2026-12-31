import { useRef } from 'react';
import { motion, useMotionValue, useSpring, useTransform } from 'framer-motion';
import { ArrowRight, ArrowUpRight, ShieldCheck, Layers, Cpu } from 'lucide-react';
import rikzenBanner from '../../assets/rikzen-banner.jpg';
import { useSiteData } from '../../context/SiteDataContext';
import { sanitizeHttpUrl } from '../../lib/validation';

export function HeroSection() {
  const { settings } = useSiteData();
  const customBg = sanitizeHttpUrl(settings.heroBackgroundUrl);
  const stageRef = useRef<HTMLDivElement>(null);

  // Subtle interactive 3D parallax tilt for desktop showcase frame
  const mx = useMotionValue(0);
  const my = useMotionValue(0);
  const rotateY = useSpring(useTransform(mx, [-0.5, 0.5], [-3, 3]), { stiffness: 120, damping: 22 });
  const rotateX = useSpring(useTransform(my, [-0.5, 0.5], [2.5, -2.5]), { stiffness: 120, damping: 22 });

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    const rect = stageRef.current?.getBoundingClientRect();
    if (!rect) return;
    mx.set((e.clientX - rect.left) / rect.width - 0.5);
    my.set((e.clientY - rect.top) / rect.height - 0.5);
  };

  const handleMouseLeave = () => {
    mx.set(0);
    my.set(0);
  };

  const scrollTo = (id: string) => {
    const el = document.getElementById(id);
    if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  return (
    <section
      id="home"
      className="relative pt-24 pb-12 sm:pt-28 sm:pb-16 overflow-hidden bg-gradient-to-b from-[#EDF4FF] via-[#F7FAFF] to-white dark:from-[#060d1b] dark:via-[#0b152a] dark:to-[#060d1b]"
    >
      {/* Radial-masked precision architectural grid */}
      <div
        className="pointer-events-none absolute inset-0 hero-grid-bg"
        style={{
          maskImage: 'radial-gradient(ellipse 85% 75% at 50% 35%, #000 30%, transparent 100%)',
          WebkitMaskImage: 'radial-gradient(ellipse 85% 75% at 50% 35%, #000 30%, transparent 100%)',
        }}
        aria-hidden="true"
      />

      {/* Optional Admin-Uploaded Hero Background */}
      {customBg && (
        <div
          className="absolute inset-0 bg-cover bg-center opacity-15 dark:opacity-10 pointer-events-none"
          style={{ backgroundImage: `url("${customBg}")` }}
          aria-hidden="true"
        />
      )}

      {/* Animated Aurora Ambient Mesh */}
      <div
        className="pointer-events-none absolute -top-28 -left-24 w-[520px] h-[520px] rounded-full bg-[#398BFA]/20 blur-[120px] animate-aurora-a"
        aria-hidden="true"
      />
      <div
        className="pointer-events-none absolute top-1/4 -right-28 w-[500px] h-[500px] rounded-full bg-[#A78BFA]/20 blur-[120px] animate-aurora-b"
        aria-hidden="true"
      />
      <div
        className="pointer-events-none absolute -bottom-16 left-1/3 w-[380px] h-[380px] rounded-full bg-[#A7E8D0]/26 blur-[110px]"
        aria-hidden="true"
      />

      <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 w-full space-y-8 sm:space-y-10">
        {/* Full-Width 16:9 RIKZEN TECHNOLOGY Hero Banner */}
        <div
          ref={stageRef}
          onMouseMove={handleMouseMove}
          onMouseLeave={handleMouseLeave}
          style={{ perspective: 1400 }}
          className="relative mx-auto w-full"
        >
          <motion.div
            initial={{ opacity: 0, y: 18, scale: 0.985 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
            style={{ rotateX, rotateY, transformStyle: 'preserve-3d' }}
            className="relative"
          >
            {/* Outer Ambient Glow */}
            <div
              className="pointer-events-none absolute -inset-3 sm:-inset-5 rounded-[36px] bg-gradient-to-tr from-[#398BFA]/25 via-[#A78BFA]/18 to-[#A7E8D0]/25 blur-3xl opacity-80"
              aria-hidden="true"
            />

            {/* Sleek Glass Showcase Frame (strict 16:9 aspect ratio, zero cropping) */}
            <div className="relative rounded-[22px] sm:rounded-[30px] glass-card p-1.5 sm:p-2.5 border border-white/80 dark:border-white/12 shadow-[0_32px_80px_-28px_rgba(23,43,77,0.32)]">
              <div className="relative w-full aspect-video rounded-[16px] sm:rounded-[22px] overflow-hidden bg-[#EAF2FF] dark:bg-[#091326]">
                <img
                  src={rikzenBanner}
                  alt="RIKZEN TECHNOLOGY — Founder & CEO Riku Kumar — Building Digital Experiences That Move Businesses Forward"
                  className="w-full h-full object-cover object-center select-none"
                  width={1920}
                  height={1080}
                  fetchPriority="high"
                />
              </div>
            </div>
          </motion.div>
        </div>

        {/* Accessible SEO H1 + Interactive CTAs + Capability Pills */}
        <motion.div
          initial={{ opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.45, delay: 0.16 }}
          className="flex flex-col lg:flex-row lg:items-center justify-between gap-6 px-1"
        >
          <div className="space-y-2 max-w-2xl">
            <h1 className="font-display text-2xl sm:text-3xl font-extrabold tracking-tight text-[#0F1E38] dark:text-white leading-tight">
              {settings.heroHeadline}
            </h1>
            <p className="text-sm sm:text-[15px] text-[#4C5E78] dark:text-slate-300 leading-relaxed">
              {settings.heroDescription}
            </p>
            <div className="pt-1.5 flex flex-wrap items-center gap-2 text-xs font-semibold text-[#263449] dark:text-slate-200">
              {[
                { icon: Layers, label: 'Web & Mobile Apps', tint: 'text-[#398BFA]' },
                { icon: Cpu, label: 'Business Automation', tint: 'text-[#8B6BF5]' },
                { icon: ShieldCheck, label: 'Secure Architecture', tint: 'text-emerald-500' },
              ].map(({ icon: Icon, label, tint }) => (
                <span
                  key={label}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-white/80 dark:bg-white/[0.05] border border-[#172B4D]/8 dark:border-white/10"
                >
                  <Icon className={`w-3.5 h-3.5 ${tint}`} />
                  {label}
                </span>
              ))}
            </div>
          </div>

          <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 shrink-0">
            <button
              type="button"
              onClick={() => scrollTo('portfolio')}
              className="btn-premium group inline-flex items-center justify-center gap-2 px-7 py-3.5 rounded-2xl text-white font-semibold text-sm cursor-pointer"
            >
              Explore Our Work
              <ArrowUpRight className="w-4 h-4 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
            </button>

            <button
              type="button"
              onClick={() => scrollTo('contact')}
              className="group inline-flex items-center justify-center gap-2 px-7 py-3.5 rounded-2xl bg-white/90 dark:bg-white/[0.06] hover:bg-white dark:hover:bg-white/[0.12] text-[#172B4D] dark:text-white font-semibold text-sm border border-[#172B4D]/12 dark:border-white/15 shadow-sm hover:shadow-md transition-all cursor-pointer"
            >
              Start Your Project
              <ArrowRight className="w-4 h-4 text-[#398BFA] transition-transform group-hover:translate-x-0.5" />
            </button>
          </div>
        </motion.div>
      </div>
    </section>
  );
}
