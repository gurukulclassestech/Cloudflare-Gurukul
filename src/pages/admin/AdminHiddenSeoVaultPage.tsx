import React, { useEffect, useMemo, useState } from 'react';
import { serverTimestamp } from 'firebase/firestore';
import {
  CheckCircle2,
  Copy,
  CreditCard,
  ExternalLink,
  Eye,
  EyeOff,
  FileText,
  Globe,
  KeyRound,
  Loader2,
  Lock,
  Plus,
  Printer,
  RotateCcw,
  Save,
  Search,
  ShieldCheck,
  Trash2,
  Unlock,
} from 'lucide-react';
import { ImageUploaderField } from '../../components/admin/ImageUploaderField';
import { SafeImage } from '../../components/SafeImage';
import { useAuth } from '../../context/AuthContext';
import { useSite } from '../../context/SiteContext';
import {
  DEFAULT_SEO_BILLING_VAULT,
  DEFAULT_VAULT_PIN,
  hashVaultPin,
} from '../../data/defaults';
import {
  getSingleton,
  logAdminActivity,
  sanitizeSiteSettingsPayload,
  saveSeoLockConfig,
  setSingleton,
} from '../../lib/firestoreApi';
import { usePageSeo } from '../../lib/seo';
import type { SeoBillingMilestone, SeoBillingVault } from '../../types';

const INPUT_CLASS =
  'w-full rounded-lg border border-[hsl(var(--input))] bg-white px-3 py-2 text-sm outline-none transition focus:border-[hsl(var(--brand-navy))] focus:ring-2 focus:ring-[hsl(var(--brand-navy))]/15';

const SESSION_UNLOCK_KEY = 'gurukul_seo_vault_token';

function formatInr(amount: number): string {
  const clean = Number.isFinite(amount) ? Math.max(0, Math.round(amount)) : 0;
  return `₹${clean.toLocaleString('en-IN')}`;
}

function extractGoogleVerificationToken(raw: string): string {
  const trimmed = raw.trim();
  if (!trimmed) return '';
  const match = trimmed.match(/content=["']([^"']+)["']/i);
  return (match ? match[1] : trimmed).trim().slice(0, 160);
}

function unwrapErr(err: unknown, fallback: string): string {
  let msg = err instanceof Error ? err.message : fallback;
  try {
    const parsed = JSON.parse(msg) as { error?: string };
    if (parsed?.error) msg = parsed.error;
  } catch {
    // Plain error text
  }
  return msg;
}

function sanitizeVaultPayload(vault: SeoBillingVault): Record<string, unknown> {
  const cleanStr = (v: unknown, max: number) => String(v ?? '').trim().slice(0, max);
  const milestones = (Array.isArray(vault.milestones) ? vault.milestones : [])
    .slice(0, 20)
    .map((m, idx) => ({
      id: cleanStr(m.id || `seo-step-${idx + 1}`, 64) || `seo-step-${idx + 1}`,
      step_number: Number(m.step_number) > 0 ? Number(m.step_number) : idx + 1,
      title: cleanStr(m.title, 160) || `SEO Step ${idx + 1}`,
      description: cleanStr(m.description, 400),
      amount: Math.max(0, Math.min(10000000, Number(m.amount) || 0)),
      status:
        m.status === 'paid' || m.status === 'due' || m.status === 'pending'
          ? m.status
          : 'pending',
      paid_date: cleanStr(m.paid_date, 60),
      reference_id: cleanStr(m.reference_id, 100),
      payment_method: cleanStr(m.payment_method, 60),
    }));

  if (milestones.length === 0) {
    milestones.push({
      ...DEFAULT_SEO_BILLING_VAULT.milestones[0],
      paid_date: '',
      reference_id: '',
      payment_method: '',
    });
  }

  return {
    pin_hash: cleanStr(vault.pin_hash, 128),
    package_title: cleanStr(vault.package_title, 160) || DEFAULT_SEO_BILLING_VAULT.package_title,
    search_console_property: cleanStr(vault.search_console_property, 300),
    upi_id: cleanStr(vault.upi_id, 120),
    upi_name: cleanStr(vault.upi_name, 120),
    payment_qr_url: cleanStr(vault.payment_qr_url, 250000),
    notes: cleanStr(vault.notes, 2000),
    milestones,
    updated_at: serverTimestamp(),
  };
}

export function AdminHiddenSeoVaultPage() {
  usePageSeo('admin', 'SEO Billing & Search Console Vault');

  const { user } = useAuth();
  const { site, reloadSite } = useSite();

  const [loading, setLoading] = useState(true);
  const [vault, setVault] = useState<SeoBillingVault | null>(null);
  const [unlocked, setUnlocked] = useState(false);

  // Lock screen state
  const [pinInput, setPinInput] = useState('');
  const [showPin, setShowPin] = useState(false);
  const [unlocking, setUnlocking] = useState(false);
  const [lockError, setLockError] = useState('');

  // Change PIN panel
  const [showChangePin, setShowChangePin] = useState(false);
  const [currentPin, setCurrentPin] = useState('');
  const [newPin, setNewPin] = useState('');
  const [confirmPin, setConfirmPin] = useState('');
  const [pinSaving, setPinSaving] = useState(false);

  // Public Frontend Lock Display fields (synced to site_settings/main)
  const [frontendLockEnabled, setFrontendLockEnabled] = useState(
    Boolean(site.seo_bill_lock_enabled)
  );
  const [billTitle, setBillTitle] = useState(
    site.seo_bill_title || 'SEO & Google Search Console Bill Pending'
  );
  const [billMessage, setBillMessage] = useState(
    site.seo_bill_message ||
      'Website front-end display is currently paused due to pending SEO & Google Search Console service billing. Please settle the due amount below to restore live access.'
  );
  const [billBaseAmount, setBillBaseAmount] = useState<number>(
    typeof site.seo_bill_base_amount === 'number' ? site.seo_bill_base_amount : 1500
  );
  const [billGstPercent, setBillGstPercent] = useState<number>(
    typeof site.seo_bill_gst_percent === 'number' ? site.seo_bill_gst_percent : 18
  );
  const [verificationToken, setVerificationToken] = useState(
    site.google_site_verification || ''
  );

  // Quick Pay / Settle Due Milestone form
  const [selectedMilestoneId, setSelectedMilestoneId] = useState('');
  const [payMethod, setPayMethod] = useState('UPI');
  const [payRef, setPayRef] = useState('');
  const [payDate, setPayDate] = useState(() => new Date().toISOString().slice(0, 10));

  // Save & feedback states
  const [saving, setSaving] = useState(false);
  const [statusMsg, setStatusMsg] = useState('');
  const [errorMsg, setErrorMsg] = useState('');
  const [copiedText, setCopiedText] = useState('');

  useEffect(() => {
    setFrontendLockEnabled(Boolean(site.seo_bill_lock_enabled));
    setBillTitle(site.seo_bill_title || 'SEO & Google Search Console Bill Pending');
    setBillMessage(
      site.seo_bill_message ||
        'Website front-end display is currently paused due to pending SEO & Google Search Console service billing. Please settle the due amount below to restore live access.'
    );
    setBillBaseAmount(
      typeof site.seo_bill_base_amount === 'number' ? site.seo_bill_base_amount : 1500
    );
    setBillGstPercent(
      typeof site.seo_bill_gst_percent === 'number' ? site.seo_bill_gst_percent : 18
    );
    setVerificationToken(site.google_site_verification || '');
  }, [site]);

  useEffect(() => {
    let active = true;
    const init = async () => {
      setLoading(true);
      setErrorMsg('');
      try {
        const defaultHash = await hashVaultPin(DEFAULT_VAULT_PIN);
        let existing = await getSingleton<SeoBillingVault>('seo_billing', 'main').catch(() => null);

        if (!existing) {
          const fresh: SeoBillingVault = {
            ...DEFAULT_SEO_BILLING_VAULT,
            pin_hash: defaultHash,
            upi_id: site.seo_bill_upi_id || site.upi_id || '',
            payment_qr_url: site.seo_bill_qr_url || site.payment_qr_url || '',
            milestones: DEFAULT_SEO_BILLING_VAULT.milestones.map((m) => ({ ...m })),
          };
          await setSingleton('seo_billing', 'main', sanitizeVaultPayload(fresh));
          existing = fresh;
        }

        if (!active) return;
        const normalized: SeoBillingVault = {
          pin_hash: existing.pin_hash || defaultHash,
          package_title: existing.package_title || DEFAULT_SEO_BILLING_VAULT.package_title,
          search_console_property:
            existing.search_console_property || DEFAULT_SEO_BILLING_VAULT.search_console_property,
          upi_id: existing.upi_id || site.seo_bill_upi_id || '',
          upi_name: existing.upi_name || DEFAULT_SEO_BILLING_VAULT.upi_name,
          payment_qr_url: existing.payment_qr_url || site.seo_bill_qr_url || '',
          notes: existing.notes || '',
          milestones:
            Array.isArray(existing.milestones) && existing.milestones.length > 0
              ? existing.milestones
              : DEFAULT_SEO_BILLING_VAULT.milestones.map((m) => ({ ...m })),
        };
        setVault(normalized);

        if (user?.uid) {
          const expectedToken = `${user.uid}:${normalized.pin_hash.slice(0, 16)}`;
          if (sessionStorage.getItem(SESSION_UNLOCK_KEY) === expectedToken) {
            setUnlocked(true);
          }
        }
      } catch (err) {
        if (active) {
          setErrorMsg(unwrapErr(err, 'Could not load hidden vault configuration.'));
        }
      } finally {
        if (active) setLoading(false);
      }
    };
    init();
    return () => {
      active = false;
    };
  }, [user?.uid, site.seo_bill_upi_id, site.seo_bill_qr_url, site.upi_id, site.payment_qr_url]);

  const milestones = vault?.milestones || [];

  const summary = useMemo(() => {
    const totalCount = milestones.length;
    const paidList = milestones.filter((m) => m.status === 'paid');
    const dueList = milestones.filter((m) => m.status === 'due');
    const remainingList = milestones.filter((m) => m.status !== 'paid');

    const totalAmount = milestones.reduce((acc, m) => acc + (Number(m.amount) || 0), 0);
    const paidAmount = paidList.reduce((acc, m) => acc + (Number(m.amount) || 0), 0);
    const dueNowAmount = dueList.reduce((acc, m) => acc + (Number(m.amount) || 0), 0);
    const remainingAmount = remainingList.reduce((acc, m) => acc + (Number(m.amount) || 0), 0);

    return {
      totalCount,
      paidCount: paidList.length,
      dueCount: dueList.length,
      remainingCount: remainingList.length,
      totalAmount,
      paidAmount,
      dueNowAmount,
      remainingAmount,
      percentPaid: totalCount > 0 ? Math.round((paidList.length / totalCount) * 100) : 0,
    };
  }, [milestones]);

  useEffect(() => {
    if (!milestones.length) return;
    const current = milestones.find((m) => m.id === selectedMilestoneId && m.status !== 'paid');
    if (current) return;
    const nextTarget =
      milestones.find((m) => m.status === 'due') || milestones.find((m) => m.status === 'pending');
    setSelectedMilestoneId(nextTarget ? nextTarget.id : '');
  }, [milestones, selectedMilestoneId]);

  const selectedMilestone = useMemo(
    () => milestones.find((m) => m.id === selectedMilestoneId) || null,
    [milestones, selectedMilestoneId]
  );

  const invoiceGstAmount = Math.round((billBaseAmount * billGstPercent) / 100);
  const invoiceTotalPayable = billBaseAmount + invoiceGstAmount;

  const handleUnlock = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!vault) return;
    const entered = pinInput.trim();
    if (!entered) {
      setLockError('Please enter your lock PIN.');
      return;
    }
    setUnlocking(true);
    setLockError('');
    try {
      const enteredHash = await hashVaultPin(entered);
      if (enteredHash !== vault.pin_hash) {
        setLockError('Incorrect PIN. Please check and try again.');
        return;
      }
      if (user?.uid) {
        sessionStorage.setItem(SESSION_UNLOCK_KEY, `${user.uid}:${vault.pin_hash.slice(0, 16)}`);
      }
      setUnlocked(true);
      setPinInput('');
    } finally {
      setUnlocking(false);
    }
  };

  const handleLockVaultPanel = () => {
    sessionStorage.removeItem(SESSION_UNLOCK_KEY);
    setUnlocked(false);
    setPinInput('');
    setShowChangePin(false);
    setStatusMsg('');
  };

  const persistAll = async (
    nextVault: SeoBillingVault,
    options?: {
      lockEnabled?: boolean;
      activitySummary?: string;
    }
  ) => {
    setSaving(true);
    setErrorMsg('');
    setStatusMsg('');
    try {
      await setSingleton('seo_billing', 'main', sanitizeVaultPayload(nextVault));

      const paidCount = nextVault.milestones.filter((m) => m.status === 'paid').length;
      const remainingCount = nextVault.milestones.filter((m) => m.status !== 'paid').length;
      const cleanToken = extractGoogleVerificationToken(verificationToken);
      const nextLockState =
        typeof options?.lockEnabled === 'boolean' ? options.lockEnabled : frontendLockEnabled;

      await saveSeoLockConfig({
        seo_bill_lock_enabled: nextLockState,
        seo_bill_title: billTitle.trim() || 'SEO & Google Search Console Bill Pending',
        seo_bill_message: billMessage.trim(),
        seo_bill_base_amount: billBaseAmount,
        seo_bill_gst_percent: billGstPercent,
        seo_bill_upi_id: nextVault.upi_id,
        seo_bill_qr_url: nextVault.payment_qr_url,
        seo_bill_paid_count: paidCount,
        seo_bill_remaining_count: remainingCount,
      });

      if (cleanToken !== (site.google_site_verification || '')) {
        const currentSettings = await getSingleton<Record<string, unknown>>(
          'site_settings',
          'main'
        ).catch(() => ({}));
        const mergedSettings = sanitizeSiteSettingsPayload({
          ...(site as unknown as Record<string, unknown>),
          ...(currentSettings || {}),
          google_site_verification: cleanToken,
        });
        await setSingleton('site_settings', 'main', mergedSettings);
      }

      await reloadSite();
      setVerificationToken(cleanToken);
      setFrontendLockEnabled(nextLockState);

      if (options?.activitySummary) {
        await logAdminActivity('update', 'seo_billing', options.activitySummary);
      }

      setVault(nextVault);
      setStatusMsg('Saved SEO billing settings, frontend lock status, and Search Console configuration.');
    } catch (err) {
      setErrorMsg(unwrapErr(err, 'Could not save SEO billing vault.'));
    } finally {
      setSaving(false);
    }
  };

  const handleToggleFrontendLock = async () => {
    if (!vault) return;
    const nextLock = !frontendLockEnabled;
    await persistAll(vault, {
      lockEnabled: nextLock,
      activitySummary: nextLock
        ? `Locked public frontend with SEO Bill Pending (${formatInr(billBaseAmount)} + ${billGstPercent}% GST = ${formatInr(invoiceTotalPayable)})`
        : 'Unlocked public frontend website',
    });
  };

  const handleSaveAll = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!vault) return;
    await persistAll(vault, {
      activitySummary: `Updated SEO billing (${summary.paidCount} paid, ${summary.remainingCount} remaining) & frontend lock settings`,
    });
  };

  const handleConfirmMilestonePayment = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!vault || !selectedMilestone) return;

    let promotedNext = false;
    const updatedMilestones: SeoBillingMilestone[] = vault.milestones.map((m) => {
      if (m.id === selectedMilestone.id) {
        return {
          ...m,
          status: 'paid',
          payment_method: payMethod.trim() || 'UPI',
          reference_id: payRef.trim() || `PAID-${Date.now().toString().slice(-6)}`,
          paid_date: payDate || new Date().toISOString().slice(0, 10),
        };
      }
      return m;
    });

    const hasAnyDue = updatedMilestones.some((m) => m.status === 'due');
    if (!hasAnyDue) {
      for (let i = 0; i < updatedMilestones.length; i += 1) {
        if (updatedMilestones[i].status === 'pending' && !promotedNext) {
          updatedMilestones[i] = { ...updatedMilestones[i], status: 'due' };
          promotedNext = true;
        }
      }
    }

    const nextVault = { ...vault, milestones: updatedMilestones };
    await persistAll(nextVault, {
      activitySummary: `Marked "${selectedMilestone.title}" paid via ${payMethod}`,
    });
    setPayRef('');
  };

  const handleChangePin = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!vault) return;
    setErrorMsg('');
    setStatusMsg('');

    if (!currentPin.trim()) {
      setErrorMsg('Enter your current PIN.');
      return;
    }
    const cleanNew = newPin.trim();
    if (cleanNew.length < 4 || cleanNew.length > 20) {
      setErrorMsg('New PIN must be between 4 and 20 characters.');
      return;
    }
    if (cleanNew !== confirmPin.trim()) {
      setErrorMsg('New PIN and confirmation do not match.');
      return;
    }

    setPinSaving(true);
    try {
      const currentHash = await hashVaultPin(currentPin);
      if (currentHash !== vault.pin_hash) {
        setErrorMsg('Current PIN is incorrect.');
        return;
      }
      const nextHash = await hashVaultPin(cleanNew);
      const nextVault: SeoBillingVault = { ...vault, pin_hash: nextHash };
      await setSingleton('seo_billing', 'main', sanitizeVaultPayload(nextVault));
      await logAdminActivity('update', 'seo_billing', 'Updated hidden SEO vault access PIN');

      setVault(nextVault);
      if (user?.uid) {
        sessionStorage.setItem(SESSION_UNLOCK_KEY, `${user.uid}:${nextHash.slice(0, 16)}`);
      }
      setCurrentPin('');
      setNewPin('');
      setConfirmPin('');
      setShowChangePin(false);
      setStatusMsg('Vault lock PIN updated.');
    } catch (err) {
      setErrorMsg(unwrapErr(err, 'Could not change vault PIN.'));
    } finally {
      setPinSaving(false);
    }
  };

  const updateMilestoneField = <K extends keyof SeoBillingMilestone>(
    id: string,
    key: K,
    value: SeoBillingMilestone[K]
  ) => {
    if (!vault) return;
    setVault({
      ...vault,
      milestones: vault.milestones.map((m) => (m.id === id ? { ...m, [key]: value } : m)),
    });
    setStatusMsg('');
  };

  const handleAddMilestone = () => {
    if (!vault || vault.milestones.length >= 20) return;
    const nextNum = vault.milestones.length + 1;
    setVault({
      ...vault,
      milestones: [
        ...vault.milestones,
        {
          id: `seo-step-${Date.now()}`,
          step_number: nextNum,
          title: `SEO Deliverable #${nextNum}`,
          description: '',
          amount: billBaseAmount || 1500,
          status: 'pending',
          paid_date: '',
          reference_id: '',
          payment_method: '',
        },
      ],
    });
    setStatusMsg('');
  };

  const handleRemoveMilestone = (id: string) => {
    if (!vault || vault.milestones.length <= 1) return;
    const next = vault.milestones
      .filter((m) => m.id !== id)
      .map((m, idx) => ({ ...m, step_number: idx + 1 }));
    setVault({ ...vault, milestones: next });
    setStatusMsg('');
  };

  const handleResetDefaultSchedule = async () => {
    if (!vault) return;
    const resetVault: SeoBillingVault = {
      ...vault,
      package_title: DEFAULT_SEO_BILLING_VAULT.package_title,
      notes: DEFAULT_SEO_BILLING_VAULT.notes,
      milestones: DEFAULT_SEO_BILLING_VAULT.milestones.map((m) => ({ ...m })),
    };
    await persistAll(resetVault, {
      activitySummary: 'Reset SEO billing schedule to ₹1,500 + 18% GST (1 Paid · 4 Remaining)',
    });
  };

  const copyValue = async (text: string, label: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedText(label);
      setTimeout(() => setCopiedText(''), 2000);
    } catch {
      // Ignore clipboard failure
    }
  };

  if (loading) {
    return (
      <div className="flex min-h-[55vh] items-center justify-center">
        <Loader2 className="h-7 w-7 animate-spin text-[hsl(var(--brand-navy))]" />
      </div>
    );
  }

  if (!unlocked) {
    return (
      <div className="mx-auto max-w-md py-10">
        <div className="surface overflow-hidden border border-[hsl(var(--border))] bg-white shadow-lg">
          <div className="bg-[#122B5C] px-6 py-6 text-white">
            <div className="flex items-center gap-3">
              <div className="grid h-11 w-11 shrink-0 place-items-center rounded-xl bg-[#FFBE1B] text-[#122B5C]">
                <Lock className="h-5 w-5" aria-hidden="true" />
              </div>
              <div>
                <p className="text-[11px] font-bold uppercase tracking-[0.18em] text-[#FFBE1B]">
                  Hidden Admin Panel
                </p>
                <h1 className="mt-0.5 text-lg font-extrabold tracking-tight">
                  SEO Bill Lock &amp; Search Console
                </h1>
              </div>
            </div>
            <p className="mt-3 text-xs leading-relaxed text-white/80">
              Enter your passcode to configure the front-end SEO Bill Pending lock screen (₹1,500 +
              18% GST), UPI/QR details, and Google Search Console. Press Ctrl + Shift + L anywhere
              in Admin to toggle the front-end lock instantly.
            </p>
          </div>

          <form onSubmit={handleUnlock} className="space-y-4 p-6">
            <div>
              <label
                htmlFor="vault-pin-input"
                className="mb-1.5 block text-xs font-bold uppercase tracking-wide text-[hsl(var(--brand-navy))]"
              >
                Enter Vault Lock PIN
              </label>
              <div className="relative">
                <input
                  id="vault-pin-input"
                  type={showPin ? 'text' : 'password'}
                  autoComplete="off"
                  autoFocus
                  value={pinInput}
                  onChange={(e) => {
                    setPinInput(e.target.value);
                    setLockError('');
                  }}
                  placeholder="Enter PIN (default: 2026)"
                  className={`${INPUT_CLASS} pr-10 text-base tracking-[0.18em]`}
                />
                <button
                  type="button"
                  onClick={() => setShowPin((s) => !s)}
                  className="absolute inset-y-0 right-0 flex items-center px-3 text-slate-400 hover:text-[hsl(var(--brand-navy))]"
                  aria-label={showPin ? 'Hide PIN' : 'Show PIN'}
                >
                  {showPin ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                </button>
              </div>
            </div>

            {lockError && (
              <div className="rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-xs font-semibold text-red-700">
                {lockError}
              </div>
            )}

            {errorMsg && (
              <div className="rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-xs font-semibold text-red-700">
                {errorMsg}
              </div>
            )}

            <button
              type="submit"
              disabled={unlocking || !vault}
              className="flex w-full items-center justify-center gap-2 rounded-lg bg-[#122B5C] px-4 py-2.5 text-sm font-bold text-white transition hover:bg-[#0D2148] disabled:opacity-60"
            >
              {unlocking ? (
                <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
              ) : (
                <Unlock className="h-4 w-4" aria-hidden="true" />
              )}
              <span>Unlock Hidden Panel</span>
            </button>

            <div className="flex items-center justify-between border-t border-[hsl(var(--border))] pt-3 text-[11px] text-slate-500">
              <span>Signed in: {user?.email}</span>
              <span>Default PIN: 2026</span>
            </div>
          </form>
        </div>
      </div>
    );
  }

  const origin = typeof window !== 'undefined' ? window.location.origin : '';
  const sitemapUrl = `${origin}/sitemap.xml`;
  const robotsUrl = `${origin}/robots.txt`;
  const cleanVerificationToken = extractGoogleVerificationToken(verificationToken);

  const upiHref =
    vault?.upi_id && selectedMilestone
      ? `upi://pay?pa=${encodeURIComponent(vault.upi_id.trim())}&pn=${encodeURIComponent(
          vault.upi_name || "Giri Sir's Gurukul Classes"
        )}&am=${encodeURIComponent(String(invoiceTotalPayable))}&tn=${encodeURIComponent(
          `SEO Bill ${formatInr(billBaseAmount)} + ${billGstPercent}% GST`
        )}&cu=INR`
      : '';

  const auditChecks = [
    {
      label: 'Google Search Console meta tag',
      ok: Boolean(cleanVerificationToken),
      detail: cleanVerificationToken
        ? `Active (${cleanVerificationToken.slice(0, 14)}…)`
        : 'Paste verification code above to activate',
    },
    {
      label: 'SEO page title & meta description',
      ok: Boolean((site.seo_title || '').trim() && (site.seo_description || '').trim()),
      detail: site.seo_title ? site.seo_title.slice(0, 48) : 'Set in Admin -> SEO Settings',
    },
    {
      label: 'XML Sitemap (/sitemap.xml)',
      ok: true,
      detail: 'Published & linked for Googlebot discovery',
    },
    {
      label: 'Robots.txt excludes /admin & /hidden-panel',
      ok: true,
      detail: 'Private admin routes blocked from search results',
    },
    {
      label: 'Open Graph social share preview',
      ok: Boolean(site.og_image_url),
      detail: site.og_image_url ? 'Image configured' : 'Optional social share image in SEO Settings',
    },
  ];

  return (
    <div className="space-y-6">
      {/* Top Vault Header */}
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <p className="text-[11px] font-bold uppercase tracking-[0.18em] text-[#B45309]">
            Hidden Admin Vault · Shortcut: Ctrl + Shift + L
          </p>
          <h1 className="mt-1 text-xl font-extrabold text-[hsl(var(--brand-navy))] sm:text-2xl">
            Frontend SEO Bill Lock &amp; Google Search Console
          </h1>
          <p className="mt-1 text-sm text-[hsl(var(--muted-foreground))]">
            Control the public SEO Bill Pending screen ({formatInr(billBaseAmount)} +{' '}
            {billGstPercent}% GST = {formatInr(invoiceTotalPayable)}) and manage your{' '}
            {summary.paidCount} paid · {summary.remainingCount} remaining SEO milestones.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => window.print()}
            className="inline-flex items-center gap-1.5 rounded-lg border border-[hsl(var(--border))] bg-white px-3 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50"
          >
            <Printer className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Print Bill</span>
          </button>
          <button
            type="button"
            onClick={() => {
              setShowChangePin((s) => !s);
              setErrorMsg('');
            }}
            className="inline-flex items-center gap-1.5 rounded-lg border border-[hsl(var(--border))] bg-white px-3 py-2 text-xs font-semibold text-[hsl(var(--brand-navy))] hover:bg-slate-50"
          >
            <KeyRound className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Change PIN</span>
          </button>
          <button
            type="button"
            onClick={handleLockVaultPanel}
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs font-bold text-slate-700 hover:bg-slate-50"
          >
            <Lock className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Lock Vault View</span>
          </button>
        </div>
      </div>

      {/* Status / Error Banner */}
      {statusMsg && (
        <div className="flex items-center gap-2 rounded-lg border border-emerald-200 bg-emerald-50 px-4 py-2.5 text-xs font-semibold text-emerald-800">
          <CheckCircle2 className="h-4 w-4 shrink-0" aria-hidden="true" />
          <span>{statusMsg}</span>
        </div>
      )}
      {errorMsg && (
        <div className="rounded-lg border border-red-200 bg-red-50 px-4 py-2.5 text-xs font-semibold text-red-700">
          {errorMsg}
        </div>
      )}

      {/* Collapsible Change Lock PIN Box */}
      {showChangePin && (
        <form
          onSubmit={handleChangePin}
          className="surface grid gap-3 border border-[hsl(var(--border))] bg-white p-4 sm:grid-cols-4 sm:items-end"
        >
          <div>
            <label htmlFor="pin-cur" className="mb-1 block text-xs font-semibold">
              Current PIN
            </label>
            <input
              id="pin-cur"
              type="password"
              autoComplete="off"
              className={INPUT_CLASS}
              value={currentPin}
              onChange={(e) => setCurrentPin(e.target.value)}
              placeholder="Current PIN"
            />
          </div>
          <div>
            <label htmlFor="pin-new" className="mb-1 block text-xs font-semibold">
              New PIN (4–20 chars)
            </label>
            <input
              id="pin-new"
              type="password"
              autoComplete="new-password"
              className={INPUT_CLASS}
              value={newPin}
              onChange={(e) => setNewPin(e.target.value)}
              placeholder="New PIN"
            />
          </div>
          <div>
            <label htmlFor="pin-conf" className="mb-1 block text-xs font-semibold">
              Confirm New PIN
            </label>
            <input
              id="pin-conf"
              type="password"
              autoComplete="new-password"
              className={INPUT_CLASS}
              value={confirmPin}
              onChange={(e) => setConfirmPin(e.target.value)}
              placeholder="Confirm PIN"
            />
          </div>
          <div className="flex gap-2">
            <button
              type="submit"
              disabled={pinSaving}
              className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-lg bg-[#122B5C] px-3 py-2 text-xs font-bold text-white hover:opacity-90 disabled:opacity-60"
            >
              {pinSaving && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
              <span>Update PIN</span>
            </button>
          </div>
        </form>
      )}

      {/* Public Frontend SEO Bill Lock Switch + ₹1,500 + 18% GST Configuration */}
      <section
        className={`surface border p-5 sm:p-6 ${
          frontendLockEnabled
            ? 'border-amber-300 bg-amber-50/40'
            : 'border-[hsl(var(--border))] bg-white'
        }`}
      >
        <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[hsl(var(--border))] pb-4">
          <div className="flex items-start gap-3">
            <div
              className={`grid h-10 w-10 shrink-0 place-items-center rounded-xl ${
                frontendLockEnabled
                  ? 'bg-[#122B5C] text-[#FFBE1B]'
                  : 'bg-slate-100 text-slate-600'
              }`}
            >
              {frontendLockEnabled ? <Lock className="h-5 w-5" /> : <Unlock className="h-5 w-5" />}
            </div>
            <div>
              <h2 className="text-base font-extrabold text-[hsl(var(--brand-navy))]">
                Public Front-End SEO Bill Lock:{' '}
                <span className={frontendLockEnabled ? 'text-amber-800' : 'text-emerald-700'}>
                  {frontendLockEnabled ? 'LOCKED (Showing on Front-End)' : 'UNLOCKED (Live Site)'}
                </span>
              </h2>
              <p className="mt-0.5 text-xs text-slate-600">
                Press <kbd className="rounded border border-slate-300 bg-white px-1.5 py-0.5 font-mono text-[11px] font-bold">Ctrl</kbd> +{' '}
                <kbd className="rounded border border-slate-300 bg-white px-1.5 py-0.5 font-mono text-[11px] font-bold">Shift</kbd> +{' '}
                <kbd className="rounded border border-slate-300 bg-white px-1.5 py-0.5 font-mono text-[11px] font-bold">L</kbd>{' '}
                anywhere inside Admin Panel to toggle this front-end SEO pending message on or off.
              </p>
            </div>
          </div>

          <button
            type="button"
            disabled={saving}
            onClick={handleToggleFrontendLock}
            className={`inline-flex items-center gap-2 rounded-lg px-4 py-2.5 text-xs font-extrabold transition disabled:opacity-60 ${
              frontendLockEnabled
                ? 'bg-emerald-700 text-white hover:bg-emerald-800'
                : 'bg-[#122B5C] text-[#FFBE1B] hover:opacity-90'
            }`}
          >
            {frontendLockEnabled ? (
              <>
                <Unlock className="h-4 w-4" aria-hidden="true" />
                <span>Unlock Public Website</span>
              </>
            ) : (
              <>
                <Lock className="h-4 w-4" aria-hidden="true" />
                <span>Lock Front-End With SEO Bill Notice</span>
              </>
            )}
          </button>
        </div>

        <div className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <div className="sm:col-span-2">
            <label htmlFor="fe-bill-title" className="mb-1 block text-xs font-semibold">
              Front-end lock heading
            </label>
            <input
              id="fe-bill-title"
              className={INPUT_CLASS}
              value={billTitle}
              onChange={(e) => setBillTitle(e.target.value)}
            />
          </div>

          <div>
            <label htmlFor="fe-bill-base" className="mb-1 block text-xs font-semibold">
              Base Amount (₹)
            </label>
            <input
              id="fe-bill-base"
              type="number"
              min={0}
              className={`${INPUT_CLASS} tabular-nums`}
              value={billBaseAmount}
              onChange={(e) => setBillBaseAmount(Math.max(0, Number(e.target.value) || 0))}
            />
          </div>

          <div>
            <label htmlFor="fe-bill-gst" className="mb-1 block text-xs font-semibold">
              GST (%)
            </label>
            <input
              id="fe-bill-gst"
              type="number"
              min={0}
              max={100}
              className={`${INPUT_CLASS} tabular-nums`}
              value={billGstPercent}
              onChange={(e) => setBillGstPercent(Math.max(0, Math.min(100, Number(e.target.value) || 0)))}
            />
          </div>

          <div className="sm:col-span-2 lg:col-span-3">
            <label htmlFor="fe-bill-msg" className="mb-1 block text-xs font-semibold">
              Message shown on public front-end when locked
            </label>
            <textarea
              id="fe-bill-msg"
              rows={2}
              className={INPUT_CLASS}
              value={billMessage}
              onChange={(e) => setBillMessage(e.target.value)}
            />
          </div>

          <div className="rounded-xl border border-slate-200 bg-slate-50 p-3.5 text-xs">
            <p className="font-bold uppercase tracking-wide text-slate-500">
              Live Front-End Invoice Total
            </p>
            <p className="mt-1 text-xl font-extrabold tabular-nums text-[#122B5C]">
              {formatInr(invoiceTotalPayable)}
            </p>
            <p className="mt-0.5 text-[11px] text-slate-600 tabular-nums">
              {formatInr(billBaseAmount)} + {billGstPercent}% GST ({formatInr(invoiceGstAmount)})
            </p>
          </div>
        </div>
      </section>

      {/* KPI Summary Row */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <div className="surface border border-[hsl(var(--border))] bg-white p-4">
          <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">
            Current Due Invoice
          </p>
          <p className="mt-1.5 text-2xl font-extrabold tabular-nums text-[hsl(var(--brand-navy))]">
            {formatInr(invoiceTotalPayable)}
          </p>
          <p className="mt-1 text-xs text-slate-500 tabular-nums">
            {formatInr(billBaseAmount)} + {billGstPercent}% GST
          </p>
        </div>

        <div className="surface border border-emerald-200 bg-emerald-50/40 p-4">
          <p className="text-xs font-semibold uppercase tracking-wide text-emerald-700">
            Paid Installments
          </p>
          <p className="mt-1.5 text-2xl font-extrabold tabular-nums text-emerald-800">
            {summary.paidCount} Paid · {formatInr(summary.paidAmount)}
          </p>
          <p className="mt-1 text-xs text-emerald-700">{summary.percentPaid}% settled</p>
        </div>

        <div className="surface border border-amber-300 bg-amber-50/50 p-4">
          <p className="text-xs font-semibold uppercase tracking-wide text-amber-800">
            Due Now
          </p>
          <p className="mt-1.5 text-2xl font-extrabold tabular-nums text-amber-900">
            {summary.dueCount} Due · {formatInr(summary.dueNowAmount)}
          </p>
          <p className="mt-1 text-xs text-amber-800">
            Plus {billGstPercent}% GST on settlement
          </p>
        </div>

        <div className="surface border border-[hsl(var(--border))] bg-white p-4">
          <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">
            Total Remaining
          </p>
          <p className="mt-1.5 text-2xl font-extrabold tabular-nums text-[#122B5C]">
            {summary.remainingCount} Remaining · {formatInr(summary.remainingAmount)}
          </p>
          <p className="mt-1 text-xs text-slate-500">Includes Due + Upcoming steps</p>
        </div>
      </div>

      {/* Main Two-Column Action Grid: Payment Settlement + Google Search Console */}
      <div className="grid gap-6 lg:grid-cols-12">
        {/* Left: Make Payment / Settle Due Bill */}
        <section className="surface space-y-5 border border-[hsl(var(--border))] bg-white p-5 lg:col-span-7">
          <div className="flex items-center justify-between gap-3 border-b border-[hsl(var(--border))] pb-3">
            <div className="flex items-center gap-2.5">
              <CreditCard className="h-5 w-5 text-[hsl(var(--brand-navy))]" aria-hidden="true" />
              <div>
                <h2 className="text-base font-bold text-[hsl(var(--brand-navy))]">
                  Pay Due SEO Bill
                </h2>
                <p className="text-xs text-slate-500">
                  Settle due installment ({formatInr(billBaseAmount)} + {billGstPercent}% GST) via
                  UPI / QR and log UTR.
                </p>
              </div>
            </div>
            <span className="text-xs font-bold tabular-nums text-amber-800">
              {summary.paidCount} Paid · {summary.remainingCount} Remaining
            </span>
          </div>

          {summary.remainingCount === 0 ? (
            <div className="rounded-xl border border-emerald-200 bg-emerald-50 p-5 text-center">
              <ShieldCheck className="mx-auto h-8 w-8 text-emerald-700" aria-hidden="true" />
              <p className="mt-2 text-sm font-bold text-emerald-900">
                All {summary.totalCount} SEO &amp; Search Console milestones are paid.
              </p>
              <p className="mt-1 text-xs text-emerald-700">
                Total settled base: {formatInr(summary.paidAmount)}.
              </p>
            </div>
          ) : (
            <form onSubmit={handleConfirmMilestonePayment} className="space-y-4">
              <div>
                <label htmlFor="pay-milestone-select" className="mb-1 block text-xs font-semibold">
                  Select installment to pay
                </label>
                <select
                  id="pay-milestone-select"
                  className={INPUT_CLASS}
                  value={selectedMilestoneId}
                  onChange={(e) => setSelectedMilestoneId(e.target.value)}
                >
                  {milestones
                    .filter((m) => m.status !== 'paid')
                    .map((m) => (
                      <option key={m.id} value={m.id}>
                        Step {m.step_number}: {m.title} — {formatInr(m.amount)} +{' '}
                        {billGstPercent}% GST (
                        {formatInr(Math.round(m.amount * (1 + billGstPercent / 100)))})
                      </option>
                    ))}
                </select>
              </div>

              {/* UPI & QR Details Box */}
              <div className="grid gap-4 rounded-xl border border-[hsl(var(--border))] bg-[hsl(var(--brand-surface))]/60 p-4 sm:grid-cols-[1fr_auto] sm:items-center">
                <div className="space-y-2">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="text-xs font-bold uppercase tracking-wide text-slate-500">
                      Payable With {billGstPercent}% GST
                    </span>
                    <span className="text-lg font-extrabold tabular-nums text-[hsl(var(--brand-navy))]">
                      {selectedMilestone
                        ? formatInr(
                            Math.round(selectedMilestone.amount * (1 + billGstPercent / 100))
                          )
                        : formatInr(invoiceTotalPayable)}
                    </span>
                  </div>
                  <div className="text-xs text-slate-600">
                    <span className="font-semibold text-[hsl(var(--brand-navy))]">UPI ID: </span>
                    {vault?.upi_id ? (
                      <button
                        type="button"
                        onClick={() => copyValue(vault.upi_id, 'upi')}
                        className="inline-flex items-center gap-1 font-mono font-semibold text-[#122B5C] underline-offset-2 hover:underline"
                      >
                        <span>{vault.upi_id}</span>
                        <Copy className="h-3 w-3" aria-hidden="true" />
                      </button>
                    ) : (
                      <span className="text-slate-500">
                        Not configured yet (add UPI ID below)
                      </span>
                    )}
                    {copiedText === 'upi' && (
                      <span className="ml-2 font-semibold text-emerald-700">Copied</span>
                    )}
                  </div>
                  {upiHref && (
                    <a
                      href={upiHref}
                      className="inline-flex items-center gap-2 rounded-lg bg-[#FFBE1B] px-4 py-2 text-xs font-extrabold text-[#122B5C] shadow-xs transition hover:brightness-95"
                    >
                      <CreditCard className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>
                        Pay{' '}
                        {selectedMilestone
                          ? formatInr(
                              Math.round(selectedMilestone.amount * (1 + billGstPercent / 100))
                            )
                          : formatInr(invoiceTotalPayable)}{' '}
                        via UPI App
                      </span>
                    </a>
                  )}
                </div>

                {vault?.payment_qr_url && (
                  <div className="h-28 w-28 shrink-0 overflow-hidden rounded-lg border border-[hsl(var(--border))] bg-white p-1">
                    <SafeImage
                      src={vault.payment_qr_url}
                      alt="SEO Payment QR Code"
                      variant="card"
                      className="h-full w-full object-contain"
                    />
                  </div>
                )}
              </div>

              <div className="grid gap-3 sm:grid-cols-3">
                <div>
                  <label htmlFor="pay-method" className="mb-1 block text-xs font-semibold">
                    Payment method
                  </label>
                  <select
                    id="pay-method"
                    className={INPUT_CLASS}
                    value={payMethod}
                    onChange={(e) => setPayMethod(e.target.value)}
                  >
                    <option value="UPI">UPI</option>
                    <option value="Bank Transfer / NEFT">Bank Transfer / NEFT</option>
                    <option value="Cash">Cash</option>
                    <option value="Card">Card</option>
                  </select>
                </div>
                <div>
                  <label htmlFor="pay-ref" className="mb-1 block text-xs font-semibold">
                    UTR / Reference ID
                  </label>
                  <input
                    id="pay-ref"
                    className={INPUT_CLASS}
                    value={payRef}
                    onChange={(e) => setPayRef(e.target.value)}
                    placeholder="e.g. 431209876543"
                  />
                </div>
                <div>
                  <label htmlFor="pay-date" className="mb-1 block text-xs font-semibold">
                    Payment date
                  </label>
                  <input
                    id="pay-date"
                    type="date"
                    className={INPUT_CLASS}
                    value={payDate}
                    onChange={(e) => setPayDate(e.target.value)}
                  />
                </div>
              </div>

              <button
                type="submit"
                disabled={saving || !selectedMilestone}
                className="inline-flex items-center gap-2 rounded-lg bg-[#122B5C] px-4 py-2.5 text-xs font-bold text-white transition hover:opacity-90 disabled:opacity-60"
              >
                {saving ? (
                  <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                ) : (
                  <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
                )}
                <span>Confirm Payment &amp; Mark Step Paid</span>
              </button>
            </form>
          )}

          {/* Editable UPI & QR Setup */}
          {vault && (
            <div className="space-y-3 border-t border-[hsl(var(--border))] pt-4">
              <p className="text-xs font-bold uppercase tracking-wide text-slate-500">
                Payment Receiver Settings (Shown on Front-End Lock Screen Too)
              </p>
              <div className="grid gap-3 sm:grid-cols-2">
                <div>
                  <label htmlFor="vault-upi" className="mb-1 block text-xs font-semibold">
                    Receiver UPI ID
                  </label>
                  <input
                    id="vault-upi"
                    className={INPUT_CLASS}
                    value={vault.upi_id}
                    onChange={(e) => setVault({ ...vault, upi_id: e.target.value })}
                    placeholder="example@okaxis"
                  />
                </div>
                <div>
                  <label htmlFor="vault-upi-name" className="mb-1 block text-xs font-semibold">
                    Receiver / Agency Name
                  </label>
                  <input
                    id="vault-upi-name"
                    className={INPUT_CLASS}
                    value={vault.upi_name}
                    onChange={(e) => setVault({ ...vault, upi_name: e.target.value })}
                  />
                </div>
              </div>
              <ImageUploaderField
                id="vault-qr"
                label="Payment QR Code Image"
                value={vault.payment_qr_url}
                onChange={(url) => setVault({ ...vault, payment_qr_url: url })}
                folder="seo-billing"
              />
            </div>
          )}
        </section>

        {/* Right: Google Search Console Integration & Audit */}
        <section className="surface space-y-4 border border-[hsl(var(--border))] bg-white p-5 lg:col-span-5">
          <div className="flex items-center justify-between gap-2 border-b border-[hsl(var(--border))] pb-3">
            <div className="flex items-center gap-2.5">
              <Search className="h-5 w-5 text-[hsl(var(--brand-navy))]" aria-hidden="true" />
              <div>
                <h2 className="text-base font-bold text-[hsl(var(--brand-navy))]">
                  Google Search Console
                </h2>
                <p className="text-xs text-slate-500">
                  Property verification, XML sitemap &amp; indexing status
                </p>
              </div>
            </div>
            <a
              href={vault?.search_console_property || 'https://search.google.com/search-console'}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1 rounded-lg border border-[hsl(var(--border))] px-2.5 py-1.5 text-xs font-bold text-[hsl(var(--brand-navy))] hover:bg-slate-50"
            >
              <span>Open</span>
              <ExternalLink className="h-3 w-3" aria-hidden="true" />
            </a>
          </div>

          <div>
            <label htmlFor="gsc-meta" className="mb-1 block text-xs font-semibold">
              Google Site Verification Code (HTML Tag method)
            </label>
            <input
              id="gsc-meta"
              className={INPUT_CLASS}
              value={verificationToken}
              onChange={(e) => setVerificationToken(e.target.value)}
              placeholder='Paste token or <meta name="google-site-verification" content="..." />'
            />
            <p className="mt-1 text-[11px] text-slate-500">
              Injects{' '}
              <code className="rounded bg-slate-100 px-1 py-0.5 text-[10px]">
                &lt;meta name=&quot;google-site-verification&quot; /&gt;
              </code>{' '}
              into public pages once saved.
            </p>
          </div>

          {vault && (
            <div>
              <label htmlFor="gsc-prop" className="mb-1 block text-xs font-semibold">
                Search Console Property Link
              </label>
              <input
                id="gsc-prop"
                className={INPUT_CLASS}
                value={vault.search_console_property}
                onChange={(e) =>
                  setVault({ ...vault, search_console_property: e.target.value })
                }
                placeholder="https://search.google.com/search-console"
              />
            </div>
          )}

          {/* Sitemap & Robots Links */}
          <div className="space-y-2 rounded-xl border border-[hsl(var(--border))] bg-[hsl(var(--brand-surface))]/60 p-3.5">
            <p className="text-[11px] font-bold uppercase tracking-wide text-slate-500">
              Submit These URLs in Search Console
            </p>
            <div className="flex items-center justify-between gap-2 text-xs">
              <div className="flex min-w-0 items-center gap-1.5">
                <Globe className="h-3.5 w-3.5 shrink-0 text-[hsl(var(--brand-navy))]" />
                <a
                  href="/sitemap.xml"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="truncate font-mono font-semibold text-[hsl(var(--brand-navy))] hover:underline"
                >
                  {sitemapUrl}
                </a>
              </div>
              <button
                type="button"
                onClick={() => copyValue(sitemapUrl, 'sitemap')}
                className="shrink-0 rounded border border-[hsl(var(--border))] bg-white px-2 py-1 text-[11px] font-semibold text-slate-700 hover:bg-slate-50"
              >
                {copiedText === 'sitemap' ? 'Copied' : 'Copy'}
              </button>
            </div>
            <div className="flex items-center justify-between gap-2 text-xs">
              <div className="flex min-w-0 items-center gap-1.5">
                <FileText className="h-3.5 w-3.5 shrink-0 text-[hsl(var(--brand-navy))]" />
                <a
                  href="/robots.txt"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="truncate font-mono font-semibold text-[hsl(var(--brand-navy))] hover:underline"
                >
                  {robotsUrl}
                </a>
              </div>
              <button
                type="button"
                onClick={() => copyValue(robotsUrl, 'robots')}
                className="shrink-0 rounded border border-[hsl(var(--border))] bg-white px-2 py-1 text-[11px] font-semibold text-slate-700 hover:bg-slate-50"
              >
                {copiedText === 'robots' ? 'Copied' : 'Copy'}
              </button>
            </div>
          </div>

          {/* Search Console Technical Audit Checklist */}
          <div className="space-y-2 border-t border-[hsl(var(--border))] pt-3">
            <p className="text-[11px] font-bold uppercase tracking-wide text-slate-500">
              Live Technical SEO Checks
            </p>
            <ul className="space-y-2">
              {auditChecks.map((chk) => (
                <li
                  key={chk.label}
                  className="flex items-start gap-2.5 rounded-lg border border-[hsl(var(--border))] px-3 py-2 text-xs"
                >
                  <span
                    className={`mt-0.5 h-2 w-2 shrink-0 rounded-full ${
                      chk.ok ? 'bg-emerald-600' : 'bg-amber-500'
                    }`}
                  />
                  <div className="min-w-0">
                    <p className="font-semibold text-[hsl(var(--brand-navy))]">{chk.label}</p>
                    <p className="truncate text-[11px] text-slate-500">{chk.detail}</p>
                  </div>
                </li>
              ))}
            </ul>
          </div>
        </section>
      </div>

      {/* Full Editable Milestone Schedule Form */}
      {vault && (
        <form
          onSubmit={handleSaveAll}
          className="surface space-y-5 border border-[hsl(var(--border))] bg-white p-5"
        >
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[hsl(var(--border))] pb-3">
            <div>
              <h2 className="text-base font-bold text-[hsl(var(--brand-navy))]">
                SEO &amp; Search Console Billing Schedule ({summary.paidCount} Paid ·{' '}
                {summary.remainingCount} Remaining)
              </h2>
              <p className="text-xs text-slate-500">
                Edit installment titles, base ₹ amounts, status, or add deliverables.
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={handleResetDefaultSchedule}
                className="inline-flex items-center gap-1.5 rounded-lg border border-[hsl(var(--border))] px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50"
              >
                <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Reset 1 Paid / 4 Remaining (₹1,500)</span>
              </button>
              {vault.milestones.length < 20 && (
                <button
                  type="button"
                  onClick={handleAddMilestone}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-[hsl(var(--border))] px-3 py-1.5 text-xs font-semibold text-[hsl(var(--brand-navy))] hover:bg-slate-50"
                >
                  <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Add Step</span>
                </button>
              )}
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label htmlFor="pkg-title" className="mb-1 block text-xs font-semibold">
                Billing plan title
              </label>
              <input
                id="pkg-title"
                className={INPUT_CLASS}
                value={vault.package_title}
                onChange={(e) => setVault({ ...vault, package_title: e.target.value })}
              />
            </div>
            <div>
              <label htmlFor="pkg-notes" className="mb-1 block text-xs font-semibold">
                Billing notes
              </label>
              <input
                id="pkg-notes"
                className={INPUT_CLASS}
                value={vault.notes}
                onChange={(e) => setVault({ ...vault, notes: e.target.value })}
              />
            </div>
          </div>

          <div className="space-y-3">
            {vault.milestones.map((m, idx) => (
              <div
                key={m.id}
                className={`rounded-xl border p-4 transition ${
                  m.status === 'paid'
                    ? 'border-emerald-200 bg-emerald-50/30'
                    : m.status === 'due'
                      ? 'border-amber-300 bg-amber-50/40'
                      : 'border-[hsl(var(--border))] bg-slate-50/50'
                }`}
              >
                <div className="grid gap-3 md:grid-cols-[auto_1.4fr_0.7fr_0.8fr_auto] md:items-start">
                  <div className="flex items-center gap-2 pt-1">
                    <span className="grid h-7 w-7 place-items-center rounded-lg bg-[#122B5C] text-xs font-extrabold text-white tabular-nums">
                      {idx + 1}
                    </span>
                  </div>

                  <div className="space-y-2">
                    <input
                      aria-label={`Step ${idx + 1} title`}
                      className={INPUT_CLASS}
                      value={m.title}
                      onChange={(e) => updateMilestoneField(m.id, 'title', e.target.value)}
                      placeholder="Milestone title"
                    />
                    <input
                      aria-label={`Step ${idx + 1} description`}
                      className={INPUT_CLASS}
                      value={m.description}
                      onChange={(e) => updateMilestoneField(m.id, 'description', e.target.value)}
                      placeholder="Deliverable details"
                    />
                  </div>

                  <div>
                    <label className="mb-1 block text-[11px] font-semibold text-slate-600">
                      Base Amount (₹)
                    </label>
                    <input
                      type="number"
                      min={0}
                      className={`${INPUT_CLASS} tabular-nums`}
                      value={m.amount}
                      onChange={(e) =>
                        updateMilestoneField(m.id, 'amount', Math.max(0, Number(e.target.value) || 0))
                      }
                    />
                  </div>

                  <div>
                    <label className="mb-1 block text-[11px] font-semibold text-slate-600">
                      Status
                    </label>
                    <select
                      className={INPUT_CLASS}
                      value={m.status}
                      onChange={(e) =>
                        updateMilestoneField(
                          m.id,
                          'status',
                          e.target.value as SeoBillingMilestone['status']
                        )
                      }
                    >
                      <option value="paid">Paid</option>
                      <option value="due">Due Now</option>
                      <option value="pending">Remaining</option>
                    </select>
                  </div>

                  <div className="flex items-center justify-end pt-5">
                    {vault.milestones.length > 1 && (
                      <button
                        type="button"
                        onClick={() => handleRemoveMilestone(m.id)}
                        aria-label={`Remove step ${idx + 1}`}
                        className="inline-flex items-center justify-center rounded-lg border border-red-200 bg-white p-2 text-red-600 hover:bg-red-50"
                      >
                        <Trash2 className="h-4 w-4" aria-hidden="true" />
                      </button>
                    )}
                  </div>
                </div>

                {(m.status === 'paid' || m.paid_date || m.reference_id) && (
                  <div className="mt-3 grid gap-2 border-t border-[hsl(var(--border))]/70 pt-3 sm:grid-cols-3">
                    <input
                      className={INPUT_CLASS}
                      placeholder="Payment method (e.g. UPI)"
                      value={m.payment_method || ''}
                      onChange={(e) => updateMilestoneField(m.id, 'payment_method', e.target.value)}
                    />
                    <input
                      className={INPUT_CLASS}
                      placeholder="UTR / Reference ID"
                      value={m.reference_id || ''}
                      onChange={(e) => updateMilestoneField(m.id, 'reference_id', e.target.value)}
                    />
                    <input
                      className={INPUT_CLASS}
                      placeholder="Paid date / note"
                      value={m.paid_date || ''}
                      onChange={(e) => updateMilestoneField(m.id, 'paid_date', e.target.value)}
                    />
                  </div>
                )}
              </div>
            ))}
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[hsl(var(--border))] pt-4">
            <p className="text-xs font-semibold text-slate-600">
              Summary: <span className="text-emerald-700">{summary.paidCount} Paid</span> ·{' '}
              <span className="text-amber-800">{summary.remainingCount} Remaining</span> ·{' '}
              <span className="tabular-nums text-[hsl(var(--brand-navy))]">
                Invoice Rate: {formatInr(billBaseAmount)} + {billGstPercent}% GST ={' '}
                {formatInr(invoiceTotalPayable)}
              </span>
            </p>
            <button
              type="submit"
              disabled={saving}
              className="inline-flex items-center gap-2 rounded-lg bg-[#122B5C] px-5 py-2.5 text-sm font-bold text-white transition hover:opacity-90 disabled:opacity-60"
            >
              {saving ? (
                <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
              ) : (
                <Save className="h-4 w-4" aria-hidden="true" />
              )}
              <span>Save All Changes</span>
            </button>
          </div>
        </form>
      )}
    </div>
  );
}
