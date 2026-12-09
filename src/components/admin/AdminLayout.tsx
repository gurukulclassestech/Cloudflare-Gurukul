import { useEffect, useState } from 'react';
import { Link, NavLink, Navigate, Outlet, useLocation } from 'react-router-dom';
import {
  Award,
  BookOpen,
  Building2,
  Calendar,
  Compass,
  CreditCard,
  ExternalLink,
  FileText,
  GraduationCap,
  Image as ImageIcon,
  Inbox,
  IndianRupee,
  LayoutDashboard,
  LayoutList,
  LayoutTemplate,
  Lock,
  LogOut,
  Menu,
  MessageSquareQuote,
  Newspaper,
  PanelBottom,
  Phone,
  Search,
  Settings,
  Sparkles,
  Type,
  UserCheck,
  Users,
  Video,
  X,
} from 'lucide-react';
import { useCallback } from 'react';
import type { ComponentType } from 'react';
import { useAuth } from '../../context/AuthContext';
import { useSite } from '../../context/SiteContext';
import {
  getSeoLockConfig,
  logAdminActivity,
  saveSeoLockConfig,
} from '../../lib/firestoreApi';

interface AdminNavItem {
  label: string;
  path: string;
  icon: ComponentType<{ className?: string }>;
  end?: boolean;
}

const ADMIN_NAV_GROUPS: Array<{ group: string; items: AdminNavItem[] }> = [
  {
    group: 'Overview',
    items: [{ label: 'Dashboard', path: '/admin', icon: LayoutDashboard, end: true }],
  },
  {
    group: 'Website content',
    items: [
      { label: 'Website Settings', path: '/admin/settings', icon: Settings },
      { label: 'Header & Navigation', path: '/admin/navigation', icon: Compass },
      { label: 'Homepage Sections', path: '/admin/homepage', icon: LayoutTemplate },
      { label: 'About Page', path: '/admin/about', icon: FileText },
      { label: 'Courses Page', path: '/admin/courses-page', icon: LayoutList },
      { label: 'Page Texts & Labels', path: '/admin/page-texts', icon: Type },
      { label: 'Campus Facilities', path: '/admin/campus', icon: Building2 },
      { label: 'Homepage Banners', path: '/admin/banners', icon: ImageIcon },
      { label: 'Admission Popup', path: '/admin/popup', icon: Sparkles },
      { label: 'SEO Settings', path: '/admin/seo', icon: Search },
      { label: 'Footer Settings', path: '/admin/footer', icon: PanelBottom },
      { label: 'Contact Settings', path: '/admin/contact', icon: Phone },
    ],
  },
  {
    group: 'Academics',
    items: [
      { label: 'Courses', path: '/admin/courses', icon: BookOpen },
      { label: 'Exams', path: '/admin/exams', icon: Calendar },
      { label: 'Lectures', path: '/admin/lectures', icon: Video },
      { label: 'Results', path: '/admin/results', icon: Award },
      { label: 'Faculty', path: '/admin/faculty', icon: Users },
      { label: 'Testimonials', path: '/admin/testimonials', icon: MessageSquareQuote },
      { label: 'Gallery', path: '/admin/gallery', icon: ImageIcon },
      { label: 'Blogs', path: '/admin/blogs', icon: Newspaper },
    ],
  },
  {
    group: 'Admissions',
    items: [
      { label: 'Enquiries', path: '/admin/enquiries', icon: Inbox },
      { label: 'Admissions', path: '/admin/admissions', icon: GraduationCap },
      { label: 'Payments', path: '/admin/payments', icon: IndianRupee },
      { label: 'Payment Settings', path: '/admin/payment-settings', icon: CreditCard },
    ],
  },
  {
    group: 'Account',
    items: [{ label: 'Admin Account', path: '/admin/account', icon: UserCheck }],
  },
];

export function AdminLayout() {
  const { user, isAdmin, loading, logout } = useAuth();
  const { site, reloadSite } = useSite();
  const { pathname } = useLocation();
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [togglingLock, setTogglingLock] = useState(false);
  const [lockModalOpen, setLockModalOpen] = useState(false);
  const [lockError, setLockError] = useState('');

  const toggleFrontendSeoLock = useCallback(async () => {
    if (togglingLock || !user || !isAdmin) return;
    setTogglingLock(true);
    setLockError('');
    try {
      const current = await getSeoLockConfig().catch(() => null);
      const currentLocked = Boolean(
        current ? current.seo_bill_lock_enabled : site.seo_bill_lock_enabled
      );
      const nextLocked = !currentLocked;
      await saveSeoLockConfig({
        seo_bill_lock_enabled: nextLocked,
        seo_bill_title: site.seo_bill_title || current?.seo_bill_title,
        seo_bill_message: site.seo_bill_message || current?.seo_bill_message,
        seo_bill_base_amount: site.seo_bill_base_amount ?? current?.seo_bill_base_amount,
        seo_bill_gst_percent: site.seo_bill_gst_percent ?? current?.seo_bill_gst_percent,
        seo_bill_upi_id: site.seo_bill_upi_id || site.upi_id || current?.seo_bill_upi_id,
        seo_bill_qr_url: site.seo_bill_qr_url || site.payment_qr_url || current?.seo_bill_qr_url,
        seo_bill_paid_count: site.seo_bill_paid_count ?? current?.seo_bill_paid_count,
        seo_bill_remaining_count: site.seo_bill_remaining_count ?? current?.seo_bill_remaining_count,
      });
      await logAdminActivity(
        'update',
        'page_texts',
        nextLocked
          ? 'Enabled frontend SEO Bill Pending lock screen (Ctrl+Shift+L)'
          : 'Disabled frontend SEO Bill Pending lock screen (Ctrl+Shift+L)'
      ).catch(() => undefined);
      await reloadSite();
      setLockModalOpen(true);
    } catch (err) {
      let msg = err instanceof Error ? err.message : 'Could not update frontend SEO lock.';
      try {
        const parsed = JSON.parse(msg) as { error?: string };
        if (parsed?.error) msg = parsed.error;
      } catch {
        // plain string
      }
      setLockError(msg);
      setLockModalOpen(true);
    } finally {
      setTogglingLock(false);
    }
  }, [togglingLock, user, isAdmin, site, reloadSite]);

  useEffect(() => {
    if (!user || !isAdmin) return;
    const onKeyDown = (e: KeyboardEvent) => {
      const isLKey = e.key.toLowerCase() === 'l' || e.code === 'KeyL';
      if (((e.ctrlKey || e.metaKey) && e.shiftKey && isLKey) || (e.altKey && e.shiftKey && isLKey)) {
        e.preventDefault();
        e.stopPropagation();
        toggleFrontendSeoLock();
      }
    };
    document.addEventListener('keydown', onKeyDown, true);
    return () => document.removeEventListener('keydown', onKeyDown, true);
  }, [user, isAdmin, toggleFrontendSeoLock]);

  useEffect(() => {
    setDrawerOpen(false);
  }, [pathname]);

  useEffect(() => {
    if (!drawerOpen) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = prev;
    };
  }, [drawerOpen]);

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[hsl(var(--brand-surface))]">
        <div className="h-8 w-8 animate-spin rounded-full border-4 border-slate-200 border-t-[hsl(var(--brand-navy))]" />
      </div>
    );
  }

  if (!user || !isAdmin) {
    return <Navigate to="/login" replace />;
  }

  const sidebarContent = (
    <div className="flex h-full flex-col">
      <div className="flex items-center justify-between gap-2 border-b border-[hsl(var(--border))] px-4 py-4">
        <Link to="/admin" className="flex min-w-0 items-center gap-2.5">
          <span className="grid h-9 w-9 shrink-0 place-items-center rounded-lg bg-[#FFBE1B] text-base font-extrabold text-[#122B5C]">
            {(site.institute_name || 'G').trim().charAt(0)}
          </span>
          <span className="min-w-0">
            <span className="block truncate text-[13px] font-bold text-[hsl(var(--brand-navy))]">
              Admin console
            </span>
            <span className="block truncate text-[10px] uppercase tracking-wider text-slate-500">
              {site.institute_name}
            </span>
          </span>
        </Link>
        <button
          type="button"
          onClick={() => setDrawerOpen(false)}
          className="p-1 text-slate-400 lg:hidden"
          aria-label="Close menu"
        >
          <X className="h-5 w-5" aria-hidden="true" />
        </button>
      </div>

      <nav className="flex-1 space-y-5 overflow-y-auto px-3 py-4" aria-label="Admin navigation">
        {ADMIN_NAV_GROUPS.map((grp) => (
          <div key={grp.group}>
            <p className="px-2 pb-1.5 text-[10px] font-bold uppercase tracking-[0.16em] text-slate-400">
              {grp.group}
            </p>
            <div className="space-y-0.5">
              {grp.items.map(({ label, path, icon: Icon, end }) => (
                <NavLink
                  key={path}
                  to={path}
                  end={end}
                  className={({ isActive }) =>
                    `flex items-center gap-2.5 rounded-lg px-2.5 py-2 text-[13px] font-medium transition ${
                      isActive
                        ? 'bg-[hsl(var(--brand-navy))] text-white'
                        : 'text-slate-600 hover:bg-slate-100 hover:text-[hsl(var(--brand-navy))]'
                    }`
                  }
                >
                  <Icon className="h-4 w-4 shrink-0" aria-hidden="true" />
                  <span className="truncate">{label}</span>
                </NavLink>
              ))}
            </div>
          </div>
        ))}
      </nav>

      <div className="border-t border-[hsl(var(--border))] p-3">
        <Link
          to="/"
          target="_blank"
          className="flex items-center gap-2 rounded-lg px-2.5 py-2 text-[13px] font-medium text-slate-600 hover:bg-slate-100"
        >
          <ExternalLink className="h-4 w-4" aria-hidden="true" />
          <span>View website</span>
        </Link>
        <button
          type="button"
          onClick={logout}
          className="flex w-full items-center gap-2 rounded-lg px-2.5 py-2 text-[13px] font-medium text-red-600 hover:bg-red-50"
        >
          <LogOut className="h-4 w-4" aria-hidden="true" />
          <span>Sign out</span>
        </button>
      </div>
    </div>
  );

  return (
    <div className="min-h-[100dvh] bg-[hsl(var(--brand-surface))]">
      <aside className="fixed inset-y-0 left-0 z-40 hidden w-64 border-r border-[hsl(var(--border))] bg-white lg:block">
        {sidebarContent}
      </aside>

      {drawerOpen && (
        <div className="fixed inset-0 z-50 lg:hidden">
          <div
            className="absolute inset-0 bg-[#0B1D40]/50"
            onClick={() => setDrawerOpen(false)}
          />
          <div className="relative h-[100dvh] w-[80vw] max-w-xs bg-white shadow-2xl">
            {sidebarContent}
          </div>
        </div>
      )}

      <div className="lg:pl-64">
        <header className="sticky top-0 z-30 flex h-14 items-center justify-between gap-3 border-b border-[hsl(var(--border))] bg-white/95 px-4 backdrop-blur-xs sm:px-6">
          <button
            type="button"
            onClick={() => setDrawerOpen(true)}
            className="rounded-lg p-2 text-slate-600 hover:bg-slate-100 lg:hidden"
            aria-label="Open menu"
          >
            <Menu className="h-5 w-5" aria-hidden="true" />
          </button>
          <p className="hidden text-xs font-medium text-slate-500 lg:block">
            Content management for {site.institute_name}
          </p>
          <div className="ml-auto flex items-center gap-2 sm:gap-3">
            {site.seo_bill_lock_enabled && (
              <button
                type="button"
                onClick={() => setLockModalOpen(true)}
                className="inline-flex items-center gap-1.5 rounded-lg border border-amber-300 bg-amber-50 px-2.5 py-1 text-[11px] font-bold text-amber-900 hover:bg-amber-100"
              >
                <Lock className="h-3 w-3" aria-hidden="true" />
                <span>Frontend SEO Lock ON</span>
              </button>
            )}
            <span className="hidden text-xs text-slate-500 sm:block">{user.email}</span>
            <span className="text-xs font-bold uppercase tracking-wide text-emerald-700">
              Admin
            </span>
            <button
              type="button"
              onClick={() => setLockModalOpen(true)}
              title="SEO Bill Lock Panel (Ctrl+Shift+L)"
              aria-label="SEO Bill Lock Panel"
              className="grid h-7 w-7 place-items-center rounded-md text-slate-300 transition hover:bg-slate-100 hover:text-[#122B5C]"
            >
              <Lock className="h-3.5 w-3.5" aria-hidden="true" />
            </button>
            <Link
              to="/"
              target="_blank"
              className="hidden items-center gap-1.5 rounded-lg border border-[hsl(var(--border))] px-3 py-1.5 text-xs font-semibold text-[hsl(var(--brand-navy))] hover:bg-[hsl(var(--brand-surface))] sm:inline-flex"
            >
              <span>View site</span>
              <ExternalLink className="h-3 w-3" aria-hidden="true" />
            </Link>
          </div>
        </header>

        <main className="mx-auto w-full max-w-6xl px-4 py-6 sm:px-6 sm:py-8">
          <Outlet />
        </main>
      </div>

      {/* Ctrl + Shift + L Hidden SEO Bill Lock Modal */}
      {lockModalOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Front-End SEO Bill Lock"
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#0B1D40]/60 p-4 backdrop-blur-xs"
          onClick={() => setLockModalOpen(false)}
        >
          <div
            className="w-full max-w-md overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-3 bg-[#122B5C] px-5 py-4 text-white">
              <div className="flex items-center gap-2.5">
                <div className="grid h-9 w-9 place-items-center rounded-lg bg-[#FFBE1B] text-[#122B5C]">
                  <Lock className="h-4 w-4" aria-hidden="true" />
                </div>
                <div>
                  <p className="text-[10px] font-bold uppercase tracking-[0.18em] text-[#FFBE1B]">
                    Shortcut: Ctrl + Shift + L
                  </p>
                  <h2 className="text-base font-extrabold">
                    Front-End SEO Bill Lock
                  </h2>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setLockModalOpen(false)}
                className="rounded-lg p-1 text-white/70 hover:bg-white/10 hover:text-white"
                aria-label="Close"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="space-y-4 p-5">
              <div
                className={`rounded-xl border p-4 ${
                  site.seo_bill_lock_enabled
                    ? 'border-amber-300 bg-amber-50/70'
                    : 'border-slate-200 bg-slate-50'
                }`}
              >
                <p className="text-xs font-extrabold uppercase tracking-wide text-[#122B5C]">
                  Status:{' '}
                  <span className={site.seo_bill_lock_enabled ? 'text-amber-800' : 'text-emerald-700'}>
                    {site.seo_bill_lock_enabled
                      ? 'LOCKED — Showing Pending Bill on Front-End'
                      : 'UNLOCKED — Normal Website Live'}
                  </span>
                </p>
                <p className="mt-1.5 text-xs leading-relaxed text-slate-600">
                  {site.seo_bill_title || 'SEO & Google Search Console Bill Pending'}:{' '}
                  <strong className="tabular-nums text-[#122B5C]">
                    ₹{(site.seo_bill_base_amount ?? 1500).toLocaleString('en-IN')} +{' '}
                    {site.seo_bill_gst_percent ?? 18}% GST = ₹
                    {(
                      (site.seo_bill_base_amount ?? 1500) +
                      Math.round(
                        ((site.seo_bill_base_amount ?? 1500) * (site.seo_bill_gst_percent ?? 18)) /
                          100
                      )
                    ).toLocaleString('en-IN')}
                  </strong>{' '}
                  ({site.seo_bill_paid_count ?? 1} Paid · {site.seo_bill_remaining_count ?? 4}{' '}
                  Remaining)
                </p>
              </div>

              {lockError && (
                <div className="rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-xs font-semibold text-red-700">
                  {lockError}
                </div>
              )}

              <div className="flex flex-col gap-2">
                <button
                  type="button"
                  disabled={togglingLock}
                  onClick={toggleFrontendSeoLock}
                  className={`w-full rounded-lg px-4 py-2.5 text-xs font-extrabold transition disabled:opacity-60 ${
                    site.seo_bill_lock_enabled
                      ? 'bg-emerald-700 text-white hover:bg-emerald-800'
                      : 'bg-[#122B5C] text-[#FFBE1B] hover:opacity-90'
                  }`}
                >
                  {togglingLock
                    ? 'Updating...'
                    : site.seo_bill_lock_enabled
                      ? 'Unlock Front-End (Restore Normal Site)'
                      : 'Lock Front-End Now (Show ₹1,500 + 18% GST)'}
                </button>

                <div className="grid grid-cols-2 gap-2">
                  <Link
                    to="/"
                    target="_blank"
                    className="inline-flex items-center justify-center gap-1.5 rounded-lg border border-slate-200 px-3 py-2 text-xs font-semibold text-[#122B5C] hover:bg-slate-50"
                  >
                    <span>Preview Front-End</span>
                    <ExternalLink className="h-3 w-3" aria-hidden="true" />
                  </Link>
                  <Link
                    to="/admin/hidden-panel"
                    onClick={() => setLockModalOpen(false)}
                    className="inline-flex items-center justify-center rounded-lg border border-slate-200 px-3 py-2 text-xs font-semibold text-[#122B5C] hover:bg-slate-50"
                  >
                    Edit Bill &amp; Search Console
                  </Link>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
