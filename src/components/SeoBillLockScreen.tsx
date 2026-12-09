import { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  CheckCircle2,
  Copy,
  CreditCard,
  Lock,
  Phone,
  ReceiptIndianRupee,
  Search,
} from 'lucide-react';
import { SafeImage } from './SafeImage';
import type { SiteSettings } from '../types';

function formatInr(amount: number): string {
  const clean = Number.isFinite(amount) ? Math.max(0, Math.round(amount)) : 0;
  return `₹${clean.toLocaleString('en-IN')}`;
}

export function SeoBillLockScreen({ site }: { site: SiteSettings }) {
  const [copied, setCopied] = useState(false);

  const baseAmount =
    typeof site.seo_bill_base_amount === 'number' && site.seo_bill_base_amount >= 0
      ? site.seo_bill_base_amount
      : 1500;
  const gstPercent =
    typeof site.seo_bill_gst_percent === 'number' && site.seo_bill_gst_percent >= 0
      ? site.seo_bill_gst_percent
      : 18;
  const gstAmount = Math.round((baseAmount * gstPercent) / 100);
  const totalPayable = baseAmount + gstAmount;

  const paidCount =
    typeof site.seo_bill_paid_count === 'number' ? site.seo_bill_paid_count : 1;
  const remainingCount =
    typeof site.seo_bill_remaining_count === 'number' ? site.seo_bill_remaining_count : 4;

  const upiId = (site.seo_bill_upi_id || site.upi_id || '').trim();
  const qrUrl = (site.seo_bill_qr_url || site.payment_qr_url || '').trim();

  const upiHref = upiId
    ? `upi://pay?pa=${encodeURIComponent(upiId)}&pn=${encodeURIComponent(
        site.institute_name || "Giri Sir's Gurukul Classes"
      )}&am=${encodeURIComponent(String(totalPayable))}&tn=${encodeURIComponent(
        `SEO & Search Console Bill (${formatInr(baseAmount)} + ${gstPercent}% GST)`
      )}&cu=INR`
    : '';

  const copyUpi = async () => {
    if (!upiId) return;
    try {
      await navigator.clipboard.writeText(upiId);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // Ignore clipboard failure
    }
  };

  return (
    <div className="flex min-h-[100dvh] flex-col items-center justify-center bg-[#F4F6FA] px-4 py-8 text-[hsl(var(--foreground))]">
      <div className="w-full max-w-xl overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-xl">
        {/* Top Navy Header */}
        <div className="bg-[#122B5C] px-6 py-6 text-white sm:px-8 sm:py-7">
          <div className="flex items-start gap-3.5">
            <div className="grid h-12 w-12 shrink-0 place-items-center rounded-xl bg-[#FFBE1B] text-[#122B5C] shadow-xs">
              <Lock className="h-6 w-6" aria-hidden="true" />
            </div>
            <div className="min-w-0">
              <p className="text-[11px] font-bold uppercase tracking-[0.18em] text-[#FFBE1B]">
                {site.institute_name || "Giri Sir's Gurukul Classes"}
              </p>
              <h1 className="mt-1 text-xl font-extrabold tracking-tight sm:text-2xl">
                {site.seo_bill_title || 'SEO & Google Search Console Bill Pending'}
              </h1>
            </div>
          </div>
          <p className="mt-4 text-sm leading-relaxed text-white/85">
            {site.seo_bill_message ||
              'Website front-end display is currently paused due to pending SEO & Google Search Console service billing. Please settle the due amount below to restore live access.'}
          </p>
        </div>

        {/* Invoice Breakdown */}
        <div className="space-y-5 p-6 sm:p-8">
          <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-4 sm:p-5">
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-200 pb-3">
              <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[#122B5C]">
                <ReceiptIndianRupee className="h-4 w-4" aria-hidden="true" />
                <span>Pending SEO Invoice Summary</span>
              </div>
              <span className="text-xs font-bold tabular-nums text-amber-800">
                {paidCount} Paid · {remainingCount} Remaining
              </span>
            </div>

            <div className="mt-3 space-y-2.5 text-sm">
              <div className="flex items-center justify-between gap-4 text-slate-600">
                <span className="flex items-center gap-2">
                  <Search className="h-3.5 w-3.5 text-[#122B5C]" aria-hidden="true" />
                  <span>SEO &amp; Search Console Service Charge</span>
                </span>
                <span className="font-semibold tabular-nums text-slate-900">
                  {formatInr(baseAmount)}.00
                </span>
              </div>

              <div className="flex items-center justify-between gap-4 text-slate-600">
                <span>GST ({gstPercent}%)</span>
                <span className="font-semibold tabular-nums text-slate-900">
                  {formatInr(gstAmount)}.00
                </span>
              </div>

              <div className="flex items-center justify-between gap-4 border-t border-slate-200 pt-3">
                <span className="text-sm font-extrabold text-[#122B5C]">
                  Total Payable Due
                </span>
                <div className="text-right">
                  <span className="text-2xl font-extrabold tabular-nums text-[#122B5C]">
                    {formatInr(totalPayable)}
                  </span>
                  <p className="text-[11px] font-medium text-slate-500 tabular-nums">
                    ({formatInr(baseAmount)} + {gstPercent}% GST)
                  </p>
                </div>
              </div>
            </div>
          </div>

          {/* Payment Options (UPI / QR) */}
          {(upiId || qrUrl) && (
            <div className="rounded-xl border border-amber-200 bg-amber-50/40 p-4 sm:p-5">
              <div className="grid gap-4 sm:grid-cols-[1fr_auto] sm:items-center">
                <div className="space-y-2.5">
                  <p className="text-xs font-bold uppercase tracking-wide text-amber-900">
                    Pay Due Bill Online
                  </p>
                  {upiId && (
                    <div className="flex flex-wrap items-center gap-2 text-xs">
                      <span className="font-semibold text-slate-600">UPI ID:</span>
                      <button
                        type="button"
                        onClick={copyUpi}
                        className="inline-flex items-center gap-1.5 rounded-md border border-slate-200 bg-white px-2.5 py-1 font-mono font-bold text-[#122B5C] hover:bg-slate-50"
                      >
                        <span>{upiId}</span>
                        {copied ? (
                          <CheckCircle2 className="h-3.5 w-3.5 text-emerald-600" />
                        ) : (
                          <Copy className="h-3.5 w-3.5 text-slate-400" />
                        )}
                      </button>
                      {copied && (
                        <span className="text-[11px] font-semibold text-emerald-700">
                          Copied
                        </span>
                      )}
                    </div>
                  )}
                  {upiHref && (
                    <a
                      href={upiHref}
                      className="inline-flex items-center gap-2 rounded-lg bg-[#FFBE1B] px-4 py-2.5 text-xs font-extrabold text-[#122B5C] shadow-xs transition hover:brightness-95"
                    >
                      <CreditCard className="h-4 w-4" aria-hidden="true" />
                      <span>Pay {formatInr(totalPayable)} via UPI App</span>
                    </a>
                  )}
                </div>

                {qrUrl && (
                  <div className="h-28 w-28 shrink-0 overflow-hidden rounded-lg border border-slate-200 bg-white p-1.5">
                    <SafeImage
                      src={qrUrl}
                      alt="Scan & Pay QR Code"
                      variant="card"
                      className="h-full w-full object-contain"
                    />
                  </div>
                )}
              </div>
            </div>
          )}

          {/* Contact & Discreet Admin Sign-In */}
          <div className="flex flex-wrap items-center justify-between gap-3 border-t border-slate-200 pt-4 text-xs text-slate-500">
            {site.phone ? (
              <a
                href={`tel:${site.phone.replace(/\s+/g, '')}`}
                className="inline-flex items-center gap-1.5 font-semibold text-[#122B5C] hover:underline"
              >
                <Phone className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Support: {site.phone}</span>
              </a>
            ) : (
              <span>Contact website administrator for invoice settlement</span>
            )}
            <Link
              to="/login"
              className="font-medium text-slate-400 transition hover:text-[#122B5C]"
            >
              Admin Sign In
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
