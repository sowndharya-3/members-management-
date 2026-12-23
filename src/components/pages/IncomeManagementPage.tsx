import React, { useMemo, useState } from 'react';
import { Receipt, Search, TrendingUp } from 'lucide-react';
import {
  ExpenseRecord,
  Language,
  PaymentRecord,
  ReceiptModalData,
} from '../../types/union';
import { getT } from '../../i18n/translations';
import {
  calculateFinancialSummary,
  formatDisplayDate,
  formatINR,
  paginateItems,
} from '../../utils/calculations';
import { Pagination } from '../common/Pagination';

interface IncomeManagementPageProps {
  lang: Language;
  payments: PaymentRecord[];
  expenses: ExpenseRecord[];
  onOpenReceipt: (receipt: ReceiptModalData) => void;
}

export const IncomeManagementPage: React.FC<IncomeManagementPageProps> = ({
  lang,
  payments,
  expenses,
  onOpenReceipt,
}) => {
  const t = getT(lang);
  const [dateFrom, setDateFrom] = useState('');
  const [dateTo, setDateTo] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('ALL');
  const [methodFilter, setMethodFilter] = useState('ALL');
  const [memberQuery, setMemberQuery] = useState('');
  const [page, setPage] = useState(1);
  const pageSize = 8;

  const summary = useMemo(
    () => calculateFinancialSummary(payments, expenses, '2026-12-16'),
    [payments, expenses]
  );

  const filtered = useMemo(() => {
    const q = memberQuery.trim().toLowerCase();
    return payments.filter((p) => {
      if (dateFrom && p.date < dateFrom) return false;
      if (dateTo && p.date > dateTo) return false;
      if (categoryFilter !== 'ALL' && p.category !== categoryFilter) return false;
      if (methodFilter !== 'ALL' && p.method !== methodFilter) return false;
      if (
        q &&
        !`${p.payerName} ${p.memberId || ''} ${p.receiptNumber}`
          .toLowerCase()
          .includes(q)
      ) {
        return false;
      }
      return true;
    });
  }, [payments, dateFrom, dateTo, categoryFilter, methodFilter, memberQuery]);

  const { paged, totalPages, currentPage } = useMemo(
    () => paginateItems(filtered, page, pageSize),
    [filtered, page]
  );

  const kpis = [
    { label: t.income.totalIncome, value: formatINR(summary.totalIncome) },
    { label: t.income.todayIncome, value: formatINR(summary.todayIncome) },
    { label: t.income.monthlyIncome, value: formatINR(summary.monthlyIncome) },
    { label: t.income.annualIncome, value: formatINR(summary.annualIncome) },
  ];

  return (
    <div className="space-y-5">
      <div className="rounded-xl border border-[#E2E8F0] bg-white p-5">
        <h2 className="text-xl font-extrabold text-[#07377F]">{t.income.title}</h2>
        <p className="mt-0.5 text-xs text-[#64748B] sm:text-sm">{t.income.subtitle}</p>
      </div>

      {/* 4 Income Dashboard KPIs */}
      <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2 lg:grid-cols-4">
        {kpis.map((k, idx) => (
          <div
            key={k.label}
            className={`flex items-center justify-between rounded-xl border p-4 ${
              idx === 0
                ? 'border-[#078D51] bg-gradient-to-br from-[#078D51] to-[#056D3F] text-white'
                : 'border-[#E2E8F0] bg-white text-[#172554]'
            }`}
          >
            <div>
              <p
                className={`text-xs font-semibold ${
                  idx === 0 ? 'text-white/90' : 'text-[#64748B]'
                }`}
              >
                {k.label}
              </p>
              <p className="mt-1 font-mono text-2xl font-extrabold tabular-nums">{k.value}</p>
            </div>
            <div
              className={`flex h-10 w-10 items-center justify-center rounded-lg ${
                idx === 0 ? 'bg-white/20 text-white' : 'bg-[#ECFDF5] text-[#078D51]'
              }`}
            >
              <TrendingUp className="h-5 w-5" />
            </div>
          </div>
        ))}
      </div>

      {/* Filters */}
      <div className="grid grid-cols-1 gap-3 rounded-xl border border-[#E2E8F0] bg-white p-4 sm:grid-cols-2 lg:grid-cols-6">
        <div className="relative lg:col-span-2">
          <Search className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-[#64748B]" />
          <input
            type="text"
            value={memberQuery}
            onChange={(e) => {
              setMemberQuery(e.target.value);
              setPage(1);
            }}
            placeholder={t.common.searchPlaceholder}
            className="w-full rounded-lg border border-[#E2E8F0] bg-[#F4F7FB] py-2 pr-3 pl-9 text-xs"
          />
        </div>

        <select
          value={categoryFilter}
          onChange={(e) => {
            setCategoryFilter(e.target.value);
            setPage(1);
          }}
          className="rounded-lg border border-[#E2E8F0] bg-white px-3 py-2 text-xs font-medium"
        >
          <option value="ALL">{lang === 'ta' ? 'அனைத்து வகைகள்' : 'All Categories'}</option>
          <option value="Admission Fee">{lang === 'ta' ? 'சேர்க்கைக் கட்டணம்' : 'Admission Fee'}</option>
          <option value="Annual Subscription">{lang === 'ta' ? 'ஆண்டு சந்தா' : 'Annual Subscription'}</option>
          <option value="Donation">{lang === 'ta' ? 'நன்கொடை' : 'Donation'}</option>
          <option value="Other Payment">{lang === 'ta' ? 'மற்ற கட்டணம்' : 'Other Payment'}</option>
        </select>

        <select
          value={methodFilter}
          onChange={(e) => {
            setMethodFilter(e.target.value);
            setPage(1);
          }}
          className="rounded-lg border border-[#E2E8F0] bg-white px-3 py-2 text-xs font-medium"
        >
          <option value="ALL">{lang === 'ta' ? 'அனைத்து முறைகள்' : 'All Methods'}</option>
          <option value="UPI">{t.common.upi}</option>
          <option value="Cash">{t.common.cash}</option>
          <option value="Bank Transfer">{t.common.bankTransfer}</option>
        </select>

        <input
          type="date"
          aria-label={t.common.fromDate}
          value={dateFrom}
          onChange={(e) => {
            setDateFrom(e.target.value);
            setPage(1);
          }}
          className="rounded-lg border border-[#E2E8F0] px-2.5 py-2 font-mono text-xs"
        />

        <div className="flex items-center gap-2">
          <input
            type="date"
            aria-label={t.common.toDate}
            value={dateTo}
            onChange={(e) => {
              setDateTo(e.target.value);
              setPage(1);
            }}
            className="w-full rounded-lg border border-[#E2E8F0] px-2.5 py-2 font-mono text-xs"
          />
          <button
            type="button"
            onClick={() => {
              setDateFrom('');
              setDateTo('');
              setCategoryFilter('ALL');
              setMethodFilter('ALL');
              setMemberQuery('');
              setPage(1);
            }}
            className="shrink-0 rounded-lg border border-[#E2E8F0] px-2.5 py-2 text-xs font-semibold text-[#64748B]"
          >
            {t.common.reset}
          </button>
        </div>
      </div>

      {/* Income Ledger Table */}
      <div className="overflow-hidden rounded-xl border border-[#E2E8F0] bg-white">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="border-b border-[#E2E8F0] bg-[#F4F7FB] text-[#64748B]">
              <tr>
                <th className="px-4 py-3 font-semibold">{t.income.transactionId}</th>
                <th className="px-4 py-3 font-semibold">{t.common.date}</th>
                <th className="px-4 py-3 font-semibold">{t.income.payerName}</th>
                <th className="px-4 py-3 font-semibold">{t.income.category}</th>
                <th className="px-4 py-3 text-right font-semibold">{t.common.amount}</th>
                <th className="px-4 py-3 font-semibold">{t.common.method}</th>
                <th className="px-4 py-3 font-semibold">{t.common.receiptNo}</th>
                <th className="px-4 py-3 text-right font-semibold">{t.common.actions}</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E2E8F0]">
              {paged.length === 0 ? (
                <tr>
                  <td colSpan={8} className="px-4 py-10 text-center text-[#64748B]">
                    {t.common.noRecords}
                  </td>
                </tr>
              ) : (
                paged.map((p) => (
                  <tr key={p.id} className="hover:bg-[#ECFDF5]/40">
                    <td className="px-4 py-3 font-mono text-[#64748B]">{p.id.toUpperCase()}</td>
                    <td className="px-4 py-3 font-mono text-[#172554]">
                      {formatDisplayDate(p.date)}
                    </td>
                    <td className="px-4 py-3">
                      <p className="font-bold text-[#172554]">
                        {lang === 'ta' && p.payerNameTa ? p.payerNameTa : p.payerName}
                      </p>
                      {p.memberId && (
                        <p className="font-mono text-[11px] text-[#0870E8]">{p.memberId}</p>
                      )}
                    </td>
                    <td className="px-4 py-3 text-[#64748B]">{p.category}</td>
                    <td className="px-4 py-3 text-right font-mono font-bold text-[#078D51] tabular-nums">
                      {formatINR(p.amount)}
                    </td>
                    <td className="px-4 py-3 text-[#172554]">{p.method}</td>
                    <td className="px-4 py-3 font-mono font-semibold text-[#0870E8]">
                      {p.receiptNumber}
                    </td>
                    <td className="px-4 py-3 text-right">
                      <button
                        type="button"
                        onClick={() =>
                          onOpenReceipt({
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
                          })
                        }
                        className="inline-flex items-center gap-1 rounded-md bg-[#EFF6FF] px-2.5 py-1 font-bold text-[#0870E8]"
                      >
                        <Receipt className="h-3 w-3" />
                        <span>{t.common.view}</span>
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
        <Pagination
          currentPage={currentPage}
          totalPages={totalPages}
          totalRecords={filtered.length}
          pageSize={pageSize}
          lang={lang}
          onPageChange={setPage}
        />
      </div>
    </div>
  );
};
