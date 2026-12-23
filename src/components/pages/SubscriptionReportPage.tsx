import React, { useMemo, useState } from 'react';
import { Download, FileSpreadsheet, Printer } from 'lucide-react';
import { Language, Member, PaymentRecord, UnionSettings } from '../../types/union';
import { DISTRICTS } from '../../data/mockData';
import {
  TODAY,
  findSubscriptionPayment,
  formatDisplayDate,
  formatFullAddress,
  formatINR,
} from '../../utils/calculations';
import { StatusBadge } from '../common/StatusBadge';

interface SubscriptionReportPageProps {
  lang: Language;
  members: Member[];
  payments: PaymentRecord[];
  settings: UnionSettings;
  onNotifyToast: (msg: string) => void;
}

type Scope = 'ALL' | 'Paid' | 'Pending';

export interface SubscriptionReportRow {
  member: Member;
  payment?: PaymentRecord;
}

/** Members who belonged to the union in `year`, with their subscription receipt for it (if paid). */
export function buildSubscriptionReport(
  members: Member[],
  payments: PaymentRecord[],
  year: number
): SubscriptionReportRow[] {
  return members
    .filter((m) => Number(m.joiningDate.slice(0, 4)) <= year)
    .filter((m) => m.status !== 'Removed' || Number((m.removedDate || '').slice(0, 4)) > year)
    .map((member) => ({ member, payment: findSubscriptionPayment(payments, member.id, year) }));
}

export const SubscriptionReportPage: React.FC<SubscriptionReportPageProps> = ({
  lang,
  members,
  payments,
  settings,
  onNotifyToast,
}) => {
  const L = (en: string, ta: string) => (lang === 'ta' ? ta : en);
  const currentYear = Number(TODAY.slice(0, 4));
  const firstYear = Math.min(...members.map((m) => Number(m.joiningDate.slice(0, 4))));
  const years: number[] = [];
  for (let y = currentYear + 1; y >= firstYear; y--) years.push(y);

  const [year, setYear] = useState(currentYear);
  const [scope, setScope] = useState<Scope>('ALL');
  const [from, setFrom] = useState('');
  const [to, setTo] = useState('');
  const [name, setName] = useState('');
  const [memberId, setMemberId] = useState('');
  const [district, setDistrict] = useState('ALL');
  const [occupation, setOccupation] = useState('ALL');

  const yearRows = useMemo(() => buildSubscriptionReport(members, payments, year), [members, payments, year]);

  // Filters other than status: these define the population the summary describes.
  const population = yearRows.filter(({ member: m, payment: p }) => {
    if (name.trim() && !`${m.fullName} ${m.fullNameTa}`.toLowerCase().includes(name.trim().toLowerCase())) return false;
    if (memberId.trim() && !m.id.toLowerCase().includes(memberId.trim().toLowerCase())) return false;
    if (district !== 'ALL' && m.district !== district) return false;
    if (occupation !== 'ALL' && m.occupation !== occupation) return false;
    // Date range narrows paid rows by actual payment date; pending rows have no date.
    if (p && ((from && p.date < from) || (to && p.date > to))) return false;
    return true;
  });
  const rows = population.filter((r) => scope === 'ALL' || (scope === 'Paid') === !!r.payment);

  const paid = population.filter((r) => r.payment);
  const pendingCount = population.length - paid.length;
  const collected = paid.reduce((s, r) => s + (r.payment!.particulars?.annualSubscription || 0), 0);
  const outstanding = pendingCount * settings.annualRenewalFee;

  const occupations = [...new Map(members.map((m) => [m.occupation, m.occupationTa || m.occupation])).entries()].sort();
  const scopeLabel = { ALL: L('All Members', 'அனைத்து உறுப்பினர்கள்'), Paid: L('Paid Members', 'செலுத்தியவர்கள்'), Pending: L('Pending Members', 'நிலுவையில் உள்ளவர்கள்') }[scope];

  const headers = [
    L('S.No.', 'வ.எண்'),
    L('Membership ID', 'உறுப்பினர் எண்'),
    L('Member Full Name', 'உறுப்பினர் முழுப் பெயர்'),
    L('Father / Husband Name', 'தந்தை / கணவர் பெயர்'),
    L('Contact Number', 'கைபேசி எண்'),
    L('Complete Residential Address', 'முழு முகவரி'),
    L('Village / Ward', 'கிராமம் / வார்டு'),
    L('Panchayat', 'ஊராட்சி'),
    L('Taluk', 'வட்டம்'),
    L('District', 'மாவட்டம்'),
    L('PIN Code', 'அஞ்சல் குறியீடு'),
    L('Occupation', 'தொழில்'),
    L('Subscription Year', 'சந்தா ஆண்டு'),
    L('Subscription Amount', 'சந்தாத் தொகை'),
    L('Payment Status', 'நிலை'),
    L('Actual Payment Date', 'செலுத்திய தேதி'),
    L('Receipt Number', 'ரசீது எண்'),
    L('Payment Method', 'செலுத்திய முறை'),
  ];

  const cells = ({ member: m, payment: p }: SubscriptionReportRow, i: number): string[] => [
    String(i + 1),
    m.id,
    lang === 'ta' ? m.fullNameTa : m.fullName,
    m.fatherOrHusbandName,
    m.mobileNumber,
    formatFullAddress(m),
    m.village,
    m.panchayat,
    m.taluk,
    m.district,
    m.postalCode,
    lang === 'ta' ? m.occupationTa : m.occupation,
    `${year}-${year + 1}`,
    String(p?.particulars?.annualSubscription ?? settings.annualRenewalFee),
    p ? L('Paid', 'செலுத்தப்பட்டது') : L('Pending', 'நிலுவையில் உள்ளது'),
    p ? formatDisplayDate(p.date) : '-',
    p?.receiptNumber || '-',
    p?.method || '-',
  ];

  const exportExcel = () => {
    const esc = (v: string) => `"${v.replace(/"/g, '""')}"`;
    const csv = [headers, ...rows.map(cells)].map((r) => r.map(esc).join(',')).join('\r\n');
    // BOM so Excel reads Tamil text as UTF-8
    const blob = new Blob(['\uFEFF' + csv], { type: 'text/csv;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `Annual_Subscription_Report_${year}_${scope === 'ALL' ? 'All' : scope}.csv`;
    a.click();
    URL.revokeObjectURL(url);
    onNotifyToast(L(`Exported ${rows.length} records to Excel`, `${rows.length} பதிவுகள் Excel-க்கு ஏற்றுமதி செய்யப்பட்டன`));
  };

  const printReport = (asPdf: boolean) => {
    if (asPdf) onNotifyToast(L('Choose "Save as PDF" in the print dialog', 'அச்சு சாளரத்தில் "Save as PDF" தேர்வு செய்யவும்'));
    window.print();
  };

  const inputCls = 'rounded-lg border border-[#E2E8F0] bg-white px-2.5 py-2 text-xs';

  return (
    <div className="space-y-5">
      <div className="no-print flex flex-col justify-between gap-4 rounded-xl border border-[#E2E8F0] bg-white p-5 lg:flex-row lg:items-center">
        <div>
          <h2 className="text-xl font-extrabold text-[#07377F]">{L('Annual Subscription Payment Report', 'ஆண்டு சந்தா செலுத்திய விவர அறிக்கை')}</h2>
          <p className="mt-0.5 text-xs text-[#64748B] sm:text-sm">
            {L('Year-wise member subscription status with complete address details.', 'முழு முகவரியுடன் ஆண்டு வாரியான உறுப்பினர் சந்தா நிலை.')}
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <button type="button" onClick={() => printReport(true)} className="inline-flex items-center gap-1.5 rounded-lg bg-[#E32636] px-3.5 py-2 text-xs font-bold text-white hover:bg-[#c51d2b]">
            <Download className="h-3.5 w-3.5" />
            {L('Download PDF', 'PDF பதிவிறக்கம்')}
          </button>
          <button type="button" onClick={exportExcel} className="inline-flex items-center gap-1.5 rounded-lg bg-[#078D51] px-3.5 py-2 text-xs font-bold text-white hover:bg-[#067242]">
            <FileSpreadsheet className="h-3.5 w-3.5" />
            {L('Export Excel', 'Excel ஏற்றுமதி')}
          </button>
          <button type="button" onClick={() => printReport(false)} className="inline-flex items-center gap-1.5 rounded-lg bg-[#0870E8] px-3.5 py-2 text-xs font-bold text-white hover:bg-[#065cc2]">
            <Printer className="h-3.5 w-3.5" />
            {L('Print Report', 'அறிக்கை அச்சிடு')}
          </button>
        </div>
      </div>

      <div className="no-print space-y-3 rounded-xl border border-[#E2E8F0] bg-white p-4">
        <div className="flex flex-wrap items-center gap-2">
          <label className="text-xs font-bold text-[#172554]">
            {L('Subscription Year', 'சந்தா ஆண்டு')}{' '}
            <select value={year} onChange={(e) => setYear(Number(e.target.value))} className={`${inputCls} ml-1 font-mono font-bold`}>
              {years.map((y) => (
                <option key={y} value={y}>{y} – {y + 1}</option>
              ))}
            </select>
          </label>
          <div className="ml-auto flex rounded-lg bg-[#F4F7FB] p-1" role="group" aria-label={L('Payment Status', 'நிலை')}>
            {(['ALL', 'Paid', 'Pending'] as Scope[]).map((s) => (
              <button key={s} type="button" onClick={() => setScope(s)} className={`rounded-md px-3 py-1.5 text-xs font-bold ${scope === s ? 'bg-[#07377F] text-white' : 'text-[#64748B]'}`}>
                {{ ALL: L('All Members', 'அனைவரும்'), Paid: L('Paid', 'செலுத்தியவர்கள்'), Pending: L('Pending', 'நிலுவை') }[s]}
              </button>
            ))}
          </div>
        </div>
        <div className="grid grid-cols-2 gap-2 md:grid-cols-3 xl:grid-cols-6">
          <input type="date" aria-label={L('From Date', 'தொடக்க தேதி')} value={from} onChange={(e) => setFrom(e.target.value)} className={`${inputCls} font-mono`} />
          <input type="date" aria-label={L('To Date', 'முடிவு தேதி')} value={to} onChange={(e) => setTo(e.target.value)} className={`${inputCls} font-mono`} />
          <input value={name} onChange={(e) => setName(e.target.value)} placeholder={L('Member Name', 'உறுப்பினர் பெயர்')} className={inputCls} />
          <input value={memberId} onChange={(e) => setMemberId(e.target.value)} placeholder={L('Membership ID', 'உறுப்பினர் எண்')} className={`${inputCls} font-mono`} />
          <select aria-label={L('District', 'மாவட்டம்')} value={district} onChange={(e) => setDistrict(e.target.value)} className={inputCls}>
            <option value="ALL">{L('All Districts', 'அனைத்து மாவட்டங்கள்')}</option>
            {DISTRICTS.map((d) => <option key={d}>{d}</option>)}
          </select>
          <select aria-label={L('Occupation', 'தொழில்')} value={occupation} onChange={(e) => setOccupation(e.target.value)} className={inputCls}>
            <option value="ALL">{L('All Occupations', 'அனைத்துத் தொழில்கள்')}</option>
            {occupations.map(([en, ta]) => <option key={en} value={en}>{lang === 'ta' ? ta : en}</option>)}
          </select>
        </div>
      </div>

      <div className="print-area report-print space-y-4">
        <div className="hidden text-center print:block">
          <p className="text-base font-extrabold text-[#07377F]">{settings.unionNameTa}</p>
          <p className="text-sm font-bold">
            ஆண்டு சந்தா செலுத்திய விவர அறிக்கை (Annual Subscription Payment Report) · {year}–{year + 1} · {scopeLabel}
          </p>
        </div>

        <div className="grid grid-cols-2 gap-3 md:grid-cols-5">
          {[
            [L('Total Registered Members', 'மொத்த உறுப்பினர்கள்'), String(population.length), 'text-[#07377F]'],
            [L('Total Paid Members', 'செலுத்தியவர்கள்'), String(paid.length), 'text-[#078D51]'],
            [L('Total Pending Members', 'நிலுவையில் உள்ளவர்கள்'), String(pendingCount), 'text-[#C2410C]'],
            [L('Total Amount Collected', 'வசூலான தொகை'), formatINR(collected), 'text-[#078D51]'],
            [L('Total Outstanding Amount', 'நிலுவைத் தொகை'), formatINR(outstanding), 'text-[#E32636]'],
          ].map(([label, value, tone]) => (
            <div key={label} className="rounded-xl border border-[#E2E8F0] bg-white p-4">
              <p className={`text-xs font-semibold ${tone}`}>{label}</p>
              <p className="mt-1 font-mono text-xl font-extrabold text-[#172554]">{value}</p>
            </div>
          ))}
        </div>

        <div className="overflow-hidden rounded-xl border border-[#E2E8F0] bg-white">
          <h3 className="border-b border-[#E2E8F0] px-5 py-3 text-sm font-bold text-[#07377F]">
            {scopeLabel} – {year}–{year + 1} · {rows.length} {L('records', 'பதிவுகள்')}
          </h3>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-[11px]">
              <thead className="bg-[#F4F7FB] text-[#64748B]">
                <tr>
                  {headers.map((h) => (
                    <th key={h} className="whitespace-nowrap px-2.5 py-2.5 font-semibold">{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E2E8F0]">
                {rows.length === 0 ? (
                  <tr>
                    <td colSpan={18} className="px-4 py-8 text-center text-[#64748B]">{L('No matching records found', 'பொருந்தும் பதிவுகள் இல்லை')}</td>
                  </tr>
                ) : (
                  rows.map((r, i) => {
                    const c = cells(r, i);
                    return (
                      <tr key={r.member.id}>
                        {c.map((v, j) =>
                          j === 14 ? (
                            <td key={j} className="px-2.5 py-2">
                              <StatusBadge status={r.payment ? 'Paid' : 'Pending'} lang={lang} />
                            </td>
                          ) : (
                            <td
                              key={j}
                              className={`px-2.5 py-2 ${j === 5 ? 'min-w-[220px]' : 'whitespace-nowrap'} ${j === 1 || j === 16 ? 'font-mono font-bold text-[#0870E8]' : ''} ${j === 2 ? 'font-bold text-[#172554]' : ''}`}
                            >
                              {j === 13 ? formatINR(Number(v)) : v}
                            </td>
                          )
                        )}
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
};
