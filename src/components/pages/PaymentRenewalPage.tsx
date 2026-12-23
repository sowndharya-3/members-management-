import React, { useMemo, useState } from 'react';
import {
  AlertTriangle,
  Check,
  CheckCircle2,
  Clock,
  Copy,
  CreditCard,
  Search,
  XCircle,
} from 'lucide-react';
import {
  Language,
  Member,
  PaymentMethod,
  PaymentRecord,
  ReceiptModalData,
  RoleType,
  UnionSettings,
} from '../../types/union';
import { getT } from '../../i18n/translations';
import {
  formatDisplayDate,
  formatINR,
} from '../../utils/calculations';
import { QrCodeSvg } from '../common/QrCodeSvg';
import { AnnualSubscriptionPanel, SubscriptionEntry, paymentToReceipt } from './AnnualSubscriptionPanel';
import { StatusBadge } from '../common/StatusBadge';

interface PaymentRenewalPageProps {
  lang: Language;
  initialTab: 'new-payment' | 'renewal' | 'pending';
  members: Member[];
  payments: PaymentRecord[];
  settings: UnionSettings;
  roleType: RoleType;
  onRecordSubscription: (entry: SubscriptionEntry) => ReceiptModalData;
  onRecordMembershipPayment: (params: {
    memberId: string;
    amount: number;
    date: string;
    method: PaymentMethod;
    referenceNumber: string;
    kind: 'registration' | 'renewal';
  }) => ReceiptModalData;
  onOpenReceipt: (receipt: ReceiptModalData) => void;
  onNotifyToast: (msg: string) => void;
}

export const PaymentRenewalPage: React.FC<PaymentRenewalPageProps> = ({
  lang,
  initialTab,
  members,
  payments,
  settings,
  roleType,
  onRecordSubscription,
  onRecordMembershipPayment,
  onOpenReceipt,
  onNotifyToast,
}) => {
  const t = getT(lang);
  const [activeTab, setActiveTab] = useState<'new-payment' | 'renewal' | 'pending'>(
    initialTab
  );
  const activeMembers = useMemo(
    () => members.filter((m) => m.status !== 'Removed'),
    [members]
  );

  // Sync if user navigates via sidebar between Payment & Receipt / Renewal / Pending Renewals
  React.useEffect(() => {
    setActiveTab(initialTab);
  }, [initialTab]);

  // New Payment Form state
  const [selectedNewPayMemberId, setSelectedNewPayMemberId] = useState(
    activeMembers[0]?.id || ''
  );
  const [newPayDate, setNewPayDate] = useState('2026-12-16');
  const [newPayMethod, setNewPayMethod] = useState<PaymentMethod>('UPI');
  const [newPayRef, setNewPayRef] = useState('UPI6359988110');
  const [upiCopied, setUpiCopied] = useState(false);

  // Member pre-selected when jumping from the pending list to the subscription form
  const [selectedRenewalMemberId, setSelectedRenewalMemberId] = useState<string | undefined>();

  // Pending Tracking state
  const [trackingFilter, setTrackingFilter] = useState<
    'ALL' | 'Paid' | 'Pending' | 'Expired' | 'Upcoming'
  >('Pending');
  const [pendingQuery, setPendingQuery] = useState('');
  const [dueDateFilter, setDueDateFilter] = useState('');

  const selectedNewMember = activeMembers.find((m) => m.id === selectedNewPayMemberId);

  const renewalCounts = useMemo(() => {
    return {
      Paid: activeMembers.filter((m) => m.paymentStatus === 'Paid').length,
      Pending: activeMembers.filter((m) => m.paymentStatus === 'Pending').length,
      Expired: activeMembers.filter((m) => m.paymentStatus === 'Expired').length,
      Upcoming: activeMembers.filter((m) => m.paymentStatus === 'Upcoming').length,
    };
  }, [activeMembers]);

  const trackingRows = useMemo(() => {
    const q = pendingQuery.trim().toLowerCase();
    return activeMembers.filter((m) => {
      if (trackingFilter !== 'ALL' && m.paymentStatus !== trackingFilter) return false;
      if (dueDateFilter && m.renewalDueDate > dueDateFilter) return false;
      if (
        q &&
        !`${m.id} ${m.fullName} ${m.fullNameTa} ${m.mobileNumber}`
          .toLowerCase()
          .includes(q)
      ) {
        return false;
      }
      return true;
    });
  }, [activeMembers, trackingFilter, pendingQuery, dueDateFilter]);

  const handleCopyUpi = () => {
    navigator.clipboard?.writeText(settings.upiId).catch(() => {});
    setUpiCopied(true);
    onNotifyToast(`${t.payments.copied}: ${settings.upiId}`);
    window.setTimeout(() => setUpiCopied(false), 2000);
  };

  const handleSubmitNewPayment = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedNewMember) return;
    const receipt = onRecordMembershipPayment({
      memberId: selectedNewMember.id,
      amount: settings.registrationFee,
      date: newPayDate,
      method: newPayMethod,
      referenceNumber: newPayRef.trim() || `TXN-${selectedNewMember.id}`,
      kind: 'registration',
    });
    onOpenReceipt(receipt);
  };

  return (
    <div className="space-y-5">
      {/* Header & Tabs */}
      <div className="rounded-xl border border-[#E2E8F0] bg-white p-5">
        <div className="flex flex-col justify-between gap-4 lg:flex-row lg:items-center">
          <div>
            <h2 className="text-xl font-extrabold text-[#07377F]">{t.payments.title}</h2>
            <p className="mt-0.5 text-xs text-[#64748B] sm:text-sm">{t.payments.subtitle}</p>
          </div>

          <div className="flex flex-wrap gap-1.5 rounded-lg bg-[#F4F7FB] p-1">
            <button
              type="button"
              onClick={() => setActiveTab('new-payment')}
              className={`rounded-md px-3 py-2 text-xs font-bold transition-colors ${
                activeTab === 'new-payment'
                  ? 'bg-[#0870E8] text-white shadow-sm'
                  : 'text-[#64748B] hover:text-[#172554]'
              }`}
            >
              {t.payments.newPaymentTab}
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('renewal')}
              className={`rounded-md px-3 py-2 text-xs font-bold transition-colors ${
                activeTab === 'renewal'
                  ? 'bg-[#0870E8] text-white shadow-sm'
                  : 'text-[#64748B] hover:text-[#172554]'
              }`}
            >
              {t.payments.annualRenewalTab}
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('pending')}
              className={`inline-flex items-center gap-1.5 rounded-md px-3 py-2 text-xs font-bold transition-colors ${
                activeTab === 'pending'
                  ? 'bg-[#0870E8] text-white shadow-sm'
                  : 'text-[#64748B] hover:text-[#172554]'
              }`}
            >
              <span>{t.payments.pendingTrackingTab}</span>
              <span className="rounded bg-[#E32636] px-1.5 py-0.5 font-mono text-[10px] text-white">
                {renewalCounts.Pending + renewalCounts.Expired}
              </span>
            </button>
          </div>
        </div>
      </div>

      {/* TAB 1: New Membership Payment + UPI Screen */}
      {activeTab === 'new-payment' && (
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
          <form
            onSubmit={handleSubmitNewPayment}
            className="space-y-4 rounded-xl border border-[#E2E8F0] bg-white p-5 lg:col-span-7"
          >
            <h3 className="flex items-center gap-2 border-b border-[#E2E8F0] pb-2.5 text-sm font-bold text-[#07377F]">
              <CreditCard className="h-4 w-4 text-[#0870E8]" />
              <span>{t.payments.newPaymentTab}</span>
            </h3>

            <div>
              <label className="mb-1 block text-xs font-bold text-[#172554]">
                {t.payments.selectMember}
              </label>
              <select
                value={selectedNewPayMemberId}
                onChange={(e) => setSelectedNewPayMemberId(e.target.value)}
                className="w-full rounded-lg border border-[#E2E8F0] bg-white px-3 py-2.5 text-sm font-medium"
              >
                {activeMembers.map((m) => (
                  <option key={m.id} value={m.id}>
                    {m.id} — {lang === 'ta' ? m.fullNameTa : m.fullName} ({m.mobileNumber})
                  </option>
                ))}
              </select>
            </div>

            {selectedNewMember && (
              <div className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-[#E2E8F0] bg-[#F4F7FB] p-3 text-xs">
                <div>
                  <p className="font-bold text-[#172554]">
                    {lang === 'ta' ? selectedNewMember.fullNameTa : selectedNewMember.fullName}
                  </p>
                  <p className="text-[#64748B]">
                    {selectedNewMember.id} ·{' '}
                    {lang === 'ta'
                      ? selectedNewMember.occupationTa
                      : selectedNewMember.occupation}{' '}
                    · {selectedNewMember.district}
                  </p>
                </div>
                <StatusBadge status={selectedNewMember.paymentStatus} lang={lang} />
              </div>
            )}

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div className="rounded-lg border border-[#A7F3D0] bg-[#ECFDF5] p-3">
                <p className="text-xs font-semibold text-[#078D51]">{t.members.regFee}</p>
                <p className="mt-1 font-mono text-xl font-extrabold text-[#078D51] tabular-nums">
                  {formatINR(settings.registrationFee)}
                </p>
              </div>

              <div>
                <label className="mb-1 block text-xs font-bold text-[#172554]">
                  {t.members.paymentDate}
                </label>
                <input
                  type="date"
                  value={newPayDate}
                  onChange={(e) => setNewPayDate(e.target.value)}
                  className="w-full rounded-lg border border-[#E2E8F0] px-3 py-2.5 font-mono text-xs"
                />
              </div>

              <div>
                <label className="mb-1 block text-xs font-bold text-[#172554]">
                  {t.members.paymentMethod}
                </label>
                <select
                  value={newPayMethod}
                  onChange={(e) => setNewPayMethod(e.target.value as PaymentMethod)}
                  className="w-full rounded-lg border border-[#E2E8F0] bg-white px-3 py-2.5 text-sm font-semibold"
                >
                  <option value="UPI">{t.common.upi}</option>
                  <option value="Cash">{t.common.cash}</option>
                  <option value="Bank Transfer">{t.common.bankTransfer}</option>
                </select>
              </div>

              <div>
                <label className="mb-1 block text-xs font-bold text-[#172554]">
                  {t.members.refNumber}
                </label>
                <input
                  type="text"
                  value={newPayRef}
                  onChange={(e) => setNewPayRef(e.target.value)}
                  className="w-full rounded-lg border border-[#E2E8F0] px-3 py-2.5 font-mono text-xs"
                />
              </div>
            </div>

            <button
              type="submit"
              className="w-full rounded-lg bg-[#078D51] px-4 py-3 text-sm font-bold text-white hover:bg-[#067242]"
            >
              {t.payments.recordPayment} &amp; {t.receipt.officialReceipt}
            </button>
          </form>

          {/* UPI QR Payment Screen + Recent Receipts */}
          <div className="space-y-5 lg:col-span-5">
            <div className="rounded-xl border border-[#BFDBFE] bg-white p-5">
              <h3 className="text-sm font-bold text-[#07377F]">{t.payments.upiScreenTitle}</h3>
              <div className="mt-4 flex flex-col items-center rounded-xl bg-[#F4F7FB] p-4 text-center">
                <QrCodeSvg
                  value={`upi://pay?pa=${settings.upiId}&pn=${encodeURIComponent(
                    settings.unionNameEn
                  )}&am=${settings.registrationFee}`}
                  size={136}
                />
                <p className="mt-3 text-xs font-semibold text-[#64748B]">
                  {t.payments.unionUpiId}
                </p>
                <div className="mt-1 flex items-center gap-2">
                  <span className="rounded-md border border-[#E2E8F0] bg-white px-3 py-1 font-mono text-xs font-bold text-[#172554]">
                    {settings.upiId}
                  </span>
                  <button
                    type="button"
                    onClick={handleCopyUpi}
                    className="inline-flex items-center gap-1 rounded-md bg-[#0870E8] px-2.5 py-1.5 text-xs font-bold text-white hover:bg-[#065cc2]"
                  >
                    {upiCopied ? (
                      <Check className="h-3.5 w-3.5" />
                    ) : (
                      <Copy className="h-3.5 w-3.5" />
                    )}
                    <span>{upiCopied ? t.payments.copied : t.payments.copyUpiId}</span>
                  </button>
                </div>
                <p className="mt-2 text-[11px] text-[#64748B]">
                  {settings.bankName} · A/C: {settings.bankAccountNumber} · IFSC: {settings.bankIfsc}
                </p>
              </div>
            </div>

            <div className="rounded-xl border border-[#E2E8F0] bg-white p-5">
              <h3 className="mb-3 text-xs font-bold uppercase tracking-wider text-[#64748B]">
                {lang === 'ta' ? 'சமீபத்திய ரசீதுகள்' : 'Recent Receipts'}
              </h3>
              <div className="divide-y divide-[#E2E8F0] text-xs">
                {payments.slice(0, 4).map((p) => (
                  <div key={p.id} className="flex items-center justify-between py-2">
                    <div>
                      <p className="font-mono font-bold text-[#0870E8]">{p.receiptNumber}</p>
                      <p className="text-[#64748B]">{p.payerName}</p>
                    </div>
                    <button
                      type="button"
                      onClick={() => onOpenReceipt(paymentToReceipt(p))}
                      className="rounded-md bg-[#EFF6FF] px-2.5 py-1 font-bold text-[#0870E8]"
                    >
                      {t.common.view}
                    </button>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* TAB 2: Annual Subscription (client's சந்தா ரசீது) */}
      {activeTab === 'renewal' && (
        <AnnualSubscriptionPanel
          lang={lang}
          members={activeMembers}
          payments={payments}
          settings={settings}
          roleType={roleType}
          initialMemberId={selectedRenewalMemberId}
          onRecordSubscription={onRecordSubscription}
          onOpenReceipt={onOpenReceipt}
        />
      )}

      {/* TAB 3: Pending & Renewal Tracking */}
      {activeTab === 'pending' && (
        <div className="space-y-5">
          {/* 4 Renewal Tracking Summary Cards */}
          <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2 lg:grid-cols-4">
            <button
              type="button"
              onClick={() => setTrackingFilter('Paid')}
              className={`flex items-center justify-between rounded-xl border p-4 text-left ${
                trackingFilter === 'Paid'
                  ? 'border-[#078D51] bg-[#ECFDF5]'
                  : 'border-[#E2E8F0] bg-white'
              }`}
            >
              <div>
                <p className="text-xs font-semibold text-[#078D51]">{t.payments.renewedMembers}</p>
                <p className="mt-1 font-mono text-2xl font-extrabold text-[#172554]">
                  {renewalCounts.Paid}
                </p>
              </div>
              <CheckCircle2 className="h-8 w-8 text-[#078D51]" />
            </button>

            <button
              type="button"
              onClick={() => setTrackingFilter('Pending')}
              className={`flex items-center justify-between rounded-xl border p-4 text-left ${
                trackingFilter === 'Pending'
                  ? 'border-[#EA580C] bg-[#FFF7ED]'
                  : 'border-[#E2E8F0] bg-white'
              }`}
            >
              <div>
                <p className="text-xs font-semibold text-[#C2410C]">{t.payments.pendingMembers}</p>
                <p className="mt-1 font-mono text-2xl font-extrabold text-[#172554]">
                  {renewalCounts.Pending}
                </p>
              </div>
              <AlertTriangle className="h-8 w-8 text-[#C2410C]" />
            </button>

            <button
              type="button"
              onClick={() => setTrackingFilter('Expired')}
              className={`flex items-center justify-between rounded-xl border p-4 text-left ${
                trackingFilter === 'Expired'
                  ? 'border-[#E32636] bg-[#FEF2F2]'
                  : 'border-[#E2E8F0] bg-white'
              }`}
            >
              <div>
                <p className="text-xs font-semibold text-[#E32636]">{t.payments.expiredMembers}</p>
                <p className="mt-1 font-mono text-2xl font-extrabold text-[#172554]">
                  {renewalCounts.Expired}
                </p>
              </div>
              <XCircle className="h-8 w-8 text-[#E32636]" />
            </button>

            <button
              type="button"
              onClick={() => setTrackingFilter('Upcoming')}
              className={`flex items-center justify-between rounded-xl border p-4 text-left ${
                trackingFilter === 'Upcoming'
                  ? 'border-[#0870E8] bg-[#EFF6FF]'
                  : 'border-[#E2E8F0] bg-white'
              }`}
            >
              <div>
                <p className="text-xs font-semibold text-[#0870E8]">
                  {t.payments.upcomingRenewals}
                </p>
                <p className="mt-1 font-mono text-2xl font-extrabold text-[#172554]">
                  {renewalCounts.Upcoming}
                </p>
              </div>
              <Clock className="h-8 w-8 text-[#0870E8]" />
            </button>
          </div>

          {/* Pending Notice & Filters */}
          <div className="flex flex-col justify-between gap-3 rounded-xl border border-[#FED7AA] bg-[#FFF7ED] px-4 py-3 text-xs text-[#9A3412] sm:flex-row sm:items-center">
            <div className="flex items-center gap-2 font-semibold">
              <AlertTriangle className="h-4 w-4 shrink-0 text-[#EA580C]" />
              <span>{t.payments.pendingAlertNote}</span>
            </div>
            <button
              type="button"
              onClick={() => setTrackingFilter('ALL')}
              className="shrink-0 font-bold text-[#0870E8] underline"
            >
              {t.common.viewAll} ({activeMembers.length})
            </button>
          </div>

          <div className="flex flex-wrap items-center gap-3 rounded-xl border border-[#E2E8F0] bg-white p-4">
            <div className="relative min-w-[220px] flex-1">
              <Search className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-[#64748B]" />
              <input
                type="text"
                value={pendingQuery}
                onChange={(e) => setPendingQuery(e.target.value)}
                placeholder={t.common.searchPlaceholder}
                className="w-full rounded-lg border border-[#E2E8F0] bg-[#F4F7FB] py-2 pr-3 pl-9 text-xs"
              />
            </div>
            <div className="flex items-center gap-2 text-xs">
              <span className="font-semibold text-[#64748B]">{t.payments.renewalDueDate} ≤</span>
              <input
                type="date"
                value={dueDateFilter}
                onChange={(e) => setDueDateFilter(e.target.value)}
                className="rounded-lg border border-[#E2E8F0] px-2.5 py-1.5 font-mono text-xs"
              />
            </div>
            <button
              type="button"
              onClick={() => {
                setTrackingFilter('Pending');
                setPendingQuery('');
                setDueDateFilter('');
              }}
              className="rounded-lg border border-[#E2E8F0] px-3 py-2 text-xs font-semibold text-[#64748B]"
            >
              {t.common.reset}
            </button>
          </div>

          {/* Pending Renewals Table */}
          <div className="overflow-hidden rounded-xl border border-[#E2E8F0] bg-white">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="border-b border-[#E2E8F0] bg-[#F4F7FB] text-[#64748B]">
                  <tr>
                    <th className="px-4 py-3 font-semibold">{t.members.memberId}</th>
                    <th className="px-4 py-3 font-semibold">{t.members.memberName}</th>
                    <th className="px-4 py-3 font-semibold">{t.members.mobile}</th>
                    <th className="px-4 py-3 font-semibold">{t.payments.prevRenewalDate}</th>
                    <th className="px-4 py-3 font-semibold">{t.payments.renewalDueDate}</th>
                    <th className="px-4 py-3 text-right font-semibold">{t.payments.renewalFee}</th>
                    <th className="px-4 py-3 font-semibold">{t.members.paymentStatus}</th>
                    <th className="px-4 py-3 text-right font-semibold">{t.common.actions}</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#E2E8F0]">
                  {trackingRows.length === 0 ? (
                    <tr>
                      <td colSpan={8} className="px-4 py-8 text-center text-[#64748B]">
                        {t.common.noRecords}
                      </td>
                    </tr>
                  ) : (
                    trackingRows.map((m) => (
                      <tr key={m.id} className="hover:bg-[#FFF7ED]/40">
                        <td className="px-4 py-3 font-mono font-bold text-[#0870E8]">{m.id}</td>
                        <td className="px-4 py-3 font-bold text-[#172554]">
                          {lang === 'ta' ? m.fullNameTa : m.fullName}
                        </td>
                        <td className="px-4 py-3 font-mono text-[#172554]">{m.mobileNumber}</td>
                        <td className="px-4 py-3 font-mono text-[#64748B]">
                          {formatDisplayDate(m.lastRenewalDate)}
                        </td>
                        <td className="px-4 py-3 font-mono font-semibold text-[#E32636]">
                          {formatDisplayDate(m.renewalDueDate)}
                        </td>
                        <td className="px-4 py-3 text-right font-mono font-bold text-[#172554] tabular-nums">
                          {formatINR(settings.annualRenewalFee)}
                        </td>
                        <td className="px-4 py-3">
                          <StatusBadge status={m.paymentStatus} lang={lang} />
                        </td>
                        <td className="px-4 py-3 text-right">
                          <button
                            type="button"
                            onClick={() => {
                              setSelectedRenewalMemberId(m.id);
                              setActiveTab('renewal');
                            }}
                            className="rounded-lg bg-[#0870E8] px-3 py-1.5 text-xs font-bold text-white hover:bg-[#065cc2]"
                          >
                            {t.payments.renewNow}
                          </button>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
