import { useMemo, useState } from 'react';
import { Search, ShieldBan, ShieldCheck, CheckCircle2, Clock } from 'lucide-react';
import { formatDate } from '../../lib/validation';
import { adminToggleUserDisabled } from '../../lib/firestore';
import type { UserProfile } from '../../types';

interface Props {
  users: UserProfile[];
  actorEmail: string;
  onRefresh: () => Promise<void>;
  onNotice: (msg: string) => void;
}

export function AdminUsersTab({ users, actorEmail, onRefresh, onNotice }: Props) {
  const [search, setSearch] = useState('');
  const [busyUid, setBusyUid] = useState('');

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return users;
    return users.filter(
      (u) =>
        u.fullName?.toLowerCase().includes(q) ||
        u.email?.toLowerCase().includes(q) ||
        u.whatsappNumber?.toLowerCase().includes(q)
    );
  }, [users, search]);

  const handleToggleAccess = async (user: UserProfile) => {
    if (user.email?.toLowerCase() === actorEmail.toLowerCase()) {
      onNotice('You cannot disable the active administrator account.');
      return;
    }
    setBusyUid(user.uid);
    try {
      await adminToggleUserDisabled(user.uid, !user.disabled, actorEmail, user.email);
      await onRefresh();
      onNotice(user.disabled ? `Enabled access for ${user.email}.` : `Disabled access for ${user.email}.`);
    } catch (err) {
      onNotice(err instanceof Error ? err.message : 'Failed to update user access.');
    } finally {
      setBusyUid('');
    }
  };

  return (
    <section className="glass-card rounded-3xl p-6 space-y-5">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="font-display text-lg font-bold text-[#172B4D] dark:text-white">
            User Management ({users.length})
          </h2>
          <p className="text-xs text-[#5A6B85] dark:text-slate-400 mt-0.5">
            Passwords are never stored in Firestore or accessible here.
          </p>
        </div>

        <div className="relative w-full sm:w-72">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by name or email..."
            className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-white dark:bg-[#0f1a2e] border border-[#172B4D]/12 dark:border-white/15 text-sm text-[#172B4D] dark:text-white focus:border-[#398BFA] focus:outline-none"
          />
        </div>
      </div>

      {filtered.length === 0 ? (
        <p className="text-sm text-[#5A6B85] dark:text-slate-400 py-8 text-center">
          No matching users found.
        </p>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="text-xs uppercase font-mono text-[#5A6B85] dark:text-slate-400 border-b border-[#172B4D]/8 dark:border-white/10">
              <tr>
                <th className="py-3 pr-4">Name</th>
                <th className="py-3 pr-4">Email</th>
                <th className="py-3 pr-4">Verified</th>
                <th className="py-3 pr-4">WhatsApp Consent</th>
                <th className="py-3 pr-4">Registered</th>
                <th className="py-3 text-right">Access</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#172B4D]/6 dark:divide-white/8">
              {filtered.map((u) => (
                <tr key={u.uid} className={u.disabled ? 'opacity-60' : ''}>
                  <td className="py-3.5 pr-4 font-semibold text-[#172B4D] dark:text-white whitespace-nowrap">
                    {u.fullName}
                  </td>
                  <td className="py-3.5 pr-4 text-[#5A6B85] dark:text-slate-300">
                    {u.email}
                  </td>
                  <td className="py-3.5 pr-4 whitespace-nowrap">
                    {u.emailVerified ? (
                      <span className="inline-flex items-center gap-1 text-xs font-semibold text-emerald-700 dark:text-[#A7E8D0]">
                        <CheckCircle2 className="w-3.5 h-3.5" /> Verified
                      </span>
                    ) : (
                      <span className="inline-flex items-center gap-1 text-xs font-semibold text-amber-600 dark:text-amber-300">
                        <Clock className="w-3.5 h-3.5" /> Pending
                      </span>
                    )}
                  </td>
                  <td className="py-3.5 pr-4 text-xs text-[#5A6B85] dark:text-slate-300 whitespace-nowrap">
                    {u.whatsappConsent ? 'Opted In' : 'No'}
                  </td>
                  <td className="py-3.5 pr-4 text-xs text-[#5A6B85] dark:text-slate-400 whitespace-nowrap">
                    {formatDate(u.createdAt)}
                  </td>
                  <td className="py-3.5 text-right whitespace-nowrap">
                    <button
                      type="button"
                      disabled={busyUid === u.uid || u.email?.toLowerCase() === actorEmail.toLowerCase()}
                      onClick={() => handleToggleAccess(u)}
                      className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold transition-colors cursor-pointer disabled:opacity-40 ${
                        u.disabled
                          ? 'bg-emerald-100 text-emerald-800 hover:bg-emerald-200 dark:bg-emerald-900/40 dark:text-[#A7E8D0]'
                          : 'bg-rose-50 text-rose-700 hover:bg-rose-100 dark:bg-rose-950/40 dark:text-rose-300'
                      }`}
                    >
                      {u.disabled ? <ShieldCheck className="w-3.5 h-3.5" /> : <ShieldBan className="w-3.5 h-3.5" />}
                      {u.disabled ? 'Enable' : 'Disable'}
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </section>
  );
}
