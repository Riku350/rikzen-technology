import { useState } from 'react';
import { motion } from 'framer-motion';
import { ChevronLeft, ChevronRight, Quote, Star, MessageSquarePlus } from 'lucide-react';
import { useSiteData } from '../../context/SiteDataContext';

export function TestimonialsSection() {
  const { testimonials } = useSiteData();
  const [page, setPage] = useState(0);

  const perPage = 2;
  const maxPage = Math.max(0, Math.ceil(testimonials.length / perPage) - 1);
  const currentSlice = testimonials.slice(page * perPage, page * perPage + perPage);

  return (
    <section
      id="testimonials"
      className="py-20 sm:py-28 bg-white dark:bg-[#0b1220]"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-12">
          <div className="space-y-3 max-w-2xl">
            <span className="inline-flex items-center gap-2 font-mono text-xs font-semibold uppercase tracking-[0.2em] text-[#398BFA]">
              <span className="w-2 h-2 rounded-xs bg-[#398BFA]" />
              Testimonials
            </span>
            <h2 className="font-display text-3xl sm:text-4xl font-extrabold tracking-tight text-[#172B4D] dark:text-white leading-tight">
              Genuine client feedback &amp; experiences.
            </h2>
          </div>

          {testimonials.length > perPage && (
            <div className="flex items-center gap-2.5">
              <button
                type="button"
                aria-label="Previous testimonials"
                onClick={() => setPage((p) => (p <= 0 ? maxPage : p - 1))}
                className="w-11 h-11 rounded-full border border-[#172B4D]/15 dark:border-white/20 flex items-center justify-center text-[#172B4D] dark:text-white hover:bg-[#398BFA] hover:text-white hover:border-[#398BFA] transition-colors cursor-pointer"
              >
                <ChevronLeft className="w-5 h-5" />
              </button>
              <button
                type="button"
                aria-label="Next testimonials"
                onClick={() => setPage((p) => (p >= maxPage ? 0 : p + 1))}
                className="w-11 h-11 rounded-full border border-[#172B4D]/15 dark:border-white/20 flex items-center justify-center text-[#172B4D] dark:text-white hover:bg-[#398BFA] hover:text-white hover:border-[#398BFA] transition-colors cursor-pointer"
              >
                <ChevronRight className="w-5 h-5" />
              </button>
            </div>
          )}
        </div>

        {testimonials.length > 0 ? (
          <>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {currentSlice.map((item) => (
                <motion.blockquote
                  key={item.id}
                  initial={{ opacity: 0, y: 12 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.3 }}
                  className="rounded-3xl p-7 sm:p-8 glass-card flex flex-col justify-between gap-6"
                >
                  <div className="space-y-4">
                    <div className="flex items-center justify-between">
                      <Quote className="w-9 h-9 text-[#398BFA]/30" aria-hidden="true" />
                      <div className="flex items-center gap-0.5" aria-label={`${item.rating} out of 5 stars`}>
                        {Array.from({ length: 5 }).map((_, i) => (
                          <Star
                            key={i}
                            className={`w-4 h-4 ${
                              i < item.rating
                                ? 'text-amber-400 fill-amber-400'
                                : 'text-slate-300 dark:text-slate-600'
                            }`}
                          />
                        ))}
                      </div>
                    </div>
                    <p className="text-base leading-relaxed text-[#263449] dark:text-slate-200">
                      &ldquo;{item.quote}&rdquo;
                    </p>
                  </div>

                  <footer className="flex items-center gap-3.5 pt-4 border-t border-[#172B4D]/8 dark:border-white/10">
                    <div className="w-11 h-11 rounded-2xl bg-gradient-to-br from-[#398BFA] to-[#172B4D] text-white font-display font-bold text-sm flex items-center justify-center shrink-0">
                      {item.authorName
                        .split(' ')
                        .map((n) => n[0])
                        .join('')
                        .slice(0, 2)
                        .toUpperCase()}
                    </div>
                    <div>
                      <p className="font-display text-sm font-bold text-[#172B4D] dark:text-white">
                        {item.authorName}
                      </p>
                      <p className="text-xs text-[#5A6B85] dark:text-slate-400">
                        {item.authorRole}
                        {item.company ? ` • ${item.company}` : ''}
                      </p>
                    </div>
                  </footer>
                </motion.blockquote>
              ))}
            </div>

            {maxPage > 0 && (
              <div className="flex justify-center gap-2 mt-7">
                {Array.from({ length: maxPage + 1 }).map((_, idx) => (
                  <button
                    key={idx}
                    type="button"
                    aria-label={`Go to testimonial page ${idx + 1}`}
                    onClick={() => setPage(idx)}
                    className={`h-2 rounded-full transition-all cursor-pointer ${
                      page === idx ? 'w-7 bg-[#398BFA]' : 'w-2 bg-[#398BFA]/25'
                    }`}
                  />
                ))}
              </div>
            )}
          </>
        ) : (
          <div className="rounded-3xl border-2 border-dashed border-[#398BFA]/30 bg-[#F1F7FF]/60 dark:bg-[#13203a]/50 p-8 sm:p-10 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-6">
            <div className="flex items-start gap-4">
              <div className="w-12 h-12 rounded-2xl bg-white dark:bg-white/10 text-[#398BFA] flex items-center justify-center shrink-0 shadow-xs">
                <MessageSquarePlus className="w-5 h-5" />
              </div>
              <div>
                <h3 className="font-display text-lg font-bold text-[#172B4D] dark:text-white">
                  Only authentic customer reviews are published here.
                </h3>
                <p className="text-sm text-[#5A6B85] dark:text-slate-300 mt-1 max-w-xl leading-relaxed">
                  We never display fabricated testimonials or fake ratings. Verified client reviews added by the administrator will appear here automatically.
                </p>
              </div>
            </div>
            <a
              href="/#contact"
              className="shrink-0 px-5 py-2.5 rounded-xl bg-[#172B4D] hover:bg-[#398BFA] text-white text-sm font-semibold transition-colors"
            >
              Work With Us
            </a>
          </div>
        )}
      </div>
    </section>
  );
}
