import { useState } from 'react';
import { Save, Loader2, DatabaseZap } from 'lucide-react';
import { adminSaveProduct, adminSeedDefaultProducts } from '../../lib/firestore';
import type { ProductShowcase, ProductStatus } from '../../types';

interface Props {
  products: ProductShowcase[];
  actorEmail: string;
  onRefresh: () => Promise<void>;
  onNotice: (msg: string) => void;
}

const STATUS_OPTIONS: ProductStatus[] = ['Live', 'Development', 'Coming Soon'];

export function AdminProductsTab({ products, actorEmail, onRefresh, onNotice }: Props) {
  const [savingId, setSavingId] = useState('');
  const [seeding, setSeeding] = useState(false);
  const [drafts, setDrafts] = useState<Record<string, ProductShowcase>>({});

  const getProduct = (p: ProductShowcase) => drafts[p.id] || p;

  const updateField = <K extends keyof ProductShowcase>(
    p: ProductShowcase,
    key: K,
    value: ProductShowcase[K]
  ) => {
    setDrafts((prev) => ({
      ...prev,
      [p.id]: { ...getProduct(p), [key]: value },
    }));
  };

  const handleSave = async (p: ProductShowcase) => {
    setSavingId(p.id);
    try {
      await adminSaveProduct(getProduct(p), actorEmail);
      await onRefresh();
      onNotice(`Saved ${p.name} (${getProduct(p).status}).`);
    } catch (err) {
      onNotice(err instanceof Error ? err.message : 'Failed to save product.');
    } finally {
      setSavingId('');
    }
  };

  const handleSeed = async () => {
    setSeeding(true);
    try {
      await adminSeedDefaultProducts(actorEmail);
      await onRefresh();
      onNotice('Synced all 6 default RIKZEN products to Firestore.');
    } catch (err) {
      onNotice(err instanceof Error ? err.message : 'Failed to seed products.');
    } finally {
      setSeeding(false);
    }
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="font-display text-lg font-bold text-[#172B4D] dark:text-white">
            Our Products Status Control
          </h2>
          <p className="text-xs text-[#5A6B85] dark:text-slate-400">
            Update RIKZEN product statuses honestly between Live, Development, and Coming Soon.
          </p>
        </div>
        <button
          type="button"
          onClick={handleSeed}
          disabled={seeding}
          className="inline-flex items-center gap-2 px-4 py-2 rounded-xl border border-[#398BFA]/35 text-[#398BFA] hover:bg-[#398BFA] hover:text-white text-xs font-semibold transition-colors cursor-pointer"
        >
          {seeding ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <DatabaseZap className="w-3.5 h-3.5" />}
          Sync Default 6 Products to Firestore
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {products.map((orig) => {
          const p = getProduct(orig);
          return (
            <div key={p.id} className="glass-card rounded-2xl p-5 space-y-3">
              <div className="flex items-center justify-between gap-3">
                <h3 className="font-display text-base font-extrabold text-[#172B4D] dark:text-white">
                  {p.name}
                </h3>
                <select
                  value={p.status}
                  onChange={(e) => updateField(orig, 'status', e.target.value as ProductStatus)}
                  className="px-3 py-1.5 rounded-xl bg-white dark:bg-[#0f1a2e] border border-[#172B4D]/15 dark:border-white/20 text-xs font-bold text-[#172B4D] dark:text-white"
                >
                  {STATUS_OPTIONS.map((opt) => (
                    <option key={opt} value={opt}>{opt}</option>
                  ))}
                </select>
              </div>
              <input
                type="text"
                value={p.tagline}
                onChange={(e) => updateField(orig, 'tagline', e.target.value)}
                placeholder="Tagline"
                className="w-full px-3 py-2 rounded-xl bg-white dark:bg-[#0f1a2e] border border-[#172B4D]/12 dark:border-white/15 text-xs text-[#172B4D] dark:text-white"
              />
              <textarea
                rows={2}
                value={p.description}
                onChange={(e) => updateField(orig, 'description', e.target.value)}
                className="w-full px-3 py-2 rounded-xl bg-white dark:bg-[#0f1a2e] border border-[#172B4D]/12 dark:border-white/15 text-xs text-[#172B4D] dark:text-white"
              />
              <input
                type="url"
                value={p.liveUrl || ''}
                onChange={(e) => updateField(orig, 'liveUrl', e.target.value)}
                placeholder="Product URL (optional, https://...)"
                className="w-full px-3 py-2 rounded-xl bg-white dark:bg-[#0f1a2e] border border-[#172B4D]/12 dark:border-white/15 text-xs text-[#172B4D] dark:text-white"
              />
              <button
                type="button"
                disabled={savingId === p.id}
                onClick={() => handleSave(orig)}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#398BFA] hover:bg-[#256EE0] text-white text-xs font-semibold cursor-pointer"
              >
                {savingId === p.id ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Save className="w-3.5 h-3.5" />}
                Save Product
              </button>
            </div>
          );
        })}
      </div>
    </div>
  );
}
