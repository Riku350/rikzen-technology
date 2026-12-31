import { useEffect, useState, type ChangeEvent, type FormEvent } from 'react';
import {
  Save,
  Loader2,
  Plus,
  Trash2,
  Upload,
  DatabaseZap,
  Globe,
  MessageSquareQuote,
  Wrench,
} from 'lucide-react';
import {
  adminSaveSiteSettings,
  adminSaveService,
  adminDeleteService,
  adminSeedDefaultServices,
  adminSaveTestimonial,
  adminDeleteTestimonial,
  uploadMediaFile,
} from '../../lib/firestore';
import type { ServiceItem, SiteSettings, TestimonialItem } from '../../types';

interface Props {
  settings: SiteSettings;
  services: ServiceItem[];
  testimonials: TestimonialItem[];
  actorEmail: string;
  onRefresh: () => Promise<void>;
  onNotice: (msg: string) => void;
}

export function AdminCmsTab({
  settings,
  services,
  testimonials,
  actorEmail,
  onRefresh,
  onNotice,
}: Props) {
  const [siteForm, setSiteForm] = useState<SiteSettings>(settings);
  const [savingSite, setSavingSite] = useState(false);
  const [heroUploading, setHeroUploading] = useState(false);

  // Service quick-add state
  const [newSvcTitle, setNewSvcTitle] = useState('');
  const [newSvcDesc, setNewSvcDesc] = useState('');
  const [newSvcCategory, setNewSvcCategory] = useState('Software');
  const [seedingSvcs, setSeedingSvcs] = useState(false);

  // Testimonial quick-add state
  const [tName, setTName] = useState('');
  const [tRole, setTRole] = useState('');
  const [tCompany, setTCompany] = useState('');
  const [tQuote, setTQuote] = useState('');
  const [tRating, setTRating] = useState(5);
  const [tSaving, setTSaving] = useState(false);

  useEffect(() => {
    setSiteForm(settings);
  }, [settings]);

  const handleSaveSite = async (e: FormEvent) => {
    e.preventDefault();
    setSavingSite(true);
    try {
      await adminSaveSiteSettings(siteForm, actorEmail);
      await onRefresh();
      onNotice('Website content, hero settings, footer & social links saved.');
    } catch (err) {
      onNotice(err instanceof Error ? err.message : 'Failed to save site settings.');
    } finally {
      setSavingSite(false);
    }
  };

  const handleHeroUpload = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setHeroUploading(true);
    try {
      const url = await uploadMediaFile(file, 'site');
      setSiteForm((prev) => ({ ...prev, heroBackgroundUrl: url }));
      onNotice('Hero background image uploaded. Click "Save Site Content" to apply.');
    } catch (err) {
      onNotice(err instanceof Error ? err.message : 'Upload failed.');
    } finally {
      setHeroUploading(false);
      e.target.value = '';
    }
  };

  const handleAddService = async (e: FormEvent) => {
    e.preventDefault();
    if (!newSvcTitle.trim() || !newSvcDesc.trim()) return;
    try {
      await adminSaveService(
        {
          id: `svc-${Date.now()}`,
          title: newSvcTitle,
          description: newSvcDesc,
          category: newSvcCategory,
          iconName: 'Code2',
          order: services.length + 1,
        },
        actorEmail
      );
      setNewSvcTitle('');
      setNewSvcDesc('');
      await onRefresh();
      onNotice('Service added.');
    } catch (err) {
      onNotice(err instanceof Error ? err.message : 'Failed to add service.');
    }
  };

  const handleSeedServices = async () => {
    setSeedingSvcs(true);
    try {
      await adminSeedDefaultServices(actorEmail);
      await onRefresh();
      onNotice('Synced all 14 default services to Firestore.');
    } catch (err) {
      onNotice(err instanceof Error ? err.message : 'Failed to sync services.');
    } finally {
      setSeedingSvcs(false);
    }
  };

  const handleAddTestimonial = async (e: FormEvent) => {
    e.preventDefault();
    if (!tName.trim() || !tQuote.trim()) return;
    setTSaving(true);
    try {
      await adminSaveTestimonial(
        {
          authorName: tName,
          authorRole: tRole || 'Client',
          company: tCompany,
          quote: tQuote,
          rating: tRating,
          published: true,
        },
        actorEmail
      );
      setTName('');
      setTRole('');
      setTCompany('');
      setTQuote('');
      setTRating(5);
      await onRefresh();
      onNotice('Genuine testimonial published.');
    } catch (err) {
      onNotice(err instanceof Error ? err.message : 'Failed to save testimonial.');
    } finally {
      setTSaving(false);
    }
  };

  return (
    <div className="space-y-8">
      {/* Site Content, Hero, Footer & Social Links */}
      <form onSubmit={handleSaveSite} className="glass-card rounded-3xl p-6 space-y-5">
        <div className="flex items-center gap-2">
          <Globe className="w-5 h-5 text-[#398BFA]" />
          <h2 className="font-display text-lg font-bold text-[#172B4D] dark:text-white">
            Homepage, Footer &amp; Social Links CMS
          </h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-semibold mb-1 text-[#172B4D] dark:text-slate-200">
              Company Tagline
            </label>
            <input
              type="text"
              value={siteForm.tagline}
              onChange={(e) => setSiteForm({ ...siteForm, tagline: e.target.value })}
              className="w-full px-3.5 py-2.5 rounded-xl bg-white dark:bg-[#0f1a2e] border border-[#172B4D]/12 dark:border-white/15 text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold mb-1 text-[#172B4D] dark:text-slate-200">
              Business Email
            </label>
            <input
              type="email"
              value={siteForm.businessEmail}
              onChange={(e) => setSiteForm({ ...siteForm, businessEmail: e.target.value })}
              className="w-full px-3.5 py-2.5 rounded-xl bg-white dark:bg-[#0f1a2e] border border-[#172B4D]/12 dark:border-white/15 text-sm"
            />
          </div>
        </div>

        <div>
          <label className="block text-xs font-semibold mb-1 text-[#172B4D] dark:text-slate-200">
            Hero Description
          </label>
          <textarea
            rows={2}
            value={siteForm.heroDescription}
            onChange={(e) => setSiteForm({ ...siteForm, heroDescription: e.target.value })}
            className="w-full px-3.5 py-2.5 rounded-xl bg-white dark:bg-[#0f1a2e] border border-[#172B4D]/12 dark:border-white/15 text-sm"
          />
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <label className="inline-flex items-center gap-2 px-4 py-2 rounded-xl border border-[#398BFA]/35 bg-[#F1F7FF] dark:bg-white/5 text-xs font-semibold text-[#172B4D] dark:text-white cursor-pointer">
            {heroUploading ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Upload className="w-3.5 h-3.5 text-[#398BFA]" />}
            Upload Hero Background Image
            <input type="file" accept="image/jpeg,image/png,image/webp" onChange={handleHeroUpload} className="sr-only" />
          </label>
          {siteForm.heroBackgroundUrl && (
            <button
              type="button"
              onClick={() => setSiteForm({ ...siteForm, heroBackgroundUrl: '' })}
              className="text-xs text-rose-600 font-semibold cursor-pointer"
            >
              Clear Background Image
            </button>
          )}
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-semibold mb-1 text-[#172B4D] dark:text-slate-200">
              Company Introduction
            </label>
            <textarea
              rows={3}
              value={siteForm.introBody}
              onChange={(e) => setSiteForm({ ...siteForm, introBody: e.target.value })}
              className="w-full px-3.5 py-2.5 rounded-xl bg-white dark:bg-[#0f1a2e] border border-[#172B4D]/12 dark:border-white/15 text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold mb-1 text-[#172B4D] dark:text-slate-200">
              Footer Description
            </label>
            <textarea
              rows={3}
              value={siteForm.footerDescription}
              onChange={(e) => setSiteForm({ ...siteForm, footerDescription: e.target.value })}
              className="w-full px-3.5 py-2.5 rounded-xl bg-white dark:bg-[#0f1a2e] border border-[#172B4D]/12 dark:border-white/15 text-sm"
            />
          </div>
        </div>

        <div className="pt-2 border-t border-[#172B4D]/8 dark:border-white/10 space-y-3">
          <p className="font-mono text-xs uppercase tracking-wider text-[#398BFA] font-semibold">
            Configurable Social &amp; Contact Links (Leave blank if not available)
          </p>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
            {(
              [
                ['instagram', 'Instagram URL (https://...)'],
                ['facebook', 'Facebook URL (https://...)'],
                ['telegram', 'Telegram URL (https://...)'],
                ['discord', 'Discord Invite URL (https://...)'],
                ['whatsapp', 'WhatsApp Number (+91...)'],
                ['email', 'Public Email'],
              ] as const
            ).map(([key, label]) => (
              <div key={key}>
                <label className="block text-[11px] font-semibold mb-1 text-[#5A6B85] dark:text-slate-400">
                  {label}
                </label>
                <input
                  type="text"
                  value={siteForm.socialLinks[key] || ''}
                  onChange={(e) =>
                    setSiteForm({
                      ...siteForm,
                      socialLinks: { ...siteForm.socialLinks, [key]: e.target.value },
                    })
                  }
                  placeholder={key === 'whatsapp' ? '+91...' : key === 'email' ? 'godrikuop@gmail.com' : 'https://...'}
                  className="w-full px-3 py-2 rounded-xl bg-white dark:bg-[#0f1a2e] border border-[#172B4D]/12 dark:border-white/15 text-xs"
                />
              </div>
            ))}
          </div>
        </div>

        <button
          type="submit"
          disabled={savingSite}
          className="inline-flex items-center gap-2 px-6 py-2.5 rounded-xl bg-[#398BFA] hover:bg-[#256EE0] disabled:opacity-60 text-white text-sm font-semibold cursor-pointer"
        >
          {savingSite ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
          Save Site Content
        </button>
      </form>

      {/* Services Management */}
      <section className="glass-card rounded-3xl p-6 space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <Wrench className="w-5 h-5 text-[#398BFA]" />
            <h2 className="font-display text-lg font-bold text-[#172B4D] dark:text-white">
              Services ({services.length})
            </h2>
          </div>
          <button
            type="button"
            disabled={seedingSvcs}
            onClick={handleSeedServices}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-[#398BFA]/35 text-[#398BFA] text-xs font-semibold hover:bg-[#398BFA] hover:text-white transition-colors cursor-pointer"
          >
            {seedingSvcs ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <DatabaseZap className="w-3.5 h-3.5" />}
            Sync Default 14 Services
          </button>
        </div>

        <form onSubmit={handleAddService} className="grid grid-cols-1 md:grid-cols-12 gap-3">
          <input
            type="text"
            placeholder="Service title"
            value={newSvcTitle}
            onChange={(e) => setNewSvcTitle(e.target.value)}
            className="md:col-span-3 px-3.5 py-2 rounded-xl bg-white dark:bg-[#0f1a2e] border border-[#172B4D]/12 dark:border-white/15 text-xs"
          />
          <input
            type="text"
            placeholder="Category"
            value={newSvcCategory}
            onChange={(e) => setNewSvcCategory(e.target.value)}
            className="md:col-span-2 px-3.5 py-2 rounded-xl bg-white dark:bg-[#0f1a2e] border border-[#172B4D]/12 dark:border-white/15 text-xs"
          />
          <input
            type="text"
            placeholder="Short service description"
            value={newSvcDesc}
            onChange={(e) => setNewSvcDesc(e.target.value)}
            className="md:col-span-5 px-3.5 py-2 rounded-xl bg-white dark:bg-[#0f1a2e] border border-[#172B4D]/12 dark:border-white/15 text-xs"
          />
          <button
            type="submit"
            className="md:col-span-2 inline-flex items-center justify-center gap-1 px-4 py-2 rounded-xl bg-[#172B4D] hover:bg-[#398BFA] text-white text-xs font-semibold cursor-pointer"
          >
            <Plus className="w-3.5 h-3.5" /> Add
          </button>
        </form>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 max-h-80 overflow-y-auto pr-1">
          {services.map((s) => (
            <div key={s.id} className="p-3.5 rounded-2xl bg-[#F1F7FF]/70 dark:bg-white/5 border border-[#172B4D]/8 flex items-start justify-between gap-2">
              <div className="min-w-0">
                <p className="text-xs font-bold text-[#172B4D] dark:text-white truncate">{s.title}</p>
                <p className="text-[11px] text-[#5A6B85] dark:text-slate-400 line-clamp-2 mt-0.5">{s.description}</p>
              </div>
              <button
                type="button"
                aria-label={`Delete ${s.title}`}
                onClick={async () => {
                  if (!window.confirm(`Delete service "${s.title}"?`)) return;
                  await adminDeleteService(s.id, s.title, actorEmail);
                  await onRefresh();
                  onNotice(`Deleted service "${s.title}".`);
                }}
                className="text-rose-500 hover:text-rose-700 p-1 shrink-0 cursor-pointer"
              >
                <Trash2 className="w-3.5 h-3.5" />
              </button>
            </div>
          ))}
        </div>
      </section>

      {/* Testimonials Management */}
      <section className="glass-card rounded-3xl p-6 space-y-5">
        <div className="flex items-center gap-2">
          <MessageSquareQuote className="w-5 h-5 text-[#A78BFA]" />
          <h2 className="font-display text-lg font-bold text-[#172B4D] dark:text-white">
            Testimonials ({testimonials.length})
          </h2>
        </div>

        <form onSubmit={handleAddTestimonial} className="space-y-3 p-4 rounded-2xl bg-[#F1F7FF]/60 dark:bg-white/5">
          <div className="grid grid-cols-1 sm:grid-cols-4 gap-3">
            <input
              type="text"
              required
              placeholder="Client name *"
              value={tName}
              onChange={(e) => setTName(e.target.value)}
              className="px-3.5 py-2 rounded-xl bg-white dark:bg-[#0f1a2e] border border-[#172B4D]/12 dark:border-white/15 text-xs"
            />
            <input
              type="text"
              placeholder="Role (e.g. Founder)"
              value={tRole}
              onChange={(e) => setTRole(e.target.value)}
              className="px-3.5 py-2 rounded-xl bg-white dark:bg-[#0f1a2e] border border-[#172B4D]/12 dark:border-white/15 text-xs"
            />
            <input
              type="text"
              placeholder="Company (optional)"
              value={tCompany}
              onChange={(e) => setTCompany(e.target.value)}
              className="px-3.5 py-2 rounded-xl bg-white dark:bg-[#0f1a2e] border border-[#172B4D]/12 dark:border-white/15 text-xs"
            />
            <select
              value={tRating}
              onChange={(e) => setTRating(Number(e.target.value))}
              className="px-3.5 py-2 rounded-xl bg-white dark:bg-[#0f1a2e] border border-[#172B4D]/12 dark:border-white/15 text-xs"
            >
              {[5, 4, 3, 2, 1].map((r) => (
                <option key={r} value={r}>{r} Stars</option>
              ))}
            </select>
          </div>
          <textarea
            rows={2}
            required
            placeholder="Genuine client review *"
            value={tQuote}
            onChange={(e) => setTQuote(e.target.value)}
            className="w-full px-3.5 py-2 rounded-xl bg-white dark:bg-[#0f1a2e] border border-[#172B4D]/12 dark:border-white/15 text-xs"
          />
          <button
            type="submit"
            disabled={tSaving}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#398BFA] hover:bg-[#256EE0] text-white text-xs font-semibold cursor-pointer"
          >
            {tSaving ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Plus className="w-3.5 h-3.5" />}
            Publish Genuine Review
          </button>
        </form>

        {testimonials.length === 0 ? (
          <p className="text-xs text-[#5A6B85] dark:text-slate-400">
            No customer testimonials published yet. Add verified client feedback above.
          </p>
        ) : (
          <div className="space-y-3">
            {testimonials.map((t) => (
              <div key={t.id} className="p-4 rounded-2xl bg-white/80 dark:bg-white/5 border border-[#172B4D]/8 flex items-start justify-between gap-4">
                <div>
                  <p className="text-sm font-bold text-[#172B4D] dark:text-white">
                    {t.authorName} <span className="font-normal text-xs text-[#5A6B85]">({t.authorRole}{t.company ? `, ${t.company}` : ''}) • {t.rating}★</span>
                  </p>
                  <p className="text-xs text-[#263449] dark:text-slate-300 mt-1">&ldquo;{t.quote}&rdquo;</p>
                </div>
                <button
                  type="button"
                  onClick={async () => {
                    if (!window.confirm(`Delete testimonial from ${t.authorName}?`)) return;
                    await adminDeleteTestimonial(t.id, t.authorName, actorEmail);
                    await onRefresh();
                    onNotice('Testimonial deleted.');
                  }}
                  className="text-rose-500 hover:text-rose-700 p-1.5 shrink-0 cursor-pointer"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
