import { motion } from 'framer-motion';
import { ArrowUpRight } from 'lucide-react';
import { DynamicIcon } from '../DynamicIcon';
import { SpotlightCard } from '../SpotlightCard';
import { useSiteData } from '../../context/SiteDataContext';
import { sanitizeHttpUrl } from '../../lib/validation';
import type { ProductStatus } from '../../types';

const STATUS_STYLES: Record<ProductStatus, string> = {
  Live: 'bg-emerald-500/18 text-emerald-800 dark:bg-emerald-500/20 dark:text-[#A7E8D0] border-emerald-400/40',
  Development: 'bg-[#398BFA]/15 text-[#1757c2] dark:bg-[#398BFA]/25 dark:text-[#8ec0ff] border-[#398BFA]/35',
  'Coming Soon': 'bg-[#A78BFA]/18 text-[#5638c7] dark:bg-[#A78BFA]/22 dark:text-[#d0c1ff] border-[#A78BFA]/35',
};

const BANNER_GRADIENTS: Record<string, string> = {
  blue: 'from-[#172B4D] via-[#22509E] to-[#398BFA]',
  lavender: 'from-[#1F1A45] via-[#4C39A8] to-[#A78BFA]',
  mint: 'from-[#0D3431] via-[#1B7365] to-[#63D3AE]',
  navy: 'from-[#091326] via-[#172B4D] to-[#2B4E87]',
};

const SPOTLIGHT_MAP: Record<string, string> = {
  blue: 'rgba(57, 139, 250, 0.14)',
  lavender: 'rgba(167, 139, 250, 0.16)',
  mint: 'rgba(99, 211, 174, 0.16)',
  navy: 'rgba(57, 139, 250, 0.12)',
};

export function ProductsSection() {
  const { products } = useSiteData();

  return (
    <section
      id="products"
      className="py-20 sm:py-28 bg-gradient-to-b from-[#F1F7FF] to-white dark:from-[#0a1324] dark:to-[#060d1b]"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-end mb-14">
          <div className="lg:col-span-7 space-y-3">
            <span className="inline-flex items-center gap-2 font-mono text-xs font-semibold uppercase tracking-[0.2em] text-[#398BFA]">
              <span className="w-2 h-2 rounded-xs bg-[#398BFA]" />
              Our Products
            </span>
            <h2 className="font-display text-3xl sm:text-4xl lg:text-[2.6rem] font-extrabold tracking-tight text-[#0F1E38] dark:text-white leading-[1.1]">
              The RIKZEN product ecosystem.
            </h2>
          </div>
          <p className="lg:col-span-5 text-sm sm:text-base text-[#5A6B85] dark:text-slate-300 leading-relaxed">
            In-house applications and software showcases built under RIKZEN TECHNOLOGY. Each card transparently displays its live stage—Live, Development, or Coming Soon.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {products.map((product, idx) => {
            const safeUrl = sanitizeHttpUrl(product.liveUrl);
            const banner = BANNER_GRADIENTS[product.accentColor] || BANNER_GRADIENTS.blue;
            return (
              <motion.div
                key={product.id}
                initial={{ opacity: 0, y: 18 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.14 }}
                transition={{ duration: 0.38, delay: Math.min(idx * 0.05, 0.25) }}
              >
                <SpotlightCard
                  spotlightColor={SPOTLIGHT_MAP[product.accentColor] || SPOTLIGHT_MAP.blue}
                  className="group h-full rounded-3xl glass-card hover:border-[#398BFA]/40 hover:-translate-y-1.5 transition-all duration-300"
                >
                  {/* Bespoke Geometric Product Header Banner */}
                  <div className={`relative h-32 p-5 bg-gradient-to-br ${banner} overflow-hidden flex items-end justify-between`}>
                    <div
                      className="pointer-events-none absolute -right-6 -top-8 w-36 h-36 rounded-full border-[18px] border-white/10"
                      aria-hidden="true"
                    />
                    <div
                      className="pointer-events-none absolute right-10 bottom-3 w-16 h-16 rounded-2xl bg-white/10 rotate-12 backdrop-blur-sm"
                      aria-hidden="true"
                    />
                    <div className="relative z-10 w-12 h-12 rounded-2xl bg-white/18 backdrop-blur-md border border-white/25 text-white flex items-center justify-center shadow-lg">
                      <DynamicIcon name={product.iconName} className="w-6 h-6" />
                    </div>
                    <span
                      className={`relative z-10 inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[10.5px] font-bold uppercase tracking-wider border backdrop-blur-md bg-white/90 dark:bg-[#091326]/85 ${
                        STATUS_STYLES[product.status] || STATUS_STYLES['Coming Soon']
                      }`}
                    >
                      <span className="w-1.5 h-1.5 rounded-full bg-current" />
                      {product.status}
                    </span>
                  </div>

                  {/* Body */}
                  <div className="p-6 flex flex-col flex-1">
                    <span className="font-mono text-[10.5px] uppercase tracking-[0.16em] text-[#5A6B85] dark:text-slate-400">
                      {product.category}
                    </span>
                    <h3 className="font-display text-xl font-extrabold text-[#0F1E38] dark:text-white mt-1">
                      {product.name}
                    </h3>
                    <p className="text-xs font-semibold text-[#398BFA] dark:text-[#70B0FF] mt-0.5 mb-3">
                      {product.tagline}
                    </p>
                    <p className="text-sm text-[#5A6B85] dark:text-slate-300 leading-relaxed flex-1">
                      {product.description}
                    </p>

                    <div className="mt-6 pt-4 border-t border-[#172B4D]/8 dark:border-white/10">
                      {safeUrl ? (
                        <a
                          href={safeUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="btn-premium w-full inline-flex items-center justify-center gap-2 py-2.5 rounded-xl text-white text-xs font-semibold"
                        >
                          Explore {product.name}
                          <ArrowUpRight className="w-3.5 h-3.5" />
                        </a>
                      ) : (
                        <a
                          href="/#contact"
                          className="w-full inline-flex items-center justify-center gap-2 py-2.5 rounded-xl bg-[#F1F7FF] dark:bg-white/[0.07] hover:bg-[#172B4D] hover:text-white dark:hover:bg-[#398BFA] text-[#172B4D] dark:text-slate-200 text-xs font-semibold transition-colors"
                        >
                          {product.status === 'Live' ? 'Request Demo' : 'Notify Me / Inquire'}
                          <ArrowUpRight className="w-3.5 h-3.5" />
                        </a>
                      )}
                    </div>
                  </div>
                </SpotlightCard>
              </motion.div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
