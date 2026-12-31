import { useCallback, useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  LayoutDashboard,
  Users,
  FolderKanban,
  Box,
  FileEdit,
  MessageSquareText,
  Bell,
  LogOut,
  ArrowLeft,
  RefreshCw,
  Loader2,
  CheckCircle2,
  ShieldCheck,
} from 'lucide-react';
import { RikzenLogo } from '../components/RikzenLogo';
import { PageMeta } from '../components/PageMeta';
import { useAuth } from '../context/AuthContext';
import { useSiteData } from '../context/SiteDataContext';
import {
  adminFetchAllUsers,
  adminFetchAllProjects,
  adminFetchAllTestimonials,
  adminFetchAllEnquiries,
  adminFetchNotificationSettings,
  adminFetchNotificationLogs,
  adminFetchActivityLogs,
} from '../lib/firestore';
import { DEFAULT_NOTIFICATION_SETTINGS } from '../lib/constants';
import { AdminOverviewTab } from '../components/admin/AdminOverviewTab';
import { AdminUsersTab } from '../components/admin/AdminUsersTab';
import { AdminPortfolioTab } from '../components/admin/AdminPortfolioTab';
import { AdminProductsTab } from '../components/admin/AdminProductsTab';
import { AdminCmsTab } from '../components/admin/AdminCmsTab';
import { AdminEnquiriesTab } from '../components/admin/AdminEnquiriesTab';
import { AdminNotificationsTab } from '../components/admin/AdminNotificationsTab';
import type {
  ActivityLog,
  EnquiryItem,
  NotificationLog,
  NotificationSettings,
  PortfolioProject,
  TestimonialItem,
  UserProfile,
} from '../types';

const TABS = [
  { id: 'overview', label: 'Dashboard', icon: LayoutDashboard },
  { id: 'users', label: 'Users', icon: Users },
  { id: 'portfolio', label: 'Portfolio', icon: FolderKanban },
  { id: 'products', label: 'Products', icon: Box },
  { id: 'cms', label: 'Website CMS', icon: FileEdit },
  { id: 'enquiries', label: 'Enquiries', icon: MessageSquareText },
  { id: 'notifications', label: 'Notifications', icon: Bell },
] as const;

export function AdminPage() {
  const { user, logout } = useAuth();
  const { settings, services, products, reloadSiteData } = useSiteData();
  const navigate = useNavigate();

  const [tab, setTab] = useState<string>('overview');
  const [loading, setLoading] = useState(true);
  const [notice, setNotice] = useState('');

  const [users, setUsers] = useState<UserProfile[]>([]);
  const [projects, setProjects] = useState<PortfolioProject[]>([]);
  const [testimonials, setTestimonials] = useState<TestimonialItem[]>([]);
  const [enquiries, setEnquiries] = useState<EnquiryItem[]>([]);
  const [notifSettings, setNotifSettings] = useState<NotificationSettings>(DEFAULT_NOTIFICATION_SETTINGS);
  const [notifLogs, setNotifLogs] = useState<NotificationLog[]>([]);
  const [activities, setActivities] = useState<ActivityLog[]>([]);

  const loadAll = useCallback(async () => {
    setLoading(true);
    try {
      const [u, p, t, e, ns, nl, act] = await Promise.all([
        adminFetchAllUsers().catch(() => []),
        adminFetchAllProjects().catch(() => []),
        adminFetchAllTestimonials().catch(() => []),
        adminFetchAllEnquiries().catch(() => []),
        adminFetchNotificationSettings().catch(() => DEFAULT_NOTIFICATION_SETTINGS),
        adminFetchNotificationLogs().catch(() => []),
        adminFetchActivityLogs().catch(() => []),
        reloadSiteData(),
      ]);
      setUsers(u);
      setProjects(p);
      setTestimonials(t);
      setEnquiries(e);
      setNotifSettings(ns);
      setNotifLogs(nl);
      setActivities(act);
    } finally {
      setLoading(false);
    }
  }, [reloadSiteData]);

  useEffect(() => {
    loadAll();
  }, [loadAll]);

  const showNotice = (msg: string) => {
    setNotice(msg);
    setTimeout(() => setNotice(''), 5000);
  };

  const actorEmail = user?.email || '';
  const pendingEnquiries = enquiries.filter((e) => e.status === 'pending').length;

  return (
    <div className="min-h-screen bg-[#F1F7FF] dark:bg-[#0b1220] flex flex-col lg:flex-row">
      <PageMeta title="Admin Panel — RIKZEN TECHNOLOGY" />

      {/* Sidebar */}
      <aside className="lg:w-64 lg:min-h-screen bg-[#172B4D] text-white p-4 sm:p-5 flex flex-col shrink-0">
        <div className="flex items-center justify-between lg:flex-col lg:items-start gap-3 pb-5 border-b border-white/10">
          <Link to="/" aria-label="RIKZEN Home">
            <RikzenLogo inverted />
          </Link>
          <span className="inline-flex items-center gap-1.5 text-[11px] font-mono text-[#A7E8D0] bg-white/8 px-2.5 py-1 rounded-full">
            <ShieldCheck className="w-3.5 h-3.5" /> Admin Verified
          </span>
        </div>

        <nav className="flex lg:flex-col gap-1.5 overflow-x-auto lg:overflow-visible py-4 flex-1">
          {TABS.map(({ id, label, icon: Icon }) => (
            <button
              key={id}
              type="button"
              onClick={() => setTab(id)}
              className={`inline-flex items-center gap-2.5 px-3.5 py-2.5 rounded-xl text-xs sm:text-sm font-semibold whitespace-nowrap transition-colors cursor-pointer ${
                tab === id
                  ? 'bg-[#398BFA] text-white shadow-md'
                  : 'text-slate-300 hover:bg-white/10 hover:text-white'
              }`}
            >
              <Icon className="w-4 h-4 shrink-0" />
              {label}
              {id === 'enquiries' && pendingEnquiries > 0 && (
                <span className="ml-auto px-1.5 py-0.5 rounded-full bg-amber-400 text-[#172B4D] text-[10px] font-bold">
                  {pendingEnquiries}
                </span>
              )}
            </button>
          ))}
        </nav>

        <div className="hidden lg:flex flex-col gap-2 pt-4 border-t border-white/10">
          <Link
            to="/"
            className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl text-xs font-semibold text-slate-300 hover:bg-white/10"
          >
            <ArrowLeft className="w-4 h-4" /> View Live Site
          </Link>
          <button
            type="button"
            onClick={async () => {
              await logout();
              navigate('/', { replace: true });
            }}
            className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl text-xs font-semibold text-rose-300 hover:bg-rose-500/20 cursor-pointer"
          >
            <LogOut className="w-4 h-4" /> Logout
          </button>
        </div>
      </aside>

      {/* Main Workspace */}
      <div className="flex-1 min-w-0 flex flex-col">
        <header className="px-4 sm:px-8 py-4 bg-white/80 dark:bg-[#0f1a2e]/85 backdrop-blur-md border-b border-[#172B4D]/8 dark:border-white/10 flex flex-wrap items-center justify-between gap-3 sticky top-0 z-20">
          <div>
            <h1 className="font-display text-xl font-extrabold text-[#172B4D] dark:text-white">
              {TABS.find((t) => t.id === tab)?.label}
            </h1>
            <p className="text-xs text-[#5A6B85] dark:text-slate-400">
              Signed in as {actorEmail}
            </p>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={loadAll}
              disabled={loading}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#F1F7FF] dark:bg-white/10 text-xs font-semibold text-[#172B4D] dark:text-white hover:bg-[#398BFA] hover:text-white transition-colors cursor-pointer"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />
              Refresh
            </button>
            <Link
              to="/dashboard"
              className="px-3.5 py-2 rounded-xl border border-[#172B4D]/12 dark:border-white/15 text-xs font-semibold text-[#172B4D] dark:text-white"
            >
              User View
            </Link>
          </div>
        </header>

        <main className="p-4 sm:p-8 max-w-7xl w-full mx-auto space-y-5 flex-1">
          {notice && (
            <div
              role="status"
              className="p-3.5 rounded-2xl bg-emerald-50 dark:bg-emerald-950/50 border border-emerald-200 dark:border-emerald-700/50 text-emerald-900 dark:text-emerald-100 text-xs sm:text-sm flex items-center gap-2"
            >
              <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
              {notice}
            </div>
          )}

          {loading ? (
            <div className="py-20 flex flex-col items-center gap-3 text-sm text-[#5A6B85]">
              <Loader2 className="w-7 h-7 animate-spin text-[#398BFA]" />
              Loading admin workspace...
            </div>
          ) : (
            <>
              {tab === 'overview' && (
                <AdminOverviewTab
                  totalUsers={users.length}
                  totalProjects={projects.length}
                  totalEnquiries={enquiries.length}
                  pendingEnquiries={pendingEnquiries}
                  totalNotifications={notifLogs.length}
                  activities={activities}
                  onNavigate={setTab}
                />
              )}
              {tab === 'users' && (
                <AdminUsersTab
                  users={users}
                  actorEmail={actorEmail}
                  onRefresh={loadAll}
                  onNotice={showNotice}
                />
              )}
              {tab === 'portfolio' && (
                <AdminPortfolioTab
                  projects={projects}
                  actorEmail={actorEmail}
                  onRefresh={loadAll}
                  onNotice={showNotice}
                />
              )}
              {tab === 'products' && (
                <AdminProductsTab
                  products={products}
                  actorEmail={actorEmail}
                  onRefresh={loadAll}
                  onNotice={showNotice}
                />
              )}
              {tab === 'cms' && (
                <AdminCmsTab
                  settings={settings}
                  services={services}
                  testimonials={testimonials}
                  actorEmail={actorEmail}
                  onRefresh={loadAll}
                  onNotice={showNotice}
                />
              )}
              {tab === 'enquiries' && (
                <AdminEnquiriesTab
                  enquiries={enquiries}
                  actorEmail={actorEmail}
                  onRefresh={loadAll}
                  onNotice={showNotice}
                />
              )}
              {tab === 'notifications' && (
                <AdminNotificationsTab
                  settings={notifSettings}
                  logs={notifLogs}
                  actorEmail={actorEmail}
                  onRefresh={loadAll}
                  onNotice={showNotice}
                />
              )}
            </>
          )}
        </main>
      </div>
    </div>
  );
}
