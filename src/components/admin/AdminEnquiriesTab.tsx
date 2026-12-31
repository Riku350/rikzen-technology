import { useMemo, useState } from 'react';
import { Trash2, Mail, MessageCircle } from 'lucide-react';
import { adminUpdateEnquiryStatus, adminDeleteEnquiry } from '../../lib/firestore';
import { formatDate, buildWaMeUrl, normalizeWhatsAppDigits } from '../../lib/validation';
import type { EnquiryItem, EnquiryStatus } from '../../types';

interface Props {
  enquiries: EnquiryItem[];
  actorEmail: string;
  onRefresh: () => Promise<void>;
  onNotice: (msg: string) => void;
}

export function AdminEnquiriesTab({ enquiries, actorEmail, onRefresh, onNotice }: Props) {
  const [filter, setFilter] = useState<'all' | EnquiryStatus>('all');
  const [busyId, setBusyId] = useState('');

  const filtered = useMemo(() => {
    if (filter === 'all') return enquiries;
    return enquiries.filter((e) => e.status === filter);
  }, [enquiries, filter]);

  const handleStatusChange = async (e: EnquiryItem, status: EnquiryStatus) => {
    setBusyId(e.id);
    try {
      await adminUpdateEnquiryStatus(e.id, status, e.adminNotes || '', actorEmail, e.name);
      await onRefresh();
      onNotice(`Marked enquiry from ${e.name} as ${status}.`);
    } catch (err) {
      onNotice(err instanceof Error ? err.message : 'Failed to update status.');
    } finally {
      setBusyId('');
    }
  };

  return (
    <section className="glass-card rounded-3xl p-6 space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <h2 className="font-display text-lg font-bold text-[#172B4D] dark:text-white">
          Enquiry Management ({enquiries.length})
        </h2>

        <div className="flex flex-wrap gap-2">
          {(['all', 'pending', 'contacted', 'completed'] as const).map((status) => (
            <button
              key={status}
              type="button"
              onClick={() => setFilter(status)}
              className={`px-3.5 py-1.5 rounded-full text-xs font-semibold capitalize cursor-pointer ${
                filter === status
                  ? 'bg-[#172B4D] text-white dark:bg-[#398BFA]'
                  : 'bg-[#F1F7FF] dark:bg-white/10 text-[#263449] dark:text-slate-200'
              }`}
            >
              {status}
            </button>
          ))}
        </div>
      </div>

      {filtered.length === 0 ? (
        <p className="text-sm text-[#5A6B85] dark:text-slate-400 py-8 text-center">
          No enquiries in this status filter yet.
        </p>
      ) : (
        <div className="space-y-4">
          {filtered.map((item) => {
            const wa = normalizeWhatsAppDigits(item.whatsappNumber);
            return (
              <div key={item.id} className="p-5 rounded-2xl bg-white/85 dark:bg-[#0f1a2e]/70 border border-[#172B4D]/8 dark:border-white/10 space-y-3">
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <div className="flex items-center gap-2 flex-wrap">
                      <h3 className="font-display text-base font-bold text-[#172B4D] dark:text-white">
                        {item.name}
                      </h3>
                      <span className="px-2 py-0.5 rounded-full text-[10px] font-semibold uppercase bg-[#F1F7FF] dark:bg-white/10 text-[#398BFA]">
                        {item.type}
                      </span>
                      <span className="text-xs text-[#5A6B85] dark:text-slate-400">
                        {formatDate(item.createdAt)}
                      </span>
                    </div>
                    <p className="text-xs font-semibold text-[#398BFA] mt-0.5">
                      {item.service} {item.company ? `• ${item.company}` : ''}
                    </p>
                  </div>

                  <div className="flex items-center gap-2">
                    <select
                      disabled={busyId === item.id}
                      value={item.status}
                      onChange={(e) => handleStatusChange(item, e.target.value as EnquiryStatus)}
                      className="px-3 py-1.5 rounded-xl bg-[#F1F7FF] dark:bg-[#13203a] border border-[#172B4D]/12 text-xs font-bold capitalize"
                    >
                      <option value="pending">Pending</option>
                      <option value="contacted">Contacted</option>
                      <option value="completed">Completed</option>
                    </select>
                    <button
                      type="button"
                      onClick={async () => {
                        if (!window.confirm(`Delete enquiry from ${item.name}?`)) return;
                        await adminDeleteEnquiry(item.id, item.name, actorEmail);
                        await onRefresh();
                        onNotice('Enquiry deleted.');
                      }}
                      className="p-2 rounded-xl text-rose-500 hover:bg-rose-50 dark:hover:bg-rose-950/40 cursor-pointer"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>

                <p className="text-sm text-[#263449] dark:text-slate-200 whitespace-pre-line leading-relaxed">
                  {item.message}
                </p>

                <div className="flex flex-wrap gap-3 pt-2 border-t border-[#172B4D]/6 dark:border-white/8 text-xs">
                  <a
                    href={`mailto:${item.email}`}
                    className="inline-flex items-center gap-1.5 text-[#398BFA] font-semibold hover:underline"
                  >
                    <Mail className="w-3.5 h-3.5" /> {item.email}
                  </a>
                  {wa && (
                    <a
                      href={buildWaMeUrl(wa, `Hello ${item.name}, thank you for contacting RIKZEN TECHNOLOGY regarding ${item.service}.`)}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1.5 text-emerald-600 dark:text-[#A7E8D0] font-semibold hover:underline"
                    >
                      <MessageCircle className="w-3.5 h-3.5" /> WhatsApp ({item.whatsappNumber})
                    </a>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </section>
  );
}
