import { useEffect, useState, type FormEvent } from 'react';
import { Save, Loader2, Bell, Info, ShieldCheck } from 'lucide-react';
import { adminSaveNotificationSettings } from '../../lib/firestore';
import { formatDate } from '../../lib/validation';
import type { NotificationLog, NotificationSettings } from '../../types';

interface Props {
  settings: NotificationSettings;
  logs: NotificationLog[];
  actorEmail: string;
  onRefresh: () => Promise<void>;
  onNotice: (msg: string) => void;
}

export function AdminNotificationsTab({
  settings,
  logs,
  actorEmail,
  onRefresh,
  onNotice,
}: Props) {
  const [form, setForm] = useState<NotificationSettings>(settings);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    setForm(settings);
  }, [settings]);

  const handleSave = async (e: FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      await adminSaveNotificationSettings(form, actorEmail);
      await onRefresh();
      onNotice('WhatsApp notification settings saved.');
    } catch (err) {
      onNotice(err instanceof Error ? err.message : 'Failed to save notification settings.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="rounded-3xl p-5 bg-[#F1F7FF] dark:bg-[#13203a] border border-[#398BFA]/20 text-xs sm:text-sm text-[#263449] dark:text-slate-200 flex items-start gap-3">
        <Info className="w-5 h-5 text-[#398BFA] shrink-0 mt-0.5" />
        <div className="space-y-1.5 leading-relaxed">
          <p className="font-bold text-[#172B4D] dark:text-white">
            Official Meta WhatsApp Cloud API — Cost &amp; Security Disclosure
          </p>
          <p>
            Automatic WhatsApp messages are <strong>NOT guaranteed to be permanently free</strong>. Meta&apos;s official WhatsApp Business Cloud API includes a limited monthly free tier (subject to Meta&apos;s current country/template pricing) and charges per billable conversation/utility template after that.
          </p>
          <p>
            <strong>Free Alternative Built In:</strong> Firebase email verification, Firebase password reset emails, and a pre-filled <code className="font-mono">wa.me</code> welcome button (requires the user to tap Send).
          </p>
          <p className="inline-flex items-center gap-1.5 font-semibold text-emerald-700 dark:text-[#A7E8D0]">
            <ShieldCheck className="w-4 h-4" />
            API access tokens and Phone Number ID are stored ONLY in Firebase Functions Secret Manager — never in Firestore or frontend code.
          </p>
        </div>
      </div>

      <form onSubmit={handleSave} className="glass-card rounded-3xl p-6 space-y-5">
        <div className="flex items-center justify-between gap-4">
          <div className="flex items-center gap-2">
            <Bell className="w-5 h-5 text-[#398BFA]" />
            <h2 className="font-display text-lg font-bold text-[#172B4D] dark:text-white">
              WhatsApp Welcome Settings
            </h2>
          </div>

          <label className="inline-flex items-center gap-2.5 text-sm font-semibold text-[#172B4D] dark:text-white cursor-pointer">
            <input
              type="checkbox"
              checked={form.whatsappEnabled}
              onChange={(e) => setForm({ ...form, whatsappEnabled: e.target.checked })}
              className="w-5 h-5 rounded accent-[#25D366]"
            />
            {form.whatsappEnabled ? 'Enabled' : 'Disabled'}
          </label>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div>
            <label className="block text-xs font-semibold mb-1 text-[#172B4D] dark:text-slate-200">
              Approved Meta Template Name
            </label>
            <input
              type="text"
              value={form.templateName}
              onChange={(e) => setForm({ ...form, templateName: e.target.value })}
              placeholder="rikzen_welcome"
              className="w-full px-3.5 py-2.5 rounded-xl bg-white dark:bg-[#0f1a2e] border border-[#172B4D]/12 dark:border-white/15 text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold mb-1 text-[#172B4D] dark:text-slate-200">
              Template Language Code
            </label>
            <input
              type="text"
              value={form.templateLanguage}
              onChange={(e) => setForm({ ...form, templateLanguage: e.target.value })}
              placeholder="en"
              className="w-full px-3.5 py-2.5 rounded-xl bg-white dark:bg-[#0f1a2e] border border-[#172B4D]/12 dark:border-white/15 text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold mb-1 text-[#172B4D] dark:text-slate-200">
              Website URL for Template
            </label>
            <input
              type="url"
              value={form.defaultWebsiteUrl}
              onChange={(e) => setForm({ ...form, defaultWebsiteUrl: e.target.value })}
              placeholder="https://your-deployed-domain"
              className="w-full px-3.5 py-2.5 rounded-xl bg-white dark:bg-[#0f1a2e] border border-[#172B4D]/12 dark:border-white/15 text-sm"
            />
          </div>
        </div>

        <div>
          <label className="block text-xs font-semibold mb-1 text-[#172B4D] dark:text-slate-200">
            Welcome Message Reference Text
          </label>
          <textarea
            rows={5}
            value={form.welcomeMessagePreview}
            onChange={(e) => setForm({ ...form, welcomeMessagePreview: e.target.value })}
            className="w-full px-3.5 py-2.5 rounded-xl bg-white dark:bg-[#0f1a2e] border border-[#172B4D]/12 dark:border-white/15 text-xs font-mono"
          />
        </div>

        <button
          type="submit"
          disabled={saving}
          className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#398BFA] hover:bg-[#256EE0] disabled:opacity-60 text-white text-sm font-semibold cursor-pointer"
        >
          {saving ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
          Save Notification Config
        </button>
      </form>

      <section className="glass-card rounded-3xl p-6 space-y-4">
        <h3 className="font-display text-base font-bold text-[#172B4D] dark:text-white">
          Notification Logs ({logs.length})
        </h3>

        {logs.length === 0 ? (
          <p className="text-sm text-[#5A6B85] dark:text-slate-400 py-6 text-center">
            No notification logs recorded yet. Server-side logs prevent duplicate welcome messages.
          </p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="uppercase font-mono text-[#5A6B85] border-b border-[#172B4D]/8">
                <tr>
                  <th className="py-2.5 pr-4">User</th>
                  <th className="py-2.5 pr-4">Recipient</th>
                  <th className="py-2.5 pr-4">Channel</th>
                  <th className="py-2.5 pr-4">Status</th>
                  <th className="py-2.5 pr-4">Notes</th>
                  <th className="py-2.5">Date</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#172B4D]/6">
                {logs.map((l) => (
                  <tr key={l.id}>
                    <td className="py-2.5 pr-4 font-semibold text-[#172B4D] dark:text-white">{l.userName}</td>
                    <td className="py-2.5 pr-4 font-mono">{l.recipientMasked}</td>
                    <td className="py-2.5 pr-4">{l.channel}</td>
                    <td className="py-2.5 pr-4 font-bold uppercase">{l.status}</td>
                    <td className="py-2.5 pr-4 text-[#5A6B85]">{l.reason || l.messageId || '—'}</td>
                    <td className="py-2.5 whitespace-nowrap">{formatDate(l.createdAt)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </div>
  );
}
