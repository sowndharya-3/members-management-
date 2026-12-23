import React, { useMemo, useState } from 'react';
import { Download, Eye, Plus, Printer, ReceiptText, Search } from 'lucide-react';
import { Language, Member, PaymentRecord, ReceiptModalData } from '../../types/union';
import { formatDisplayDate, formatINR } from '../../utils/calculations';
import { particularsOf } from '../common/ReceiptModal';
import { paymentToReceipt } from './AnnualSubscriptionPanel';

interface SubscriptionReceiptsPageProps {
  lang: Language;
  members: Member[];
  payments: PaymentRecord[];
  onOpenReceipt: (r: ReceiptModalData) => void;
  onNewReceipt: () => void;
}

export const SubscriptionReceiptsPage: React.FC<SubscriptionReceiptsPageProps> = ({
  lang,
  members,
  payments,
  onOpenReceipt,
  onNewReceipt,
}) => {
  const L = (en: string, ta: string) => (lang === 'ta' ? ta : en);
  const [q, setQ] = useState('');
  const [memberId, setMemberId] = useState('ALL');
  const [from, setFrom] = useState('');
  const [to, setTo] = useState('');

  const rows = useMemo(() => {
    const needle = q.trim().toLowerCase();
    return payments
      .filter((p) => p.memberId)
      .filter((p) => memberId === 'ALL' || p.memberId === memberId)
      .filter((p) => (!from || p.date >= from) && (!to || p.date <= to))
      .filter((p) => !needle || `${p.receiptNumber} ${p.memberId} ${p.payerName}`.toLowerCase().includes(needle))
      .sort((a, b) => b.date.localeCompare(a.date));
  }, [payments, q, memberId, from, to]);

  // Opening the modal first renders the two-copy receipt; then the browser prints it.
  const openAndPrint = (r: ReceiptModalData) => {
    onOpenReceipt(r);
    window.setTimeout(() => window.print(), 300);
  };

  const selected = members.find((m) => m.id === memberId);

  return (
    <div className="space-y-5">
      <div className="flex flex-col justify-between gap-4 rounded-xl border border-[#E2E8F0] bg-white p-5 lg:flex-row lg:items-center">
        <div>
          <h2 className="flex items-center gap-2 text-xl font-extrabold text-[#07377F]">
            <ReceiptText className="h-5 w-5" />
            {L('Subscription Receipt', 'சந்தா ரசீது')}
          </h2>
          <p className="mt-0.5 text-xs text-[#64748B] sm:text-sm">
            {L(
              'Every receipt prints as an Office Copy and a Member Copy on the same page.',
              'ஒவ்வொரு ரசீதும் அலுவலகப் பிரதி மற்றும் உறுப்பினர் பிரதியாக ஒரே பக்கத்தில் அச்சிடப்படும்.'
            )}
          </p>
        </div>
        <button
          type="button"
          onClick={onNewReceipt}
          className="inline-flex items-center gap-1.5 rounded-lg bg-[#078D51] px-4 py-2 text-xs font-bold text-white hover:bg-[#067242]"
        >
          <Plus className="h-4 w-4" />
          {L('New Subscription Receipt', 'புதிய சந்தா ரசீது')}
        </button>
      </div>

      <div className="grid grid-cols-1 gap-2.5 rounded-xl border border-[#E2E8F0] bg-white p-4 sm:grid-cols-2 lg:grid-cols-4">
        <div className="relative">
          <Search className="pointer-events-none absolute top-1/2 left-2.5 h-3.5 w-3.5 -translate-y-1/2 text-[#64748B]" />
          <input
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder={L('Receipt no., ID or name', 'ரசீது எண், உறுப்பினர் எண், பெயர்')}
            className="w-full rounded-lg border border-[#E2E8F0] py-2 pr-3 pl-8 text-xs"
          />
        </div>
        <select
          aria-label={L('Member receipt history', 'உறுப்பினர் ரசீது வரலாறு')}
          value={memberId}
          onChange={(e) => setMemberId(e.target.value)}
          className="rounded-lg border border-[#E2E8F0] bg-white px-3 py-2 text-xs font-semibold"
        >
          <option value="ALL">{L('All Members', 'அனைத்து உறுப்பினர்கள்')}</option>
          {members.map((m) => (
            <option key={m.id} value={m.id}>
              {m.id} — {lang === 'ta' ? m.fullNameTa : m.fullName}
            </option>
          ))}
        </select>
        <input type="date" aria-label={L('From Date', 'தொடக்க தேதி')} value={from} onChange={(e) => setFrom(e.target.value)} className="rounded-lg border border-[#E2E8F0] px-2.5 py-2 font-mono text-xs" />
        <input type="date" aria-label={L('To Date', 'முடிவு தேதி')} value={to} onChange={(e) => setTo(e.target.value)} className="rounded-lg border border-[#E2E8F0] px-2.5 py-2 font-mono text-xs" />
      </div>

      {selected && (
        <p className="rounded-lg border border-[#BFDBFE] bg-[#EFF6FF] px-4 py-2 text-xs font-semibold text-[#07377F]">
          {L('Receipt history of', 'ரசீது வரலாறு:')} {selected.fullName} ({selected.id}) · {rows.length} {L('receipts', 'ரசீதுகள்')}
        </p>
      )}

      <div className="overflow-hidden rounded-xl border border-[#E2E8F0] bg-white">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="border-b border-[#E2E8F0] bg-[#F4F7FB] text-[#64748B]">
              <tr>
                <th className="px-3 py-3 font-semibold">{L('Receipt No.', 'ரசீது எண்')}</th>
                <th className="px-3 py-3 font-semibold">{L('Date', 'நாள்')}</th>
                <th className="px-3 py-3 font-semibold">{L('Membership ID', 'உறுப்பினர் எண்')}</th>
                <th className="px-3 py-3 font-semibold">{L('Member Name', 'பெயர்')}</th>
                <th className="px-3 py-3 text-right font-semibold">{L('Admission Fee', 'சேர்க்கைக் கட்டணம்')}</th>
                <th className="px-3 py-3 text-right font-semibold">{L('Annual Subscription', 'ஆண்டு சந்தா')}</th>
                <th className="px-3 py-3 font-semibold">{L('Period', 'காலம்')}</th>
                <th className="px-3 py-3 text-right font-semibold">{L('Welfare / Other', 'நலநிதி / இதர')}</th>
                <th className="px-3 py-3 text-right font-semibold">{L('Total', 'மொத்தம்')}</th>
                <th className="px-3 py-3 font-semibold">{L('Method', 'முறை')}</th>
                <th className="px-3 py-3 text-right font-semibold">{L('Actions', 'செயல்கள்')}</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E2E8F0]">
              {rows.length === 0 ? (
                <tr>
                  <td colSpan={11} className="px-4 py-8 text-center text-[#64748B]">
                    {L('No matching records found', 'பொருந்தும் பதிவுகள் இல்லை')}
                  </td>
                </tr>
              ) : (
                rows.map((p) => {
                  const r = paymentToReceipt(p);
                  const parts = particularsOf(r);
                  return (
                    <tr key={p.id} className="hover:bg-[#F8FBFF]">
                      <td className="px-3 py-2.5 font-mono font-bold text-[#0870E8]">{p.receiptNumber}</td>
                      <td className="px-3 py-2.5 font-mono">{formatDisplayDate(p.date)}</td>
                      <td className="px-3 py-2.5 font-mono">{p.memberId}</td>
                      <td className="whitespace-nowrap px-3 py-2.5 font-bold text-[#172554]">{lang === 'ta' && p.payerNameTa ? p.payerNameTa : p.payerName}</td>
                      <td className="px-3 py-2.5 text-right font-mono">{parts.admissionFee ? formatINR(parts.admissionFee) : '—'}</td>
                      <td className="px-3 py-2.5 text-right font-mono">{parts.annualSubscription ? formatINR(parts.annualSubscription) : '—'}</td>
                      <td className="whitespace-nowrap px-3 py-2.5 font-mono">{parts.periodFrom ? `${parts.periodFrom}–${parts.periodTo}` : '—'}</td>
                      <td className="px-3 py-2.5 text-right font-mono">{parts.welfareFund ? formatINR(parts.welfareFund) : '—'}</td>
                      <td className="px-3 py-2.5 text-right font-mono font-bold text-[#078D51]">{formatINR(p.amount)}</td>
                      <td className="px-3 py-2.5">{p.method}</td>
                      <td className="whitespace-nowrap px-3 py-2.5 text-right">
                        <button type="button" title={L('View Receipt', 'ரசீதைக் காண்க')} onClick={() => onOpenReceipt(r)} className="mr-1 rounded-md bg-[#EFF6FF] p-1.5 text-[#0870E8]">
                          <Eye className="h-3.5 w-3.5" />
                        </button>
                        <button type="button" title={L('Download PDF', 'PDF பதிவிறக்கம்')} onClick={() => openAndPrint(r)} className="mr-1 rounded-md bg-[#FEF2F2] p-1.5 text-[#E32636]">
                          <Download className="h-3.5 w-3.5" />
                        </button>
                        <button type="button" title={L('Print Receipt', 'ரசீது அச்சிடு')} onClick={() => openAndPrint(r)} className="rounded-md bg-[#F4F7FB] p-1.5 text-[#172554]">
                          <Printer className="h-3.5 w-3.5" />
                        </button>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
