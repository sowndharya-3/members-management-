import React, { useEffect, useMemo, useState } from 'react';
import { AlertTriangle, Eye, ReceiptText, Search } from 'lucide-react';
import {
  Language,
  Member,
  PaymentMethod,
  PaymentRecord,
  ReceiptModalData,
  ReceiptParticulars,
  RoleType,
  UnionSettings,
} from '../../types/union';
import {
  TODAY,
  amountInWords,
  findSubscriptionPayment,
  formatDisplayDate,
  formatINR,
  generateReceiptNumber,
  receiptTotal,
} from '../../utils/calculations';
import { StatusBadge } from '../common/StatusBadge';

export interface SubscriptionEntry {
  memberId: string;
  date: string;
  method: PaymentMethod;
  referenceNumber: string;
  particulars: ReceiptParticulars;
}

export function paymentToReceipt(p: PaymentRecord): ReceiptModalData {
  return {
    receiptNumber: p.receiptNumber,
    type: p.type,
    date: p.date,
    memberId: p.memberId,
    payerName: p.payerName,
    categoryLabel: p.subCategory || p.category,
    amount: p.amount,
    method: p.method,
    referenceNumber: p.referenceNumber,
    remarks: p.remarks,
    particulars: p.particulars,
  };
}

/** Subscription years shown for a member: joining year through next year. */
export function subscriptionYears(member: Member): number[] {
  const first = Number(member.joiningDate.slice(0, 4));
  const last = Number(TODAY.slice(0, 4)) + 1;
  const out: number[] = [];
  for (let y = first; y <= last; y++) out.push(y);
  return out;
}

export const SubscriptionHistoryTable: React.FC<{
  member: Member;
  payments: PaymentRecord[];
  lang: Language;
  onOpenReceipt: (r: ReceiptModalData) => void;
}> = ({ member, payments, lang, onOpenReceipt }) => {
  const L = (en: string, ta: string) => (lang === 'ta' ? ta : en);
  return (
    <table className="w-full text-left text-xs">
      <thead className="bg-[#F4F7FB] text-[#64748B]">
        <tr>
          <th className="px-4 py-2.5 font-semibold">{L('Subscription Year', 'சந்தா ஆண்டு')}</th>
          <th className="px-4 py-2.5 font-semibold">{L('Payment Status', 'நிலை')}</th>
          <th className="px-4 py-2.5 font-semibold">{L('Payment Date', 'செலுத்திய தேதி')}</th>
          <th className="px-4 py-2.5 font-semibold">{L('Receipt No.', 'ரசீது எண்')}</th>
          <th className="px-4 py-2.5 text-right font-semibold">{L('Amount', 'தொகை')}</th>
          <th className="px-4 py-2.5 text-right font-semibold">{L('Receipt', 'ரசீது')}</th>
        </tr>
      </thead>
      <tbody className="divide-y divide-[#E2E8F0]">
        {subscriptionYears(member)
          .reverse()
          .map((year) => {
            const p = findSubscriptionPayment(payments, member.id, year);
            return (
              <tr key={year}>
                <td className="px-4 py-2.5 font-mono font-bold text-[#172554]">
                  {year} – {year + 1}
                </td>
                <td className="px-4 py-2.5">
                  <StatusBadge status={p ? 'Paid' : 'Pending'} lang={lang} />
                </td>
                <td className="px-4 py-2.5 font-mono">{p ? formatDisplayDate(p.date) : '-'}</td>
                <td className="px-4 py-2.5 font-mono font-bold text-[#0870E8]">{p?.receiptNumber || '-'}</td>
                <td className="px-4 py-2.5 text-right font-mono tabular-nums">
                  {p ? formatINR(p.particulars!.annualSubscription) : '-'}
                </td>
                <td className="px-4 py-2.5 text-right">
                  {p && (
                    <button
                      type="button"
                      onClick={() => onOpenReceipt(paymentToReceipt(p))}
                      className="rounded-md bg-[#EFF6FF] px-2.5 py-1 font-bold text-[#0870E8]"
                    >
                      {L('View', 'காண்க')}
                    </button>
                  )}
                </td>
              </tr>
            );
          })}
      </tbody>
    </table>
  );
};

interface AnnualSubscriptionPanelProps {
  lang: Language;
  members: Member[];
  payments: PaymentRecord[];
  settings: UnionSettings;
  roleType: RoleType;
  initialMemberId?: string;
  onRecordSubscription: (entry: SubscriptionEntry) => ReceiptModalData;
  onOpenReceipt: (r: ReceiptModalData) => void;
}

export const AnnualSubscriptionPanel: React.FC<AnnualSubscriptionPanelProps> = ({
  lang,
  members,
  payments,
  settings,
  roleType,
  initialMemberId,
  onRecordSubscription,
  onOpenReceipt,
}) => {
  const L = (en: string, ta: string) => (lang === 'ta' ? ta : en);
  const LB = (en: string, ta: string) => (lang === 'ta' ? `${ta} (${en})` : `${en} (${ta})`);

  const [search, setSearch] = useState('');
  const [memberId, setMemberId] = useState(initialMemberId || members[0]?.id || '');
  useEffect(() => {
    if (initialMemberId) setMemberId(initialMemberId);
  }, [initialMemberId]);

  const matches = useMemo(() => {
    const q = search.trim().toLowerCase();
    return q
      ? members.filter((m) => `${m.id} ${m.fullName} ${m.fullNameTa} ${m.mobileNumber}`.toLowerCase().includes(q))
      : members;
  }, [members, search]);
  useEffect(() => {
    if (matches.length && !matches.some((m) => m.id === memberId)) setMemberId(matches[0].id);
  }, [matches, memberId]);

  const member = members.find((m) => m.id === memberId);
  const years = member ? subscriptionYears(member) : [];
  const firstUnpaid = member ? years.find((y) => !findSubscriptionPayment(payments, member.id, y)) : undefined;

  const [year, setYear] = useState<number>(firstUnpaid ?? Number(TODAY.slice(0, 4)));
  useEffect(() => {
    setYear(firstUnpaid ?? Number(TODAY.slice(0, 4)));
    setCorrection(false);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [memberId]);

  const [admissionFee, setAdmissionFee] = useState(0);
  const [annualSubscription, setAnnualSubscription] = useState(settings.annualRenewalFee);
  const [welfareFund, setWelfareFund] = useState(0);
  const [date, setDate] = useState(TODAY);
  const [method, setMethod] = useState<PaymentMethod>('Cash');
  const [ref, setRef] = useState('');
  const [correction, setCorrection] = useState(false);

  const particulars: ReceiptParticulars = { admissionFee, annualSubscription, welfareFund, periodFrom: year, periodTo: year + 1 };
  const total = receiptTotal(particulars);
  const duplicate = member && annualSubscription > 0 ? findSubscriptionPayment(payments, member.id, year) : undefined;
  const blocked = !!duplicate && !correction;

  if (!member) return null;

  const entry: SubscriptionEntry = { memberId: member.id, date, method, referenceNumber: ref.trim(), particulars };
  const previewReceipt: ReceiptModalData = {
    receiptNumber: generateReceiptNumber(payments, settings.receiptNumberPrefix, date),
    type: annualSubscription > 0 ? 'renewal' : 'registration',
    date,
    memberId: member.id,
    payerName: member.fullName,
    categoryLabel: 'Annual Subscription',
    amount: total,
    method,
    referenceNumber: ref,
    particulars,
  };

  const numInput = (value: number, setter: (n: number) => void, id: string, label: string) => (
    <div className="flex items-center justify-between gap-3">
      <label htmlFor={id} className="text-xs font-semibold text-[#172554]">{label}</label>
      <input
        id={id}
        type="number"
        min={0}
        value={value}
        onChange={(e) => setter(Math.max(0, Number(e.target.value) || 0))}
        className="w-28 rounded-lg border border-[#E2E8F0] px-2 py-1.5 text-right font-mono text-sm"
      />
    </div>
  );

  return (
    <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
      <form
        onSubmit={(e) => {
          e.preventDefault();
          if (blocked || total <= 0) return;
          onOpenReceipt(onRecordSubscription(entry));
        }}
        className="space-y-4 rounded-xl border border-[#E2E8F0] bg-white p-5 lg:col-span-7"
      >
        <h3 className="flex items-center gap-2 border-b border-[#E2E8F0] pb-2.5 text-sm font-bold text-[#07377F]">
          <ReceiptText className="h-4 w-4 text-[#0870E8]" />
          {L('Annual Subscription Payment', 'ஆண்டு சந்தா செலுத்துதல்')} · சந்தா ரசீது
        </h3>

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <div className="relative">
            <Search className="pointer-events-none absolute top-1/2 left-2.5 h-3.5 w-3.5 -translate-y-1/2 text-[#64748B]" />
            <input
              aria-label={L('Search member', 'உறுப்பினரைத் தேடு')}
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="MPLU00002 / Name / Mobile"
              className="w-full rounded-lg border border-[#E2E8F0] py-2 pr-3 pl-8 text-xs"
            />
          </div>
          <select
            aria-label={L('Select member', 'உறுப்பினரைத் தேர்ந்தெடு')}
            value={memberId}
            onChange={(e) => setMemberId(e.target.value)}
            className="rounded-lg border border-[#E2E8F0] bg-white px-3 py-2 text-xs font-semibold"
          >
            {matches.map((m) => (
              <option key={m.id} value={m.id}>
                {m.id} — {lang === 'ta' ? m.fullNameTa : m.fullName}
              </option>
            ))}
          </select>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-[#E2E8F0] bg-[#F4F7FB] p-3 text-xs">
          <div>
            <p className="font-bold text-[#172554]">
              {lang === 'ta' ? member.fullNameTa : member.fullName} · <span className="font-mono text-[#0870E8]">{member.id}</span>
            </p>
            <p className="text-[#64748B]">
              {lang === 'ta' ? member.occupationTa : member.occupation} · {member.district} · {member.mobileNumber}
            </p>
          </div>
          <StatusBadge status={member.paymentStatus} lang={lang} />
        </div>

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <label className="text-xs font-bold text-[#172554]">
            {L('Subscription Year (Period)', 'சந்தா ஆண்டு (காலம்)')}
            <select value={year} onChange={(e) => setYear(Number(e.target.value))} className="mt-1 w-full rounded-lg border border-[#E2E8F0] bg-white px-3 py-2 font-mono text-xs font-bold">
              {years.map((y) => (
                <option key={y} value={y}>
                  {y} – {y + 1} {findSubscriptionPayment(payments, member.id, y) ? `(${L('Paid', 'செலுத்தப்பட்டது')})` : ''}
                </option>
              ))}
            </select>
          </label>
          <label className="text-xs font-bold text-[#172554]">
            {L('Payment Date', 'செலுத்திய தேதி')}
            <input type="date" value={date} max={TODAY} onChange={(e) => setDate(e.target.value)} className="mt-1 w-full rounded-lg border border-[#E2E8F0] px-3 py-2 font-mono text-xs" />
          </label>
        </div>

        <div className="space-y-2 rounded-lg border border-[#E2E8F0] p-3">
          <p className="text-xs font-bold text-[#07377F]">{L('Receipt Particulars', 'ரசீது விவரங்கள்')}</p>
          {numInput(admissionFee, setAdmissionFee, 'as-adm', `1. ${LB('Admission Fee', 'உறுப்பினர் சேர்க்கைக் கட்டணம்')}`)}
          {numInput(annualSubscription, setAnnualSubscription, 'as-sub', `2. ${LB('Annual Subscription', 'ஆண்டு சந்தாத் தொகை')} ${year}-${year + 1}`)}
          {numInput(welfareFund, setWelfareFund, 'as-wel', `3. ${LB('Welfare / Other Fund', 'நலநிதி / இதர கட்டணம்')}`)}
          <div className="flex items-center justify-between rounded-lg bg-[#ECFDF5] px-3 py-2 font-bold text-[#078D51]">
            <span className="text-xs">{LB('Total Amount', 'மொத்தத் தொகை')}</span>
            <span className="font-mono text-lg">{formatINR(total)}</span>
          </div>
          <p className="text-[11px] text-[#64748B]">
            {L('In words', 'எழுத்தால்')}: {L('Rupees', 'ரூபாய்')} {amountInWords(total, lang)} {L('Only', 'மட்டும்')}
          </p>
        </div>

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <label className="text-xs font-bold text-[#172554]">
            {L('Payment Method', 'செலுத்திய முறை')}
            <select value={method} onChange={(e) => setMethod(e.target.value as PaymentMethod)} className="mt-1 w-full rounded-lg border border-[#E2E8F0] bg-white px-3 py-2 text-xs font-semibold">
              <option value="Cash">{L('Cash', 'ரொக்கம்')}</option>
              <option value="UPI">UPI</option>
              <option value="Bank Transfer">{L('Bank Transfer', 'வங்கி')}</option>
            </select>
          </label>
          <label className="text-xs font-bold text-[#172554]">
            {L('Transaction / Reference No.', 'பரிவர்த்தனை எண்')}
            <input value={ref} onChange={(e) => setRef(e.target.value)} className="mt-1 w-full rounded-lg border border-[#E2E8F0] px-3 py-2 font-mono text-xs" />
          </label>
        </div>

        {duplicate && (
          <div className="rounded-lg border border-[#FECACA] bg-[#FEF2F2] p-3 text-xs text-[#B91C1C]">
            <p className="flex items-center gap-1.5 font-bold">
              <AlertTriangle className="h-4 w-4" />
              {L(
                `Annual subscription for ${year}–${year + 1} is already paid on ${formatDisplayDate(duplicate.date)} (Receipt ${duplicate.receiptNumber}).`,
                `${year}–${year + 1} ஆண்டு சந்தா ${formatDisplayDate(duplicate.date)} அன்று ஏற்கனவே செலுத்தப்பட்டது (ரசீது ${duplicate.receiptNumber}).`
              )}
            </p>
            {roleType === 'super_admin' ? (
              <label className="mt-2 inline-flex items-center gap-2 font-semibold">
                <input type="checkbox" checked={correction} onChange={(e) => setCorrection(e.target.checked)} className="accent-[#E32636]" />
                {L('Authorized correction — record a second receipt for this period', 'அங்கீகரிக்கப்பட்ட திருத்தம் — இந்த காலத்திற்கு மற்றொரு ரசீது')}
              </label>
            ) : (
              <p className="mt-1">{L('Only the Super Admin can record a correction.', 'திருத்தத்தை Super Admin மட்டுமே பதிவு செய்ய முடியும்.')}</p>
            )}
          </div>
        )}

        <div className="grid grid-cols-2 gap-2">
          <button
            type="button"
            onClick={() => onOpenReceipt(previewReceipt)}
            className="inline-flex items-center justify-center gap-1.5 rounded-lg border border-[#0870E8] bg-[#EFF6FF] px-4 py-3 text-sm font-bold text-[#0870E8]"
          >
            <Eye className="h-4 w-4" />
            {L('Preview Receipt', 'ரசீது முன்னோட்டம்')}
          </button>
          <button
            type="submit"
            disabled={blocked || total <= 0}
            className="rounded-lg bg-[#078D51] px-4 py-3 text-sm font-bold text-white hover:bg-[#067242] disabled:cursor-not-allowed disabled:opacity-50"
          >
            {L('Save & Generate Receipt', 'சேமித்து ரசீது உருவாக்கு')}
          </button>
        </div>
      </form>

      <div className="overflow-hidden rounded-xl border border-[#E2E8F0] bg-white lg:col-span-5">
        <h3 className="border-b border-[#E2E8F0] px-5 py-3 text-sm font-bold text-[#07377F]">
          {L('Year-wise Subscription History', 'ஆண்டு வாரியான சந்தா வரலாறு')} · <span className="font-mono">{member.id}</span>
        </h3>
        <SubscriptionHistoryTable member={member} payments={payments} lang={lang} onOpenReceipt={onOpenReceipt} />
      </div>
    </div>
  );
};
