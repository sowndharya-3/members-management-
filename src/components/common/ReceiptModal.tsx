import React, { useEffect } from 'react';
import { Download, Printer, Scissors, X } from 'lucide-react';
import {
  Language,
  ReceiptModalData,
  ReceiptParticulars,
  UnionSettings,
} from '../../types/union';
import { RECEIPT_HEADER_NOTE } from '../../data/mockData';
import { amountInWords, formatDisplayDate, formatINR, receiptTotal } from '../../utils/calculations';

interface ReceiptModalProps {
  receipt: ReceiptModalData | null;
  settings: UnionSettings;
  lang: Language;
  onClose: () => void;
  onNotifyToast: (msg: string) => void;
}

/** Older receipts (donations, other payments) map onto the same three particulars. */
export function particularsOf(r: ReceiptModalData): ReceiptParticulars {
  if (r.particulars) return r.particulars;
  if (r.type === 'registration') return { admissionFee: r.amount, annualSubscription: 0, welfareFund: 0 };
  if (r.type === 'renewal') return { admissionFee: 0, annualSubscription: r.amount, welfareFund: 0 };
  return { admissionFee: 0, annualSubscription: 0, welfareFund: r.amount };
}

const METHOD_LABELS: { value: ReceiptModalData['method']; ta: string }[] = [
  { value: 'Cash', ta: 'ரொக்கம்' },
  { value: 'UPI', ta: 'UPI' },
  { value: 'Bank Transfer', ta: 'வங்கி' },
];

const ReceiptCopy: React.FC<{
  receipt: ReceiptModalData;
  settings: UnionSettings;
  lang: Language;
  copy: 'office' | 'member';
}> = ({ receipt, settings, lang, copy }) => {
  // Client's receipt is Tamil-first with English in brackets; English mode flips the order.
  const L = (en: string, ta: string) => (lang === 'ta' ? `${ta} (${en})` : `${en} (${ta})`);
  const p = particularsOf(receipt);
  const total = receiptTotal(p);
  const phone = settings.phoneNumbers.split('/')[0].trim();
  const period =
    p.periodFrom && p.periodTo ? `${p.periodFrom} - ${p.periodTo}` : '20____ - 20____';
  const showOtherLabel = !receipt.particulars && (receipt.type === 'donation' || receipt.type === 'other');

  const rows: [string, number][] = [
    [L('Admission Fee', 'உறுப்பினர் சேர்க்கைக் கட்டணம்'), p.admissionFee],
    [`${L('Annual Subscription', 'ஆண்டு சந்தாத் தொகை')} : ${period}`, p.annualSubscription],
    [
      `${L('Welfare / Other Fund', 'நலநிதி / இதர கட்டணம்')}${showOtherLabel ? ` — ${receipt.categoryLabel}` : ''}`,
      p.welfareFund,
    ],
  ];

  return (
    <div className="receipt-copy rounded-md border-2 border-[#1E3A8A] bg-white p-4 text-[#172554]">
      <div className="flex items-center justify-between border-b border-[#CBD5E1] pb-1.5 text-xs font-bold">
        <span>{L('Subscription Receipt', 'சந்தா ரசீது')}</span>
        <span className="rounded border border-[#BFDBFE] bg-[#EFF6FF] px-2 py-0.5 text-[#1E3A8A]">
          {copy === 'office'
            ? L('OFFICE COPY', 'அலுவலகப் பிரதி')
            : L('MEMBER COPY', 'உறுப்பினர் பிரதி')}
        </span>
      </div>

      {/* Union header */}
      <div className="mt-2 flex items-center gap-3 border-b-2 border-[#1E3A8A] pb-2">
        <img
          src={settings.logoUrl}
          alt="Union Emblem"
          referrerPolicy="no-referrer"
          className="h-14 w-14 shrink-0 rounded-full object-contain"
        />
        <div className="flex-1 text-center">
          <p className="text-[15px] font-extrabold leading-snug text-[#1E3A8A]">
            {settings.unionNameTa}
          </p>
          {lang === 'en' && (
            <p className="text-[11px] font-bold text-[#172554]">{settings.unionNameEn}</p>
          )}
          <p className="text-[11px] text-[#475569]">
            (தொழிற்சங்க சட்டம் 1926-ன் கீழ் பதிவு செய்யப்பட்டது) |{' '}
            <span className="rounded border border-[#FECACA] bg-[#FEF2F2] px-1 font-bold text-[#B91C1C]">
              பதிவு எண்: {settings.regNumber}
            </span>
          </p>
          <p className="text-[11px] text-[#475569]">
            {settings.addressTa} | தொலைபேசி: {phone}
          </p>
          <p className="mt-0.5 text-[11px] font-bold tracking-wide text-[#07377F]">
            {RECEIPT_HEADER_NOTE}
          </p>
        </div>
      </div>

      <div className="mt-2 flex flex-wrap items-center justify-between gap-2 text-xs font-bold">
        <span>
          {L('Receipt No.', 'ரசீது எண்')}:{' '}
          <span className="font-mono text-[#0870E8]">{receipt.receiptNumber}</span>
        </span>
        <span>
          {L('Date', 'நாள்')}: <span className="font-mono">{formatDisplayDate(receipt.date)}</span>
        </span>
      </div>

      <p className="mt-1.5 text-xs leading-relaxed">
        {lang === 'ta' ? 'திரு / திருமதி.' : 'Mr. / Mrs.'}{' '}
        <span className="font-bold underline decoration-dotted">{receipt.payerName}</span>{' '}
        ({lang === 'ta' ? 'உறுப்பினர் எண்' : 'Membership ID'}:{' '}
        <span className="font-mono font-bold">{receipt.memberId || '—'}</span>){' '}
        {lang === 'ta'
          ? 'அவர்களிடமிருந்து கீழ்க்கண்ட விவரப்படி சந்தாத் தொகை பெற்றுக் கொள்ளப்பட்டது:'
          : 'received the following amounts as per the particulars below:'}
      </p>

      <table className="mt-2 w-full border-collapse text-xs">
        <thead>
          <tr className="bg-[#1E3A8A] text-white">
            <th className="w-16 border border-[#1E3A8A] px-2 py-1 text-center">
              {lang === 'ta' ? 'வ.எண்' : 'S.No.'}
            </th>
            <th className="border border-[#1E3A8A] px-2 py-1 text-left">
              {L('Particulars', 'விவரம்')}
            </th>
            <th className="w-28 border border-[#1E3A8A] px-2 py-1 text-right">
              {L('Amount ₹', 'தொகை ₹')}
            </th>
          </tr>
        </thead>
        <tbody>
          {rows.map(([label, value], i) => (
            <tr key={i}>
              <td className="border border-[#94A3B8] px-2 py-1 text-center">{i + 1}.</td>
              <td className="border border-[#94A3B8] px-2 py-1">{label}</td>
              <td className="border border-[#94A3B8] px-2 py-1 text-right font-mono tabular-nums">
                {value ? formatINR(value) : '—'}
              </td>
            </tr>
          ))}
          <tr className="bg-[#F1F5F9] font-bold">
            <td colSpan={2} className="border border-[#94A3B8] px-2 py-1 text-right">
              {L('Total Amount', 'மொத்தத் தொகை')}
            </td>
            <td className="border border-[#94A3B8] px-2 py-1 text-right font-mono tabular-nums">
              {formatINR(total)}
            </td>
          </tr>
        </tbody>
      </table>

      <div className="mt-2 flex flex-wrap items-start justify-between gap-2 text-xs">
        <p>
          <span className="font-bold">{L('In Words', 'எழுத்தால்')}:</span>{' '}
          {lang === 'ta' ? 'ரூபாய்' : 'Rupees'}{' '}
          <span className="font-semibold underline decoration-dotted">{amountInWords(total, lang)}</span>{' '}
          {lang === 'ta' ? 'மட்டும்.' : 'Only.'}
        </p>
        <p>
          <span className="font-bold">{L('Payment Method', 'செலுத்திய முறை')}:</span>{' '}
          {METHOD_LABELS.map((m, i) => (
            <span key={m.value}>
              {i > 0 && ' / '}
              <span
                className={
                  receipt.method === m.value
                    ? 'rounded bg-[#1E3A8A] px-1 font-bold text-white'
                    : 'text-[#64748B]'
                }
              >
                {lang === 'ta' ? m.ta : m.value}
              </span>
            </span>
          ))}
        </p>
      </div>

      <div className="mt-7 grid grid-cols-3 gap-3 text-center text-[11px] font-bold">
        <div className="border-t border-[#94A3B8] pt-1">
          {L('Member Signature', 'உறுப்பினர் கையொப்பம்')}
        </div>
        <div className="border-t border-[#94A3B8] pt-1">{L('Union Seal', 'சங்க முத்திரை')}</div>
        <div className="border-t border-[#94A3B8] pt-1">
          {L('Treasurer / Secretary Signature', 'பொருளாளர் / செயலாளர் கையொப்பம்')}
        </div>
      </div>
    </div>
  );
};

/** Both copies, identical, with a cut line between: the printable unit. */
export const TwoCopyReceipt: React.FC<{
  receipt: ReceiptModalData;
  settings: UnionSettings;
  lang: Language;
}> = ({ receipt, settings, lang }) => (
  <div className="receipt-sheet space-y-3">
    <ReceiptCopy receipt={receipt} settings={settings} lang={lang} copy="office" />
    <div className="flex items-center gap-2 text-[#64748B]" aria-hidden="true">
      <Scissors className="h-4 w-4" />
      <div className="flex-1 border-t-2 border-dashed border-[#94A3B8]" />
      <Scissors className="h-4 w-4 -scale-x-100" />
    </div>
    <ReceiptCopy receipt={receipt} settings={settings} lang={lang} copy="member" />
  </div>
);

export const ReceiptModal: React.FC<ReceiptModalProps> = ({
  receipt,
  settings,
  lang,
  onClose,
  onNotifyToast,
}) => {
  useEffect(() => {
    if (!receipt) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [receipt, onClose]);

  if (!receipt) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#07377F]/50 p-2 backdrop-blur-[2px] sm:p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="receipt-modal-title"
    >
      <div className="max-h-[94vh] w-full max-w-3xl overflow-y-auto rounded-xl border border-[#E2E8F0] bg-white shadow-2xl">
        <div className="no-print sticky top-0 z-10 flex flex-wrap items-center justify-between gap-2 border-b border-[#E2E8F0] bg-[#F4F7FB] px-3 py-3 sm:px-5">
          <h3 id="receipt-modal-title" className="text-sm font-bold text-[#172554]">
            {lang === 'ta' ? 'சந்தா ரசீது' : 'Subscription Receipt'} · {receipt.receiptNumber}
          </h3>
          <div className="ml-auto flex items-center gap-2">
            <button
              type="button"
              onClick={() => {
                onNotifyToast(
                  lang === 'ta'
                    ? 'அச்சு சாளரத்தில் "Save as PDF" தேர்வு செய்யவும்'
                    : 'Choose "Save as PDF" in the print dialog'
                );
                window.print();
              }}
              className="inline-flex items-center gap-1.5 whitespace-nowrap rounded-lg bg-[#E32636] px-3 py-1.5 text-xs font-semibold text-white hover:bg-[#c51d2b]"
            >
              <Download className="h-3.5 w-3.5" />
              <span>{lang === 'ta' ? 'PDF பதிவிறக்கம்' : 'Download PDF'}</span>
            </button>
            <button
              type="button"
              onClick={() => window.print()}
              className="inline-flex items-center gap-1.5 whitespace-nowrap rounded-lg bg-[#0870E8] px-3 py-1.5 text-xs font-semibold text-white hover:bg-[#065cc2]"
            >
              <Printer className="h-3.5 w-3.5" />
              <span>{lang === 'ta' ? 'ரசீது அச்சிடு' : 'Print Receipt'}</span>
            </button>
            <button
              type="button"
              onClick={onClose}
              aria-label={lang === 'ta' ? 'மூடு' : 'Close'}
              className="rounded-lg border border-[#E2E8F0] bg-white p-1.5 text-slate-500 hover:bg-slate-100"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        </div>

        <div className="print-area p-2 sm:p-5">
          <TwoCopyReceipt receipt={receipt} settings={settings} lang={lang} />
        </div>
      </div>
    </div>
  );
};
