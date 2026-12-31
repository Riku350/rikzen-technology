import { useMemo, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ExternalLink, Github, Play, X, Sparkles, ArrowUpRight, FolderKanban } from 'lucide-react';
import { PORTFOLIO_CATEGORIES } from '../../lib/constants';
import { useSiteData } from '../../context/SiteDataContext';
import { sanitizeHttpUrl } from '../../lib/validation';
import type { PortfolioProject } from '../../types';

export function PortfolioSection() {
  const { projects } = useSiteData();
  const [selectedCategory, setSelectedCategory] = useState<string>('All');
  const [activeProject, setActiveProject] = useState<PortfolioProject | null>(null);

  const filtered = useMemo(() => {
    if (selectedCategory === 'All') return projects;
    return projects.filter((p) => p.category.toLowerCase() === selectedCategory.toLowerCase());
  }, [projects, selectedCategory]);

  const scrollToContact = () => {
    const el = document.getElementById('contact');
    if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  return (
    <section id="portfolio" className="py-20 sm:py-28 bg-white dark:bg-[#0b1220]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-end mb-10">
          <div className="lg:col-span-7 space-y-3">
            <span className="inline-flex items-center gap-2 font-mono text-xs font-semibold uppercase tracking-[0.2em] text-[#398BFA]">
              <span className="w-2 h-2 rounded-xs bg-[#398BFA]" />
              Portfolio / Our Work
            </span>
            <h2 className="font-display text-3xl sm:text-4xl font-extrabold tracking-tight text-[#172B4D] dark:text-white leading-tight">
              Crafted projects &amp; digital solutions.
            </h2>
          </div>
          <p className="lg:col-span-5 text-sm sm:text-base text-[#5A6B85] dark:text-slate-300 leading-relaxed">
            Explore real work managed directly through our admin portal—complete with images, technologies, and lightweight on-demand video previews.
          </p>
        </div>

        {/* Category Filter Pills */}
        <div className="flex flex-wrap gap-2 mb-10" role="tablist" aria-label="Filter projects by category">
          {PORTFOLIO_CATEGORIES.map((cat) => {
            const isActive = selectedCategory === cat;
            return (
              <button
                key={cat}
                type="button"
                role="tab"
                aria-selected={isActive}
                onClick={() => setSelectedCategory(cat)}
                className={`px-4 py-2 rounded-full text-xs sm:text-sm font-semibold transition-all cursor-pointer ${
                  isActive
                    ? 'bg-[#172B4D] text-white dark:bg-[#398BFA] shadow-md'
                    : 'bg-[#F1F7FF] dark:bg-white/6 text-[#263449] dark:text-slate-200 hover:bg-[#398BFA]/15'
                }`}
              >
                {cat}
              </button>
            );
          })}
        </div>

        {filtered.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filtered.map((project) => {
              const cover = project.imageUrls?.[0] ? sanitizeHttpUrl(project.imageUrls[0]) : '';
              return (
                <motion.article
                  key={project.id}
                  layout
                  initial={{ opacity: 0, y: 16 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="group rounded-3xl overflow-hidden bg-white dark:bg-[#13203a] border border-[#172B4D]/8 dark:border-white/10 shadow-sm hover:shadow-xl hover:-translate-y-1 transition-all duration-300 flex flex-col"
                >
                  <button
                    type="button"
                    onClick={() => setActiveProject(project)}
                    className="relative aspect-[16/10] w-full overflow-hidden bg-gradient-to-br from-[#F1F7FF] to-[#E6EEFF] dark:from-[#162544] dark:to-[#1d2847] text-left cursor-pointer"
                  >
                    {cover ? (
                      <img
                        src={cover}
                        alt={project.title}
                        loading="lazy"
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                      />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center text-[#398BFA]/60">
                        <FolderKanban className="w-12 h-12" />
                      </div>
                    )}

                    {/* Featured & Video Badges */}
                    <div className="absolute top-3 left-3 flex flex-wrap gap-2">
                      {project.featured && (
                        <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-[#172B4D]/90 text-[#A7E8D0] text-[11px] font-semibold backdrop-blur-sm">
                          <Sparkles className="w-3 h-3" /> Featured
                        </span>
                      )}
                      {project.videoUrl && (
                        <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-[#398BFA]/90 text-white text-[11px] font-semibold backdrop-blur-sm">
                          <Play className="w-3 h-3 fill-current" /> Video Demo
                        </span>
                      )}
                    </div>
                  </button>

                  <div className="p-6 flex flex-col flex-1">
                    <div className="flex items-center justify-between gap-2 mb-2">
                      <span className="font-mono text-[11px] font-semibold uppercase tracking-wider text-[#398BFA]">
                        {project.category}
                      </span>
                    </div>
                    <h3 className="font-display text-lg font-bold text-[#172B4D] dark:text-white mb-2">
                      {project.title}
                    </h3>
                    <p className="text-sm text-[#5A6B85] dark:text-slate-300 leading-relaxed line-clamp-3 flex-1">
                      {project.description}
                    </p>

                    {project.technologies?.length > 0 && (
                      <div className="flex flex-wrap gap-1.5 mt-4">
                        {project.technologies.slice(0, 4).map((tech) => (
                          <span
                            key={tech}
                            className="px-2.5 py-1 rounded-lg bg-[#F1F7FF] dark:bg-white/8 text-[11px] font-medium text-[#263449] dark:text-slate-200"
                          >
                            {tech}
                          </span>
                        ))}
                      </div>
                    )}

                    <div className="mt-5 pt-4 border-t border-[#172B4D]/8 dark:border-white/10 flex items-center justify-between">
                      <button
                        type="button"
                        onClick={() => setActiveProject(project)}
                        className="text-xs font-semibold text-[#172B4D] dark:text-white hover:text-[#398BFA] inline-flex items-center gap-1 cursor-pointer"
                      >
                        View Details <ArrowUpRight className="w-3.5 h-3.5" />
                      </button>
                      <div className="flex items-center gap-2">
                        {sanitizeHttpUrl(project.repoUrl) && (
                          <a
                            href={sanitizeHttpUrl(project.repoUrl)}
                            target="_blank"
                            rel="noopener noreferrer"
                            aria-label={`${project.title} source link`}
                            className="p-2 rounded-lg hover:bg-[#F1F7FF] dark:hover:bg-white/10 text-[#5A6B85] dark:text-slate-300"
                          >
                            <Github className="w-4 h-4" />
                          </a>
                        )}
                        {sanitizeHttpUrl(project.liveUrl) && (
                          <a
                            href={sanitizeHttpUrl(project.liveUrl)}
                            target="_blank"
                            rel="noopener noreferrer"
                            aria-label={`${project.title} live link`}
                            className="p-2 rounded-lg hover:bg-[#F1F7FF] dark:hover:bg-white/10 text-[#398BFA]"
                          >
                            <ExternalLink className="w-4 h-4" />
                          </a>
                        )}
                      </div>
                    </div>
                  </div>
                </motion.article>
              );
            })}
          </div>
        ) : null}

        {/* Dashed Wildcard Callout Bar (honest empty state or custom project invite) */}
        <div
          className={`${
            filtered.length > 0 ? 'mt-8' : 'mt-0'
          } rounded-3xl border-2 border-dashed border-[#398BFA]/35 bg-[#F1F7FF]/60 dark:bg-[#13203a]/50 p-7 sm:p-9 flex flex-col md:flex-row items-start md:items-center justify-between gap-6`}
        >
          <div className="space-y-1.5 max-w-xl">
            <h3 className="font-display text-xl font-bold text-[#172B4D] dark:text-white">
              {projects.length === 0
                ? 'Portfolio showcase is ready for published projects.'
                : 'Have a custom project idea in mind?'}
            </h3>
            <p className="text-sm text-[#5A6B85] dark:text-slate-300 leading-relaxed">
              {projects.length === 0
                ? 'No fabricated demo projects are displayed here. Our administrator can upload real project photos, videos, categories, and links anytime from the Admin Panel—or reach out to start your project today.'
                : 'Tell us about your website, mobile app, or business software goal and we will design a tailored plan.'}
            </p>
          </div>
          <button
            type="button"
            onClick={scrollToContact}
            className="shrink-0 inline-flex items-center gap-2 px-6 py-3 rounded-2xl bg-[#172B4D] hover:bg-[#398BFA] text-white text-sm font-semibold transition-colors cursor-pointer"
          >
            Start Your Project
            <ArrowUpRight className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Project Lightbox Modal (on-demand video playback saves bandwidth) */}
      <AnimatePresence>
        {activeProject && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[80] bg-[#0F1E38]/80 backdrop-blur-md p-4 sm:p-6 flex items-center justify-center overflow-y-auto"
            onClick={() => setActiveProject(null)}
            role="dialog"
            aria-modal="true"
            aria-label={activeProject.title}
          >
            <motion.div
              initial={{ scale: 0.94, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.94, opacity: 0 }}
              transition={{ duration: 0.2 }}
              onClick={(e) => e.stopPropagation()}
              className="w-full max-w-3xl rounded-3xl bg-white dark:bg-[#13203a] border border-white/15 shadow-2xl overflow-hidden my-auto max-h-[92vh] overflow-y-auto"
            >
              <div className="sticky top-0 z-10 flex items-center justify-between px-6 py-4 bg-white/95 dark:bg-[#13203a]/95 backdrop-blur-md border-b border-[#172B4D]/8 dark:border-white/10">
                <div>
                  <span className="font-mono text-[11px] uppercase tracking-wider text-[#398BFA] font-semibold">
                    {activeProject.category}
                  </span>
                  <h3 className="font-display text-lg font-bold text-[#172B4D] dark:text-white">
                    {activeProject.title}
                  </h3>
                </div>
                <button
                  type="button"
                  onClick={() => setActiveProject(null)}
                  aria-label="Close project details"
                  className="p-2 rounded-xl hover:bg-[#F1F7FF] dark:hover:bg-white/10 text-[#172B4D] dark:text-white cursor-pointer"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              <div className="p-6 space-y-6">
                {sanitizeHttpUrl(activeProject.videoUrl) && (
                  <div className="rounded-2xl overflow-hidden bg-black">
                    <video
                      src={sanitizeHttpUrl(activeProject.videoUrl)}
                      poster={activeProject.imageUrls?.[0] ? sanitizeHttpUrl(activeProject.imageUrls[0]) : undefined}
                      controls
                      preload="metadata"
                      playsInline
                      className="w-full max-h-[420px]"
                    />
                  </div>
                )}

                {activeProject.imageUrls?.length > 0 && (
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    {activeProject.imageUrls.map((img, i) => {
                      const url = sanitizeHttpUrl(img);
                      if (!url) return null;
                      return (
                        <img
                          key={url}
                          src={url}
                          alt={`${activeProject.title} preview ${i + 1}`}
                          loading="lazy"
                          className={`rounded-2xl object-cover w-full border border-[#172B4D]/8 ${
                            i === 0 && !activeProject.videoUrl ? 'sm:col-span-2 max-h-80' : 'h-48'
                          }`}
                        />
                      );
                    })}
                  </div>
                )}

                <p className="text-sm sm:text-base text-[#263449] dark:text-slate-200 leading-relaxed whitespace-pre-line">
                  {activeProject.description}
                </p>

                {activeProject.technologies?.length > 0 && (
                  <div className="flex flex-wrap gap-2">
                    {activeProject.technologies.map((tech) => (
                      <span
                        key={tech}
                        className="px-3 py-1 rounded-full bg-[#F1F7FF] dark:bg-[#398BFA]/15 text-xs font-semibold text-[#172B4D] dark:text-[#64A5FC]"
                      >
                        {tech}
                      </span>
                    ))}
                  </div>
                )}

                <div className="flex flex-wrap gap-3 pt-2">
                  {sanitizeHttpUrl(activeProject.liveUrl) && (
                    <a
                      href={sanitizeHttpUrl(activeProject.liveUrl)}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#398BFA] hover:bg-[#256EE0] text-white text-sm font-semibold transition-colors"
                    >
                      Visit Live Project <ExternalLink className="w-4 h-4" />
                    </a>
                  )}
                  {sanitizeHttpUrl(activeProject.repoUrl) && (
                    <a
                      href={sanitizeHttpUrl(activeProject.repoUrl)}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl border border-[#172B4D]/15 dark:border-white/20 text-[#172B4D] dark:text-white text-sm font-semibold hover:bg-[#F1F7FF] dark:hover:bg-white/10 transition-colors"
                    >
                      View Repository <Github className="w-4 h-4" />
                    </a>
                  )}
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  );
}
