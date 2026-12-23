import React, { useState } from 'react';
import { CreditCard, Edit3, Plus, Receipt, X } from 'lucide-react';
import {
  Language,
  OtherPaymentRecord,
  PaymentMethod,
  ReceiptModalData,
  RoleType,
} from '../../types/union';
import { getT } from '../../i18n/translations';
import { OTHER_PAYMENT_CATEGORY_TA } from '../../data/mockData';
import { formatDisplayDate, formatINR } from '../../utils/calculations';

interface OtherPaymentPageProps {
  lang: Language;
  roleType: RoleType;
  categories: string[];
  records: OtherPaymentRecord[];
  onAddCategory: (cat: string) => void;
  onAddOtherPayment: (rec: {
    category: string;
    description: string;
    amount: number;
    date: string;
    method: PaymentMethod;
    referenceNumber: string;
    remarks: string;
  }) => ReceiptModalData;
  onUpdateOtherPayment: (updated: OtherPaymentRecord) => void;
  onOpenReceipt: (receipt: ReceiptModalData) => void;
}

export const OtherPaymentPage: React.FC<OtherPaymentPageProps> = ({
  lang,
  roleType,
  categories,
  records,
  onAddCategory,
  onAddOtherPayment,
  onUpdateOtherPayment,
  onOpenReceipt,
}) => {
  const catLabel = (c: string) => (lang === 'ta' ? OTHER_PAYMENT_CATEGORY_TA[c] || c : c);
  const t = getT(lang);
  const [category, setCategory] = useState(categories[0] || 'ID Card Re-issue Fee');
  const [description, setDescription] = useState('');
  const [amount, setAmount] = useState('500');
  const [date, setDate] = useState('2026-12-16');
  const [method, setMethod] = useState<PaymentMethod>('Cash');
  const [referenceNumber, setReferenceNumber] = useState('CASH-OTH-1216');
  const [remarks, setRemarks] = useState('');
  const [newCat, setNewCat] = useState('');
  const [editing, setEditing] = useState<OtherPaymentRecord | null>(null);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const num = Number(amount);
    if (!description.trim() || !num || num <= 0) return;

    const receipt = onAddOtherPayment({
      category,
      description: description.trim(),
      amount: num,
      date,
      method,
      referenceNumber: referenceNumber.trim() || `OTH-${Date.now().toString().slice(-4)}`,
      remarks: remarks.trim(),
    });
    setDescription('');
    setRemarks('');
    onOpenReceipt(receipt);
  };

  return (
    <div className="space-y-6">
      <div className="rounded-xl border border-[#E2E8F0] bg-white p-5">
        <h2 className="text-xl font-extrabold text-[#07377F]">{t.otherPayments.title}</h2>
        <p className="mt-0.5 text-xs text-[#64748B] sm:text-sm">{t.otherPayments.subtitle}</p>
      </div>

      <div className="grid grid-cols-1 gap-6 xl:grid-cols-12">
        <div className="space-y-5 xl:col-span-5">
          <form
            onSubmit={handleSubmit}
            className="space-y-4 rounded-xl border border-[#E2E8F0] bg-white p-5"
          >
            <h3 className="flex items-center gap-2 border-b border-[#E2E8F0] pb-2.5 text-sm font-bold text-[#07377F]">
              <CreditCard className="h-4 w-4 text-[#0870E8]" />
              <span>{t.otherPayments.addPayment}</span>
            </h3>

            <div>
              <label className="mb-1 block text-xs font-bold text-[#172554]">
                {t.otherPayments.category}
              </label>
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                className="w-full rounded-lg border border-[#E2E8F0] bg-white px-3 py-2 text-xs font-semibold"
              >
                {categories.map((c) => (
                  <option key={c} value={c}>
                    {catLabel(c)}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="mb-1 block text-xs font-bold text-[#172554]">
                {t.otherPayments.description} <span className="text-[#E32636]">*</span>
              </label>
              <input
                type="text"
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder={lang === 'ta' ? 'கட்டண விவரம் / செலுத்துபவர்' : 'Payment description / payer'}
                className="w-full rounded-lg border border-[#E2E8F0] px-3 py-2 text-xs"
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="mb-1 block text-xs font-bold text-[#172554]">
                  {t.common.amount}
                </label>
                <input
                  type="number"
                  min={1}
                  value={amount}
                  onChange={(e) => setAmount(e.target.value)}
                  className="w-full rounded-lg border border-[#E2E8F0] px-3 py-2 font-mono text-xs font-bold"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-bold text-[#172554]">
                  {t.common.date}
                </label>
                <input
                  type="date"
                  value={date}
                  onChange={(e) => setDate(e.target.value)}
                  className="w-full rounded-lg border border-[#E2E8F0] px-3 py-2 font-mono text-xs"
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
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
            </div>

            <div>
              <label className="mb-1 block text-xs font-bold text-[#172554]">
                {t.common.remarks}
              </label>
              <input
                type="text"
                value={remarks}
                onChange={(e) => setRemarks(e.target.value)}
                className="w-full rounded-lg border border-[#E2E8F0] px-3 py-2 text-xs"
              />
            </div>

            <button
              type="submit"
              className="w-full rounded-lg bg-[#0870E8] px-4 py-2.5 text-sm font-bold text-white hover:bg-[#065cc2]"
            >
              {t.otherPayments.addPayment}
            </button>
          </form>

          {roleType === 'super_admin' && (
            <div className="rounded-xl border border-[#E2E8F0] bg-white p-5">
              <h3 className="mb-3 text-xs font-bold uppercase tracking-wider text-[#07377F]">
                {t.otherPayments.manageCategories}
              </h3>
              <div className="flex gap-2">
                <input
                  type="text"
                  value={newCat}
                  onChange={(e) => setNewCat(e.target.value)}
                  placeholder={t.otherPayments.newCategoryPlaceholder}
                  className="flex-1 rounded-lg border border-[#E2E8F0] px-3 py-2 text-xs"
                />
                <button
                  type="button"
                  onClick={() => {
                    if (newCat.trim()) {
                      onAddCategory(newCat.trim());
                      setNewCat('');
                    }
                  }}
                  className="inline-flex items-center gap-1 rounded-lg bg-[#07377F] px-3 py-2 text-xs font-bold text-white"
                >
                  <Plus className="h-3.5 w-3.5" />
                  <span>{t.common.save}</span>
                </button>
              </div>
              <div className="mt-3 flex flex-wrap gap-1.5 text-xs text-[#64748B]">
                {categories.map((c) => (
                  <span
                    key={c}
                    className="rounded border border-[#E2E8F0] bg-[#F4F7FB] px-2 py-0.5 font-medium text-[#172554]"
                  >
                    {catLabel(c)}
                  </span>
                ))}
              </div>
            </div>
          )}
        </div>

        <div className="overflow-hidden rounded-xl border border-[#E2E8F0] bg-white xl:col-span-7">
          <div className="border-b border-[#E2E8F0] px-5 py-3.5">
            <h3 className="text-sm font-bold text-[#07377F]">{t.otherPayments.title}</h3>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-[#F4F7FB] text-[#64748B]">
                <tr>
                  <th className="px-4 py-3 font-semibold">{t.common.receiptNo}</th>
                  <th className="px-4 py-3 font-semibold">{t.common.date}</th>
                  <th className="px-4 py-3 font-semibold">{t.otherPayments.category}</th>
                  <th className="px-4 py-3 font-semibold">{t.common.method}</th>
                  <th className="px-4 py-3 text-right font-semibold">{t.common.amount}</th>
                  <th className="px-4 py-3 text-right font-semibold">{t.common.actions}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E2E8F0]">
                {records.map((r) => (
                  <tr key={r.id} className="hover:bg-[#F4F7FB]">
                    <td className="px-4 py-3 font-mono font-bold text-[#0870E8]">
                      {r.receiptNumber}
                    </td>
                    <td className="px-4 py-3 font-mono text-[#64748B]">
                      {formatDisplayDate(r.date)}
                    </td>
                    <td className="px-4 py-3">
                      <p className="font-bold text-[#172554]">{catLabel(r.category)}</p>
                      <p className="text-[11px] text-[#64748B]">{r.description}</p>
                    </td>
                    <td className="px-4 py-3">{r.method}</td>
                    <td className="px-4 py-3 text-right font-mono font-bold text-[#078D51] tabular-nums">
                      {formatINR(r.amount)}
                    </td>
                    <td className="px-4 py-3 text-right">
                      <div className="inline-flex gap-1">
                        <button
                          type="button"
                          onClick={() => setEditing(r)}
                          aria-label={`Edit ${r.receiptNumber}`}
                          className="rounded border border-[#E2E8F0] p-1.5 text-[#172554] hover:bg-slate-100"
                        >
                          <Edit3 className="h-3.5 w-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() =>
                            onOpenReceipt({
                              receiptNumber: r.receiptNumber,
                              type: 'other',
                              date: r.date,
                              payerName: r.description,
                              categoryLabel: r.category,
                              amount: r.amount,
                              method: r.method,
                              referenceNumber: r.referenceNumber,
                              remarks: r.remarks,
                            })
                          }
                          className="inline-flex items-center gap-1 rounded bg-[#EFF6FF] px-2.5 py-1 font-bold text-[#0870E8]"
                        >
                          <Receipt className="h-3 w-3" />
                          <span>{t.common.view}</span>
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      {editing && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#07377F]/45 p-4">
          <div className="w-full max-w-md rounded-xl border border-[#E2E8F0] bg-white p-5 shadow-2xl">
            <div className="flex items-center justify-between border-b border-[#E2E8F0] pb-2.5">
              <h3 className="text-sm font-bold text-[#07377F]">
                {t.common.edit} · {editing.receiptNumber}
              </h3>
              <button
                type="button"
                onClick={() => setEditing(null)}
                className="rounded p-1 text-slate-400 hover:bg-slate-100"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <form
              onSubmit={(e) => {
                e.preventDefault();
                onUpdateOtherPayment(editing);
                setEditing(null);
              }}
              className="mt-4 space-y-3 text-xs"
            >
              <div>
                <label className="mb-1 block font-bold">{t.otherPayments.description}</label>
                <input
                  type="text"
                  value={editing.description}
                  onChange={(e) => setEditing({ ...editing, description: e.target.value })}
                  className="w-full rounded-lg border border-[#E2E8F0] px-3 py-2"
                />
              </div>
              <div>
                <label className="mb-1 block font-bold">{t.common.amount}</label>
                <input
                  type="number"
                  value={editing.amount}
                  onChange={(e) =>
                    setEditing({ ...editing, amount: Number(e.target.value) || 0 })
                  }
                  className="w-full rounded-lg border border-[#E2E8F0] px-3 py-2 font-mono font-bold"
                />
              </div>
              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setEditing(null)}
                  className="rounded-lg border border-[#E2E8F0] px-3 py-2 font-bold"
                >
                  {t.common.cancel}
                </button>
                <button
                  type="submit"
                  className="rounded-lg bg-[#0870E8] px-4 py-2 font-bold text-white"
                >
                  {t.common.save}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
