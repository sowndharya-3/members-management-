import React, { useMemo, useState } from 'react';
import { HeartHandshake, Printer, Receipt } from 'lucide-react';
import {
  DonationRecord,
  Language,
  Member,
  PaymentMethod,
  ReceiptModalData,
} from '../../types/union';
import { getT } from '../../i18n/translations';
import { formatDisplayDate, formatINR } from '../../utils/calculations';

interface DonationPageProps {
  lang: Language;
  members: Member[];
  donations: DonationRecord[];
  onAddDonation: (donation: {
    donorName: string;
    donorMobile: string;
    memberId?: string;
    amount: number;
    date: string;
    method: PaymentMethod;
    referenceNumber: string;
    description: string;
    remarks: string;
  }) => ReceiptModalData;
  onOpenReceipt: (receipt: ReceiptModalData) => void;
}

const PRESET_AMOUNTS = [100, 200, 500, 1000];

export const DonationPage: React.FC<DonationPageProps> = ({
  lang,
  members,
  donations,
  onAddDonation,
  onOpenReceipt,
}) => {
  const t = getT(lang);
  const activeMembers = members.filter((m) => m.status !== 'Removed');

  const [donorName, setDonorName] = useState('');
  const [donorMobile, setDonorMobile] = useState('');
  const [linkedMemberId, setLinkedMemberId] = useState('');
  const [selectedPreset, setSelectedPreset] = useState<number | 'custom'>(500);
  const [customAmount, setCustomAmount] = useState('1500');
  const [date, setDate] = useState('2026-12-16');
  const [method, setMethod] = useState<PaymentMethod>('UPI');
  const [referenceNumber, setReferenceNumber] = useState('UPI6351239800');
  const [description, setDescription] = useState('Workers Welfare & Medical Assistance Fund');
  const [remarks, setRemarks] = useState('');
  const [error, setError] = useState('');
  const [reportTab, setReportTab] = useState<'history' | 'donor' | 'daily' | 'monthly' | 'annual'>(
    'history'
  );

  const totalDonations = useMemo(
    () => donations.reduce((sum, d) => sum + d.amount, 0),
    [donations]
  );

  const monthlyTotal = useMemo(
    () =>
      donations
        .filter((d) => d.date.startsWith('2026-12'))
        .reduce((sum, d) => sum + d.amount, 0),
    [donations]
  );

  const handleLinkMember = (id: string) => {
    setLinkedMemberId(id);
    if (id) {
      const m = activeMembers.find((x) => x.id === id);
      if (m) {
        setDonorName(m.fullName);
        setDonorMobile(m.mobileNumber);
      }
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const amount = selectedPreset === 'custom' ? Number(customAmount) : selectedPreset;
    if (!donorName.trim()) {
      setError(lang === 'ta' ? 'நன்கொடையாளர் பெயரை உள்ளிடவும்' : 'Donor name is required');
      return;
    }
    if (!amount || amount <= 0) {
      setError(lang === 'ta' ? 'சரியான தொகையை உள்ளிடவும்' : 'Enter a valid donation amount');
      return;
    }
    setError('');

    const receipt = onAddDonation({
      donorName: donorName.trim(),
      donorMobile: donorMobile.trim() || '9842000000',
      memberId: linkedMemberId || undefined,
      amount,
      date,
      method,
      referenceNumber: referenceNumber.trim() || `DON-${Date.now().toString().slice(-5)}`,
      description: description.trim() || 'Union Welfare Fund',
      remarks: remarks.trim(),
    });

    setDonorName('');
    setDonorMobile('');
    setLinkedMemberId('');
    setRemarks('');
    onOpenReceipt(receipt);
  };

  // Donor-wise aggregation
  const donorWiseSummary = useMemo(() => {
    const map = new Map<string, { name: string; count: number; total: number }>();
    for (const d of donations) {
      const existing = map.get(d.donorName) || { name: d.donorName, count: 0, total: 0 };
      existing.count += 1;
      existing.total += d.amount;
      map.set(d.donorName, existing);
    }
    return Array.from(map.values()).sort((a, b) => b.total - a.total);
  }, [donations]);

  return (
    <div className="space-y-6">
      {/* Header & Summary Cards */}
      <div className="flex flex-col justify-between gap-4 rounded-xl border border-[#E2E8F0] bg-white p-5 sm:flex-row sm:items-center">
        <div>
          <h2 className="text-xl font-extrabold text-[#07377F]">{t.donations.title}</h2>
          <p className="mt-0.5 text-xs text-[#64748B] sm:text-sm">{t.donations.subtitle}</p>
        </div>

        <div className="flex flex-wrap gap-3">
          <div className="rounded-lg border border-[#FED7AA] bg-[#FFF7ED] px-4 py-2">
            <p className="text-[11px] font-semibold text-[#C2410C]">
              {t.dashboard.donationCollections}
            </p>
            <p className="font-mono text-lg font-extrabold text-[#C2410C] tabular-nums">
              {formatINR(totalDonations)}
            </p>
          </div>
          <div className="rounded-lg border border-[#A7F3D0] bg-[#ECFDF5] px-4 py-2">
            <p className="text-[11px] font-semibold text-[#078D51]">Dec 2026</p>
            <p className="font-mono text-lg font-extrabold text-[#078D51] tabular-nums">
              {formatINR(monthlyTotal)}
            </p>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-6 xl:grid-cols-12">
        {/* Donation Entry Form */}
        <form
          onSubmit={handleSubmit}
          className="space-y-4 rounded-xl border border-[#E2E8F0] bg-white p-5 xl:col-span-5"
        >
          <h3 className="flex items-center gap-2 border-b border-[#E2E8F0] pb-2.5 text-sm font-bold text-[#07377F]">
            <HeartHandshake className="h-4 w-4 text-[#C2410C]" />
            <span>{t.donations.entryTitle}</span>
          </h3>

          <div>
            <label className="mb-1 block text-xs font-bold text-[#172554]">
              {t.donations.existingMemberOpt}
            </label>
            <select
              value={linkedMemberId}
              onChange={(e) => handleLinkMember(e.target.value)}
              className="w-full rounded-lg border border-[#E2E8F0] bg-white px-3 py-2 text-xs"
            >
              <option value="">{lang === 'ta' ? '-- வெளி நன்கொடையாளர் / உறுப்பினர் அல்லாதவர் --' : '-- External Donor / Non-Member --'}</option>
              {activeMembers.map((m) => (
                <option key={m.id} value={m.id}>
                  {m.id} — {m.fullName}
                </option>
              ))}
            </select>
          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div>
              <label className="mb-1 block text-xs font-bold text-[#172554]">
                {t.donations.donorName} <span className="text-[#E32636]">*</span>
              </label>
              <input
                type="text"
                value={donorName}
                onChange={(e) => setDonorName(e.target.value)}
                placeholder={lang === 'ta' ? 'நன்கொடையாளர் / நிறுவனப் பெயர்' : 'Donor / Company Name'}
                className="w-full rounded-lg border border-[#E2E8F0] px-3 py-2 text-xs"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-bold text-[#172554]">
                {t.donations.donorMobile}
              </label>
              <input
                type="tel"
                maxLength={10}
                value={donorMobile}
                onChange={(e) => setDonorMobile(e.target.value.replace(/\D/g, ''))}
                placeholder="9876543210"
                className="w-full rounded-lg border border-[#E2E8F0] px-3 py-2 font-mono text-xs"
              />
            </div>
          </div>

          <div>
            <span className="mb-1.5 block text-xs font-bold text-[#172554]">
              {t.donations.donationAmount}
            </span>
            <div className="grid grid-cols-3 gap-2 sm:grid-cols-5">
              {PRESET_AMOUNTS.map((amt) => (
                <button
                  key={amt}
                  type="button"
                  onClick={() => setSelectedPreset(amt)}
                  className={`rounded-lg border py-2 font-mono text-xs font-bold transition-colors ${
                    selectedPreset === amt
                      ? 'border-[#0870E8] bg-[#0870E8] text-white'
                      : 'border-[#E2E8F0] bg-[#F4F7FB] text-[#172554] hover:bg-[#EFF6FF]'
                  }`}
                >
                  ₹{amt}
                </button>
              ))}
              <button
                type="button"
                onClick={() => setSelectedPreset('custom')}
                className={`rounded-lg border py-2 text-xs font-bold transition-colors ${
                  selectedPreset === 'custom'
                    ? 'border-[#0870E8] bg-[#0870E8] text-white'
                    : 'border-[#E2E8F0] bg-[#F4F7FB] text-[#172554]'
                }`}
              >
                {t.donations.customAmount}
              </button>
            </div>
            {selectedPreset === 'custom' && (
              <input
                type="number"
                min={1}
                value={customAmount}
                onChange={(e) => setCustomAmount(e.target.value)}
                placeholder="Enter amount ₹"
                className="mt-2 w-full rounded-lg border border-[#E2E8F0] px-3 py-2 font-mono text-sm font-bold"
              />
            )}
          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div>
              <label className="mb-1 block text-xs font-bold text-[#172554]">
                {t.donations.donationDate}
              </label>
              <input
                type="date"
                value={date}
                onChange={(e) => setDate(e.target.value)}
                className="w-full rounded-lg border border-[#E2E8F0] px-3 py-2 font-mono text-xs"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-bold text-[#172554]">
                {t.common.method}
              </label>
              <select
                value={method}
                onChange={(e) => setMethod(e.target.value as PaymentMethod)}
                className="w-full rounded-lg border border-[#E2E8F0] bg-white px-3 py-2 text-xs font-semibold"
              >
                <option value="UPI">{t.common.upi}</option>
                <option value="Cash">{t.common.cash}</option>
                <option value="Bank Transfer">{t.common.bankTransfer}</option>
              </select>
            </div>
          </div>

          <div>
            <label className="mb-1 block text-xs font-bold text-[#172554]">
              {t.members.refNumber}
            </label>
            <input
              type="text"
              value={referenceNumber}
              onChange={(e) => setReferenceNumber(e.target.value)}
              className="w-full rounded-lg border border-[#E2E8F0] px-3 py-2 font-mono text-xs"
            />
          </div>

          <div>
            <label className="mb-1 block text-xs font-bold text-[#172554]">
              {t.donations.description}
            </label>
            <input
              type="text"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              className="w-full rounded-lg border border-[#E2E8F0] px-3 py-2 text-xs"
            />
          </div>

          <div>
            <label className="mb-1 block text-xs font-bold text-[#172554]">
              {t.common.remarks}
            </label>
            <input
              type="text"
              value={remarks}
              onChange={(e) => setRemarks(e.target.value)}
              placeholder={lang === 'ta' ? 'குறிப்பு (விருப்பம்)' : 'Optional remarks'}
              className="w-full rounded-lg border border-[#E2E8F0] px-3 py-2 text-xs"
            />
          </div>

          {error && (
            <p className="rounded-lg bg-[#FEF2F2] px-3 py-2 text-xs font-semibold text-[#E32636]">
              {error}
            </p>
          )}

          <button
            type="submit"
            className="w-full rounded-lg bg-[#078D51] px-4 py-2.5 text-sm font-bold text-white hover:bg-[#067242]"
          >
            {t.donations.addDonation}
          </button>
        </form>

        {/* Donation History & Reports */}
        <div className="rounded-xl border border-[#E2E8F0] bg-white xl:col-span-7">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#E2E8F0] p-4">
            <div className="flex flex-wrap gap-1.5">
              {[
                { id: 'history', label: t.donations.historyTitle },
                { id: 'donor', label: t.donations.reportDonorWise },
                { id: 'daily', label: t.donations.reportDaily },
                { id: 'monthly', label: t.donations.reportMonthly },
                { id: 'annual', label: t.donations.reportAnnual },
              ].map((tab) => (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setReportTab(tab.id as typeof reportTab)}
                  className={`rounded-lg px-3 py-1.5 text-xs font-bold ${
                    reportTab === tab.id
                      ? 'bg-[#07377F] text-white'
                      : 'bg-[#F4F7FB] text-[#64748B] hover:text-[#172554]'
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>
            <button
              type="button"
              onClick={() => window.print()}
              className="inline-flex items-center gap-1 rounded-lg border border-[#E2E8F0] px-2.5 py-1.5 text-xs font-bold text-[#172554]"
            >
              <Printer className="h-3.5 w-3.5" />
              <span>{t.common.print}</span>
            </button>
          </div>

          <div className="overflow-x-auto">
            {reportTab === 'donor' ? (
              <table className="w-full text-left text-xs">
                <thead className="bg-[#F4F7FB] text-[#64748B]">
                  <tr>
                    <th className="px-4 py-3 font-semibold">{t.common.sNo}</th>
                    <th className="px-4 py-3 font-semibold">{t.donations.donorName}</th>
                    <th className="px-4 py-3 text-right font-semibold">Contributions</th>
                    <th className="px-4 py-3 text-right font-semibold">{t.common.amount}</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#E2E8F0]">
                  {donorWiseSummary.map((row, i) => (
                    <tr key={row.name}>
                      <td className="px-4 py-3 font-mono text-[#64748B]">{i + 1}</td>
                      <td className="px-4 py-3 font-bold text-[#172554]">{row.name}</td>
                      <td className="px-4 py-3 text-right font-mono">{row.count}</td>
                      <td className="px-4 py-3 text-right font-mono font-bold text-[#078D51] tabular-nums">
                        {formatINR(row.total)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            ) : (
              <table className="w-full text-left text-xs">
                <thead className="bg-[#F4F7FB] text-[#64748B]">
                  <tr>
                    <th className="px-4 py-3 font-semibold">{t.common.receiptNo}</th>
                    <th className="px-4 py-3 font-semibold">{t.common.date}</th>
                    <th className="px-4 py-3 font-semibold">{t.donations.donorName}</th>
                    <th className="px-4 py-3 font-semibold">{t.common.method}</th>
                    <th className="px-4 py-3 text-right font-semibold">{t.common.amount}</th>
                    <th className="px-4 py-3 text-right font-semibold">{t.common.actions}</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#E2E8F0]">
                  {donations.map((d) => (
                    <tr key={d.id} className="hover:bg-[#F4F7FB]">
                      <td className="px-4 py-3 font-mono font-bold text-[#0870E8]">
                        {d.receiptNumber}
                      </td>
                      <td className="px-4 py-3 font-mono text-[#64748B]">
                        {formatDisplayDate(d.date)}
                      </td>
                      <td className="px-4 py-3">
                        <p className="font-bold text-[#172554]">{d.donorName}</p>
                        <p className="text-[11px] text-[#64748B]">{d.description}</p>
                      </td>
                      <td className="px-4 py-3 text-[#64748B]">{d.method}</td>
                      <td className="px-4 py-3 text-right font-mono font-bold text-[#078D51] tabular-nums">
                        {formatINR(d.amount)}
                      </td>
                      <td className="px-4 py-3 text-right">
                        <button
                          type="button"
                          onClick={() =>
                            onOpenReceipt({
                              receiptNumber: d.receiptNumber,
                              type: 'donation',
                              date: d.date,
                              memberId: d.memberId,
                              payerName: d.donorName,
                              categoryLabel: d.description,
                              amount: d.amount,
                              method: d.method,
                              referenceNumber: d.referenceNumber,
                              remarks: d.remarks,
                            })
                          }
                          className="inline-flex items-center gap-1 rounded-md bg-[#EFF6FF] px-2.5 py-1 font-bold text-[#0870E8]"
                        >
                          <Receipt className="h-3 w-3" />
                          <span>{t.common.view}</span>
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
