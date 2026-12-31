import { Users, FolderKanban, MessageSquareText, Bell, Activity } from 'lucide-react';
import { formatDate } from '../../lib/validation';
import type { ActivityLog } from '../../types';

interface Props {
  totalUsers: number;
  totalProjects: number;
  totalEnquiries: number;
  pendingEnquiries: number;
  totalNotifications: number;
  activities: ActivityLog[];
  onNavigate: (tab: string) => void;
}

export function AdminOverviewTab({
  totalUsers,
  totalProjects,
  totalEnquiries,
  pendingEnquiries,
  totalNotifications,
  activities,
  onNavigate,
}: Props) {
  const cards = [
    {
      label: 'Registered Users',
      value: totalUsers,
      sub: 'Firebase Auth + Firestore',
      icon: Users,
      color: 'bg-[#398BFA]/15 text-[#398BFA]',
      tab: 'users',
    },
    {
      label: 'Portfolio Projects',
      value: totalProjects,
      sub: 'Published & draft items',
      icon: FolderKanban,
      color: 'bg-[#A78BFA]/18 text-[#6d4ee3] dark:text-[#c9b8ff]',
      tab: 'portfolio',
    },
    {
      label: 'Total Enquiries',
      value: totalEnquiries,
      sub: `${pendingEnquiries} pending review`,
      icon: MessageSquareText,
      color: 'bg-amber-100 text-amber-700 dark:bg-amber-900/35 dark:text-amber-300',
      tab: 'enquiries',
    },
    {
      label: 'Notification Logs',
      value: totalNotifications,
      sub: 'Deduplicated server logs',
      icon: Bell,
      color: 'bg-[#A7E8D0]/45 text-[#0f5132] dark:bg-emerald-900/35 dark:text-[#A7E8D0]',
      tab: 'notifications',
    },
  ];

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        {cards.map((c) => {
          const Icon = c.icon;
          return (
            <button
              key={c.label}
              type="button"
              onClick={() => onNavigate(c.tab)}
              className="text-left glass-card rounded-3xl p-5 hover:border-[#398BFA]/40 hover:-translate-y-0.5 transition-all cursor-pointer"
            >
              <div className="flex items-center justify-between mb-4">
                <div className={`w-11 h-11 rounded-2xl flex items-center justify-center ${c.color}`}>
                  <Icon className="w-5 h-5" />
                </div>
              </div>
              <p className="font-display text-3xl font-extrabold text-[#172B4D] dark:text-white">
                {c.value}
              </p>
              <p className="text-sm font-semibold text-[#263449] dark:text-slate-200 mt-1">
                {c.label}
              </p>
              <p className="text-xs text-[#5A6B85] dark:text-slate-400 mt-0.5">{c.sub}</p>
            </button>
          );
        })}
      </div>

      <section className="glass-card rounded-3xl p-6 space-y-4">
        <div className="flex items-center gap-2">
          <Activity className="w-5 h-5 text-[#398BFA]" />
          <h2 className="font-display text-lg font-bold text-[#172B4D] dark:text-white">
            Recent Admin Activity
          </h2>
        </div>

        {activities.length === 0 ? (
          <p className="text-sm text-[#5A6B85] dark:text-slate-400 py-6 text-center">
            No recorded admin activity yet. Actions such as adding projects, updating CMS settings, or changing enquiry statuses will appear here.
          </p>
        ) : (
          <div className="divide-y divide-[#172B4D]/8 dark:divide-white/8">
            {activities.map((act) => (
              <div key={act.id} className="py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-1 text-sm">
                <div>
                  <span className="font-semibold text-[#172B4D] dark:text-white">
                    {act.summary || `${act.action}${act.target ? `: ${act.target}` : ''}`}
                  </span>
                  {act.actorEmail && (
                    <span className="text-xs text-[#5A6B85] dark:text-slate-400 ml-2">
                      by {act.actorEmail}
                    </span>
                  )}
                </div>
                <span className="text-xs font-mono text-[#5A6B85] dark:text-slate-400 shrink-0">
                  {formatDate(act.createdAt)}
                </span>
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
