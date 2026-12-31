import { useState, type ChangeEvent, type FormEvent } from 'react';
import {
  Plus,
  Pencil,
  Trash2,
  Upload,
  Loader2,
  Eye,
  EyeOff,
  Sparkles,
  X,
  Film,
  Image as ImageIcon,
} from 'lucide-react';
import { PORTFOLIO_CATEGORIES } from '../../lib/constants';
import {
  adminDeleteProject,
  adminSaveProject,
  uploadMediaFile,
} from '../../lib/firestore';
import { sanitizeHttpUrl } from '../../lib/validation';
import type { PortfolioProject } from '../../types';

interface Props {
  projects: PortfolioProject[];
  actorEmail: string;
  onRefresh: () => Promise<void>;
  onNotice: (msg: string) => void;
}

const EMPTY_FORM = {
  title: '',
  description: '',
  category: 'Website',
  technologies: '',
  imageUrls: [] as string[],
  videoUrl: '',
  liveUrl: '',
  repoUrl: '',
  featured: false,
  published: true,
};

export function AdminPortfolioTab({ projects, actorEmail, onRefresh, onNotice }: Props) {
  const [editingId, setEditingId] = useState<string | null>(null);
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState(EMPTY_FORM);
  const [saving, setSaving] = useState(false);
  const [uploadPct, setUploadPct] = useState<number | null>(null);
  const [uploadLabel, setUploadLabel] = useState('');

  const startNew = () => {
    setEditingId(null);
    setForm(EMPTY_FORM);
    setShowForm(true);
  };

  const startEdit = (p: PortfolioProject) => {
    setEditingId(p.id);
    setForm({
      title: p.title,
      description: p.description,
      category: p.category,
      technologies: (p.technologies || []).join(', '),
      imageUrls: p.imageUrls || [],
      videoUrl: p.videoUrl || '',
      liveUrl: p.liveUrl || '',
      repoUrl: p.repoUrl || '',
      featured: Boolean(p.featured),
      published: Boolean(p.published),
    });
    setShowForm(true);
  };

  const handleImageUpload = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploadLabel('Uploading image...');
    setUploadPct(0);
    try {
      const url = await uploadMediaFile(file, 'projects/images', setUploadPct);
      setForm((prev) => ({ ...prev, imageUrls: [...prev.imageUrls, url] }));
      onNotice('Project image uploaded successfully.');
    } catch (err) {
      onNotice(err instanceof Error ? err.message : 'Image upload failed.');
    } finally {
      setUploadPct(null);
      setUploadLabel('');
      e.target.value = '';
    }
  };

  const handleVideoUpload = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploadLabel('Uploading video...');
    setUploadPct(0);
    try {
      const url = await uploadMediaFile(file, 'projects/videos', setUploadPct);
      setForm((prev) => ({ ...prev, videoUrl: url }));
      onNotice('Project video uploaded successfully.');
    } catch (err) {
      onNotice(err instanceof Error ? err.message : 'Video upload failed.');
    } finally {
      setUploadPct(null);
      setUploadLabel('');
      e.target.value = '';
    }
  };

  const handleSave = async (e: FormEvent) => {
    e.preventDefault();
    if (form.title.trim().length < 2 || form.description.trim().length < 10) {
      onNotice('Please enter a project title and description (min 10 characters).');
      return;
    }
    setSaving(true);
    try {
      const techList = form.technologies
        .split(',')
        .map((t) => t.trim())
        .filter(Boolean);
      await adminSaveProject(
        {
          title: form.title,
          description: form.description,
          category: form.category,
          technologies: techList,
          imageUrls: form.imageUrls,
          videoUrl: form.videoUrl,
          liveUrl: form.liveUrl,
          repoUrl: form.repoUrl,
          featured: form.featured,
          published: form.published,
        },
        actorEmail,
        editingId || undefined
      );
      await onRefresh();
      setShowForm(false);
      setEditingId(null);
      setForm(EMPTY_FORM);
      onNotice(editingId ? 'Project updated.' : 'Project added to portfolio.');
    } catch (err) {
      onNotice(err instanceof Error ? err.message : 'Could not save project.');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (p: PortfolioProject) => {
    if (!window.confirm(`Delete project "${p.title}"?`)) return;
    try {
      await adminDeleteProject(p.id, p.title, actorEmail);
      await onRefresh();
      onNotice(`Deleted "${p.title}".`);
    } catch (err) {
      onNotice(err instanceof Error ? err.message : 'Failed to delete project.');
    }
  };

  const togglePublish = async (p: PortfolioProject) => {
    try {
      await adminSaveProject({ ...p, published: !p.published }, actorEmail, p.id);
      await onRefresh();
      onNotice(p.published ? 'Project unpublished.' : 'Project published.');
    } catch (err) {
      onNotice(err instanceof Error ? err.message : 'Failed to update status.');
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="font-display text-lg font-bold text-[#172B4D] dark:text-white">
            Portfolio Management ({projects.length})
          </h2>
          <p className="text-xs text-[#5A6B85] dark:text-slate-400">
            Images max 10 MB (JPEG/PNG/WebP/GIF). Videos max 50 MB (MP4/WebM) with lazy metadata loading.
          </p>
        </div>
        <button
          type="button"
          onClick={startNew}
          className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#398BFA] hover:bg-[#256EE0] text-white text-sm font-semibold cursor-pointer"
        >
          <Plus className="w-4 h-4" /> Add Project
        </button>
      </div>

      {showForm && (
        <form onSubmit={handleSave} className="glass-card rounded-3xl p-6 space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="font-display text-base font-bold text-[#172B4D] dark:text-white">
              {editingId ? 'Edit Project' : 'New Portfolio Project'}
            </h3>
            <button type="button" onClick={() => setShowForm(false)} className="p-1.5 text-slate-400 hover:text-slate-700 cursor-pointer">
              <X className="w-5 h-5" />
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <input
              type="text"
              required
              placeholder="Project Name *"
              value={form.title}
              onChange={(e) => setForm({ ...form, title: e.target.value })}
              className="px-4 py-2.5 rounded-xl bg-white dark:bg-[#0f1a2e] border border-[#172B4D]/12 dark:border-white/15 text-sm text-[#172B4D] dark:text-white"
            />
            <select
              value={form.category}
              onChange={(e) => setForm({ ...form, category: e.target.value })}
              className="px-4 py-2.5 rounded-xl bg-white dark:bg-[#0f1a2e] border border-[#172B4D]/12 dark:border-white/15 text-sm text-[#172B4D] dark:text-white"
            >
              {PORTFOLIO_CATEGORIES.filter((c) => c !== 'All').map((c) => (
                <option key={c} value={c}>{c}</option>
              ))}
            </select>
          </div>

          <textarea
            rows={4}
            required
            placeholder="Project description (min 10 characters) *"
            value={form.description}
            onChange={(e) => setForm({ ...form, description: e.target.value })}
            className="w-full px-4 py-2.5 rounded-xl bg-white dark:bg-[#0f1a2e] border border-[#172B4D]/12 dark:border-white/15 text-sm text-[#172B4D] dark:text-white"
          />

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <input
              type="text"
              placeholder="Technologies (comma separated)"
              value={form.technologies}
              onChange={(e) => setForm({ ...form, technologies: e.target.value })}
              className="px-4 py-2.5 rounded-xl bg-white dark:bg-[#0f1a2e] border border-[#172B4D]/12 dark:border-white/15 text-sm text-[#172B4D] dark:text-white"
            />
            <input
              type="url"
              placeholder="Live Project URL (https://...)"
              value={form.liveUrl}
              onChange={(e) => setForm({ ...form, liveUrl: e.target.value })}
              className="px-4 py-2.5 rounded-xl bg-white dark:bg-[#0f1a2e] border border-[#172B4D]/12 dark:border-white/15 text-sm text-[#172B4D] dark:text-white"
            />
            <input
              type="url"
              placeholder="Repository / Case Study URL"
              value={form.repoUrl}
              onChange={(e) => setForm({ ...form, repoUrl: e.target.value })}
              className="px-4 py-2.5 rounded-xl bg-white dark:bg-[#0f1a2e] border border-[#172B4D]/12 dark:border-white/15 text-sm text-[#172B4D] dark:text-white"
            />
          </div>

          {/* Media Upload Controls */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-1">
            <label className="flex items-center justify-center gap-2 px-4 py-3 rounded-2xl border-2 border-dashed border-[#398BFA]/35 bg-[#F1F7FF]/60 dark:bg-white/5 text-xs font-semibold text-[#172B4D] dark:text-slate-200 hover:border-[#398BFA] cursor-pointer">
              <ImageIcon className="w-4 h-4 text-[#398BFA]" />
              Upload Project Image (max 10 MB)
              <input type="file" accept="image/jpeg,image/png,image/webp,image/avif,image/gif" onChange={handleImageUpload} className="sr-only" />
            </label>

            <label className="flex items-center justify-center gap-2 px-4 py-3 rounded-2xl border-2 border-dashed border-[#A78BFA]/45 bg-[#F7F3FF]/60 dark:bg-white/5 text-xs font-semibold text-[#172B4D] dark:text-slate-200 hover:border-[#A78BFA] cursor-pointer">
              <Film className="w-4 h-4 text-[#A78BFA]" />
              Upload Project Video (MP4/WebM, max 50 MB)
              <input type="file" accept="video/mp4,video/webm" onChange={handleVideoUpload} className="sr-only" />
            </label>
          </div>

          {uploadPct !== null && (
            <div className="space-y-1">
              <div className="flex justify-between text-xs font-medium text-[#398BFA]">
                <span>{uploadLabel}</span>
                <span>{uploadPct}%</span>
              </div>
              <div className="h-2 rounded-full bg-[#DCEAFE] overflow-hidden">
                <div className="h-full bg-[#398BFA] transition-all" style={{ width: `${uploadPct}%` }} />
              </div>
            </div>
          )}

          {form.imageUrls.length > 0 && (
            <div className="flex flex-wrap gap-2">
              {form.imageUrls.map((url, idx) => (
                <div key={url} className="relative w-20 h-16 rounded-xl overflow-hidden border border-[#172B4D]/15">
                  <img src={sanitizeHttpUrl(url)} alt={`Preview ${idx + 1}`} className="w-full h-full object-cover" />
                  <button
                    type="button"
                    onClick={() => setForm((p) => ({ ...p, imageUrls: p.imageUrls.filter((_, i) => i !== idx) }))}
                    className="absolute top-1 right-1 w-5 h-5 rounded-full bg-black/70 text-white flex items-center justify-center cursor-pointer"
                  >
                    <X className="w-3 h-3" />
                  </button>
                </div>
              ))}
            </div>
          )}

          {form.videoUrl && (
            <div className="flex items-center justify-between gap-3 px-3.5 py-2 rounded-xl bg-[#F1F7FF] dark:bg-white/5 text-xs">
              <span className="truncate font-mono">{form.videoUrl}</span>
              <button
                type="button"
                onClick={() => setForm((p) => ({ ...p, videoUrl: '' }))}
                className="text-rose-600 font-semibold shrink-0 cursor-pointer"
              >
                Remove Video
              </button>
            </div>
          )}

          <div className="flex flex-wrap items-center gap-6 pt-1 text-sm text-[#172B4D] dark:text-slate-200">
            <label className="inline-flex items-center gap-2 cursor-pointer">
              <input
                type="checkbox"
                checked={form.featured}
                onChange={(e) => setForm({ ...form, featured: e.target.checked })}
                className="w-4 h-4 accent-[#398BFA]"
              />
              Featured Project
            </label>
            <label className="inline-flex items-center gap-2 cursor-pointer">
              <input
                type="checkbox"
                checked={form.published}
                onChange={(e) => setForm({ ...form, published: e.target.checked })}
                className="w-4 h-4 accent-emerald-500"
              />
              Published (Visible publicly)
            </label>
          </div>

          <div className="flex gap-3 pt-2">
            <button
              type="submit"
              disabled={saving || uploadPct !== null}
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#398BFA] hover:bg-[#256EE0] disabled:opacity-60 text-white text-sm font-semibold cursor-pointer"
            >
              {saving ? <Loader2 className="w-4 h-4 animate-spin" /> : <Upload className="w-4 h-4" />}
              {editingId ? 'Save Changes' : 'Create Project'}
            </button>
            <button
              type="button"
              onClick={() => setShowForm(false)}
              className="px-4 py-2.5 rounded-xl border border-[#172B4D]/15 dark:border-white/15 text-sm font-semibold text-[#172B4D] dark:text-white cursor-pointer"
            >
              Cancel
            </button>
          </div>
        </form>
      )}

      {projects.length === 0 ? (
        <div className="glass-card rounded-3xl p-10 text-center text-sm text-[#5A6B85] dark:text-slate-400">
          No portfolio projects uploaded yet. Click <strong>Add Project</strong> to publish your first project.
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {projects.map((p) => (
            <div key={p.id} className="glass-card rounded-2xl p-4 flex gap-4 items-start">
              <div className="w-24 h-20 rounded-xl overflow-hidden bg-[#F1F7FF] dark:bg-white/10 shrink-0">
                {p.imageUrls?.[0] ? (
                  <img src={sanitizeHttpUrl(p.imageUrls[0])} alt={p.title} className="w-full h-full object-cover" />
                ) : (
                  <div className="w-full h-full flex items-center justify-center text-[#398BFA]">
                    <ImageIcon className="w-6 h-6" />
                  </div>
                )}
              </div>
              <div className="flex-1 min-w-0 space-y-1">
                <div className="flex items-center gap-2 flex-wrap">
                  <h3 className="font-display text-sm font-bold text-[#172B4D] dark:text-white truncate">
                    {p.title}
                  </h3>
                  {p.featured && <Sparkles className="w-3.5 h-3.5 text-amber-500" />}
                  <span
                    className={`text-[10px] px-2 py-0.5 rounded-full font-semibold ${
                      p.published
                        ? 'bg-emerald-100 text-emerald-700 dark:bg-emerald-900/40 dark:text-[#A7E8D0]'
                        : 'bg-slate-200 text-slate-700 dark:bg-white/10 dark:text-slate-300'
                    }`}
                  >
                    {p.published ? 'Published' : 'Draft'}
                  </span>
                </div>
                <p className="text-xs text-[#398BFA] font-mono">{p.category}</p>
                <div className="flex flex-wrap gap-2 pt-2">
                  <button
                    type="button"
                    onClick={() => startEdit(p)}
                    className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-[#F1F7FF] dark:bg-white/10 text-xs font-semibold text-[#172B4D] dark:text-white cursor-pointer"
                  >
                    <Pencil className="w-3 h-3" /> Edit
                  </button>
                  <button
                    type="button"
                    onClick={() => togglePublish(p)}
                    className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-[#F1F7FF] dark:bg-white/10 text-xs font-semibold text-[#172B4D] dark:text-white cursor-pointer"
                  >
                    {p.published ? <EyeOff className="w-3 h-3" /> : <Eye className="w-3 h-3" />}
                    {p.published ? 'Unpublish' : 'Publish'}
                  </button>
                  <button
                    type="button"
                    onClick={() => handleDelete(p)}
                    className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-rose-50 dark:bg-rose-950/40 text-xs font-semibold text-rose-600 cursor-pointer"
                  >
                    <Trash2 className="w-3 h-3" /> Delete
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
