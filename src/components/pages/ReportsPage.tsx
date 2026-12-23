import React, { useMemo, useState } from 'react';
import { Download, FileSpreadsheet, Printer } from 'lucide-react';
import {
  DonationRecord,
  ExpenseRecord,
  Language,
  Member,
  PaymentRecord,
} from '../../types/union';
import { getT } from '../../i18n/translations';
import {
  calculateFinancialSummary,
  formatDisplayDate,
  formatINR,
} from '../../utils/calculations';
import { EXPENSE_CATEGORIES, MONTHLY_CHART_DATA } from '../../data/mockData';
import { DonutChart, GroupedBarChart } from '../common/Charts';
import { StatusBadge } from '../common/StatusBadge';

interface ReportsPageProps {
  lang: Language;
  members: Member[];
  payments: PaymentRecord[];
  donations: DonationRecord[];
  expenses: ExpenseRecord[];
  onNotifyToast: (msg: string) => void;
  onOpenSubscriptionReport: () => void;
}

export const ReportsPage: React.FC<ReportsPageProps> = ({
  lang,
  members,
  payments,
  donations,
  expenses,
  onNotifyToast,
  onOpenSubscriptionReport,
}) => {
  const t = getT(lang);
  const L = (en: string, ta: string) => (lang === 'ta' ? ta : en);
  const [group, setGroup] = useState<'membership' | 'payment' | 'donation' | 'financial'>(
    'financial'
  );
  const [subReport, setSubReport] = useState('default');
  const [dateFrom, setDateFrom] = useState('2026-01-01');
  const [dateTo, setDateTo] = useState('2026-12-31');
  const [statusFilter, setStatusFilter] = useState('ALL');
  const [methodFilter, setMethodFilter] = useState('ALL');

  const summary = useMemo(
    () => calculateFinancialSummary(payments, expenses, '2026-12-16'),
    [payments, expenses]
  );

  const subReportsMap: Record<typeof group, { id: string; label: string }[]> = {
    membership: [
      { id: 'total', label: L('Total Members Report', 'மொத்த உறுப்பினர்கள் அறிக்கை') },
      { id: 'new', label: L('New Member Registration Report', 'புதிய உறுப்பினர் பதிவு அறிக்கை') },
      { id: 'active', label: L('Active Members Report', 'செயலில் உள்ள உறுப்பினர்கள் அறிக்கை') },
      { id: 'inactive', label: L('Inactive Members Report', 'செயலற்ற உறுப்பினர்கள் அறிக்கை') },
      { id: 'removed', label: L('Removed Members Report', 'நீக்கப்பட்ட உறுப்பினர்கள் அறிக்கை') },
      { id: 'occupation', label: L('Occupation-Wise Report', 'தொழில் வாரியான அறிக்கை') },
      { id: 'district', label: L('District-Wise Report', 'மாவட்ட வாரியான அறிக்கை') },
      { id: 'renewal-status', label: L('Membership Renewal Status Report', 'உறுப்பினர் புதுப்பிப்பு நிலை அறிக்கை') },
    ],
    payment: [
      { id: 'reg-col', label: L('Admission Fee Collection Report', 'சேர்க்கைக் கட்டண வசூல் அறிக்கை') },
      { id: 'ren-col', label: L('Annual Subscription Collection Report', 'ஆண்டு சந்தா வசூல் அறிக்கை') },
      { id: 'pending', label: L('Pending Renewal Report', 'நிலுவை புதுப்பிப்பு அறிக்கை') },
      { id: 'history', label: L('Payment Transaction History', 'கட்டணப் பரிவர்த்தனை வரலாறு') },
      { id: 'method', label: L('Payment Method-Wise Report', 'செலுத்தும் முறை வாரியான அறிக்கை') },
    ],
    donation: [
      { id: 'total-don', label: L('Total Donation Report', 'மொத்த நன்கொடை அறிக்கை') },
      { id: 'donor-wise', label: L('Donor-Wise Report', 'நன்கொடையாளர் வாரியான அறிக்கை') },
      { id: 'monthly-don', label: L('Monthly Donation Report', 'மாதாந்திர நன்கொடை அறிக்கை') },
      { id: 'annual-don', label: L('Annual Donation Report', 'ஆண்டு நன்கொடை அறிக்கை') },
    ],
    financial: [
      { id: 'income-vs-exp', label: L('Income vs Expense Report', 'வரவு - செலவு ஒப்பீட்டு அறிக்கை') },
      { id: 'total-inc', label: L('Total Income Report', 'மொத்த வரவு அறிக்கை') },
      { id: 'total-exp', label: L('Total Expense Report', 'மொத்த செலவு அறிக்கை') },
      { id: 'balance', label: L('Available Balance Report', 'இருப்புத் தொகை அறிக்கை') },
      { id: 'exp-cat', label: L('Expense Category-Wise Report', 'செலவு வகை வாரியான அறிக்கை') },
      { id: 'monthly-fin', label: L('Monthly Financial Report', 'மாதாந்திர நிதி அறிக்கை') },
      { id: 'annual-fin', label: L('Annual Financial Report', 'ஆண்டு நிதி அறிக்கை') },
    ],
  };

  const expenseSlices = useMemo(() => {
    const colors = ['#0870E8', '#078D51', '#F59E0B', '#E32636', '#7C3AED', '#0E7490', '#64748B'];
    const map = new Map<string, number>();
    for (const e of expenses) {
      map.set(e.category, (map.get(e.category) || 0) + e.amount);
    }
    return Array.from(map.entries()).map(([label, value], idx) => ({
      label: lang === 'ta' ? EXPENSE_CATEGORIES.find((c) => c.en === label)?.ta || label : label,
      value,
      color: colors[idx % colors.length],
    }));
  }, [expenses, lang]);

  const filteredMembers = useMemo(() => {
    return members.filter((m) => {
      if (statusFilter !== 'ALL' && m.status !== statusFilter) return false;
      if (subReport === 'active' && m.status !== 'Active') return false;
      if (subReport === 'inactive' && m.status !== 'Inactive') return false;
      if (subReport === 'removed' && m.status !== 'Removed') return false;
      if (subReport === 'new' && !m.registrationDate.startsWith('2026-12')) return false;
      return true;
    });
  }, [members, statusFilter, subReport]);

  const filteredPayments = useMemo(() => {
    return payments.filter((p) => {
      if (dateFrom && p.date < dateFrom) return false;
      if (dateTo && p.date > dateTo) return false;
      if (methodFilter !== 'ALL' && p.method !== methodFilter) return false;
      if (subReport === 'reg-col' && p.type !== 'registration') return false;
      if (subReport === 'ren-col' && p.type !== 'renewal') return false;
      return true;
    });
  }, [payments, dateFrom, dateTo, methodFilter, subReport]);

  const handleExport = (format: 'pdf' | 'excel') => {
    onNotifyToast(
      format === 'pdf'
        ? lang === 'ta'
          ? 'அறிக்கை PDF பதிவிறக்கப்பட்டது'
          : 'Report downloaded as PDF'
        : lang === 'ta'
        ? 'அறிக்கை Excel (.xlsx) பதிவிறக்கப்பட்டது'
        : 'Report exported to Excel'
    );
  };

  return (
    <div className="space-y-5">
      {/* Header & Export Actions */}
      <div className="flex flex-col justify-between gap-4 rounded-xl border border-[#E2E8F0] bg-white p-5 lg:flex-row lg:items-center">
        <div>
          <h2 className="text-xl font-extrabold text-[#07377F]">{t.reports.title}</h2>
          <p className="mt-0.5 text-xs text-[#64748B] sm:text-sm">{t.reports.subtitle}</p>
        </div>

        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={onOpenSubscriptionReport}
            className="inline-flex items-center gap-1.5 rounded-lg border border-[#07377F] bg-[#EFF6FF] px-3.5 py-2 text-xs font-bold text-[#07377F] hover:bg-[#07377F] hover:text-white"
          >
            <FileSpreadsheet className="h-3.5 w-3.5" />
            <span>{lang === 'ta' ? 'ஆண்டு சந்தா செலுத்திய விவர அறிக்கை' : 'Annual Subscription Payment Report'}</span>
          </button>
          <button
            type="button"
            onClick={() => handleExport('pdf')}
            className="inline-flex items-center gap-1.5 rounded-lg bg-[#E32636] px-3.5 py-2 text-xs font-bold text-white hover:bg-[#c51d2b]"
          >
            <Download className="h-3.5 w-3.5" />
            <span>{t.common.downloadPdf}</span>
          </button>
          <button
            type="button"
            onClick={() => handleExport('excel')}
            className="inline-flex items-center gap-1.5 rounded-lg bg-[#078D51] px-3.5 py-2 text-xs font-bold text-white hover:bg-[#067242]"
          >
            <FileSpreadsheet className="h-3.5 w-3.5" />
            <span>{t.common.exportExcel}</span>
          </button>
          <button
            type="button"
            onClick={() => window.print()}
            className="inline-flex items-center gap-1.5 rounded-lg bg-[#0870E8] px-3.5 py-2 text-xs font-bold text-white hover:bg-[#065cc2]"
          >
            <Printer className="h-3.5 w-3.5" />
            <span>{t.common.print}</span>
          </button>
        </div>
      </div>

      {/* Category Switcher + Sub-report + Filters */}
      <div className="space-y-4 rounded-xl border border-[#E2E8F0] bg-white p-4">
        <div className="flex flex-wrap gap-1.5">
          {[
            { id: 'financial', label: t.reports.financialReports },
            { id: 'membership', label: t.reports.membershipReports },
            { id: 'payment', label: t.reports.paymentReports },
            { id: 'donation', label: t.reports.donationReports },
          ].map((g) => (
            <button
              key={g.id}
              type="button"
              onClick={() => {
                setGroup(g.id as typeof group);
                setSubReport('default');
              }}
              className={`rounded-lg px-3.5 py-2 text-xs font-bold ${
                group === g.id
                  ? 'bg-[#07377F] text-white'
                  : 'bg-[#F4F7FB] text-[#64748B] hover:text-[#172554]'
              }`}
            >
              {g.label}
            </button>
          ))}
        </div>

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-5">
          <select
            aria-label={t.reports.reportType}
            value={subReport}
            onChange={(e) => setSubReport(e.target.value)}
            className="rounded-lg border border-[#E2E8F0] bg-white px-3 py-2 text-xs font-semibold lg:col-span-2"
          >
            <option value="default">-- {t.reports.reportType} --</option>
            {subReportsMap[group].map((r) => (
              <option key={r.id} value={r.id}>
                {r.label}
              </option>
            ))}
          </select>

          <input
            type="date"
            aria-label={t.common.fromDate}
            value={dateFrom}
            onChange={(e) => setDateFrom(e.target.value)}
            className="rounded-lg border border-[#E2E8F0] px-2.5 py-2 font-mono text-xs"
          />
          <input
            type="date"
            aria-label={t.common.toDate}
            value={dateTo}
            onChange={(e) => setDateTo(e.target.value)}
            className="rounded-lg border border-[#E2E8F0] px-2.5 py-2 font-mono text-xs"
          />

          {group === 'membership' ? (
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="rounded-lg border border-[#E2E8F0] bg-white px-3 py-2 text-xs font-medium"
            >
              <option value="ALL">{lang === 'ta' ? 'அனைத்து நிலைகள்' : 'All Status'}</option>
              <option value="Active">{t.common.active}</option>
              <option value="Inactive">{t.common.inactive}</option>
              <option value="Removed">{t.common.removed}</option>
            </select>
          ) : (
            <select
              value={methodFilter}
              onChange={(e) => setMethodFilter(e.target.value)}
              className="rounded-lg border border-[#E2E8F0] bg-white px-3 py-2 text-xs font-medium"
            >
              <option value="ALL">{lang === 'ta' ? 'அனைத்து முறைகள்' : 'All Methods'}</option>
              <option value="UPI">{t.common.upi}</option>
              <option value="Cash">{t.common.cash}</option>
              <option value="Bank Transfer">{t.common.bankTransfer}</option>
            </select>
          )}
        </div>
      </div>

      {/* Report Charts */}
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
        <div className="rounded-xl border border-[#E2E8F0] bg-white p-5 lg:col-span-7">
          <h3 className="mb-3 text-sm font-bold text-[#07377F]">
            {group === 'membership'
              ? t.dashboard.chartRegGrowth
              : t.dashboard.chartIncomeVsExpense}
          </h3>
          <GroupedBarChart
            data={MONTHLY_CHART_DATA.map((d) => ({
              label: lang === 'ta' ? d.monthTa : d.month,
              primary: group === 'membership' ? d.registrations : d.income,
              secondary: group === 'membership' ? undefined : d.expense,
            }))}
            primaryLabel={
              group === 'membership' ? t.dashboard.newMembers : t.dashboard.totalIncome
            }
            secondaryLabel={group === 'membership' ? undefined : t.dashboard.totalExpenses}
            primaryColor={group === 'membership' ? '#0870E8' : '#078D51'}
            secondaryColor="#E32636"
            isCurrency={group !== 'membership'}
          />
        </div>

        <div className="rounded-xl border border-[#E2E8F0] bg-white p-5 lg:col-span-5">
          <h3 className="mb-4 text-sm font-bold text-[#07377F]">
            {group === 'financial'
              ? L('Expense Category Breakdown', 'செலவு வகை பகுப்பாய்வு')
              : t.dashboard.financialSummary}
          </h3>
          <DonutChart
            slices={expenseSlices}
            centerTitle={t.dashboard.availableBalance}
            centerValue={formatINR(summary.availableBalance)}
            size={145}
          />
        </div>
      </div>

      {/* Report Data Table */}
      <div className="overflow-hidden rounded-xl border border-[#E2E8F0] bg-white">
        <div className="flex items-center justify-between border-b border-[#E2E8F0] px-5 py-3">
          <h3 className="text-sm font-bold text-[#07377F]">
            {subReportsMap[group].find((s) => s.id === subReport)?.label ||
              subReportsMap[group][0].label}
          </h3>
          <button
            type="button"
            onClick={() => handleExport('excel')}
            className="text-xs font-bold text-[#0870E8] hover:underline"
          >
            {t.reports.downloadFiltered}
          </button>
        </div>

        <div className="overflow-x-auto">
          {group === 'membership' ? (
            <table className="w-full text-left text-xs">
              <thead className="bg-[#F4F7FB] text-[#64748B]">
                <tr>
                  <th className="px-4 py-3 font-semibold">{t.members.memberId}</th>
                  <th className="px-4 py-3 font-semibold">{t.members.memberName}</th>
                  <th className="px-4 py-3 font-semibold">{t.members.occupation}</th>
                  <th className="px-4 py-3 font-semibold">{t.members.district}</th>
                  <th className="px-4 py-3 font-semibold">{t.members.joiningDate}</th>
                  <th className="px-4 py-3 font-semibold">{t.common.status}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E2E8F0]">
                {filteredMembers.map((m) => (
                  <tr key={m.id}>
                    <td className="px-4 py-2.5 font-mono font-bold text-[#0870E8]">{m.id}</td>
                    <td className="px-4 py-2.5 font-bold text-[#172554]">
                      {lang === 'ta' ? m.fullNameTa : m.fullName}
                    </td>
                    <td className="px-4 py-2.5">
                      {lang === 'ta' ? m.occupationTa : m.occupation}
                    </td>
                    <td className="px-4 py-2.5">{m.district}</td>
                    <td className="px-4 py-2.5 font-mono">
                      {formatDisplayDate(m.joiningDate)}
                    </td>
                    <td className="px-4 py-2.5">
                      <StatusBadge status={m.status} lang={lang} />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          ) : group === 'donation' ? (
            <table className="w-full text-left text-xs">
              <thead className="bg-[#F4F7FB] text-[#64748B]">
                <tr>
                  <th className="px-4 py-3 font-semibold">{t.common.receiptNo}</th>
                  <th className="px-4 py-3 font-semibold">{t.common.date}</th>
                  <th className="px-4 py-3 font-semibold">{t.donations.donorName}</th>
                  <th className="px-4 py-3 font-semibold">{t.donations.description}</th>
                  <th className="px-4 py-3 text-right font-semibold">{t.common.amount}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E2E8F0]">
                {donations.map((d) => (
                  <tr key={d.id}>
                    <td className="px-4 py-2.5 font-mono font-bold text-[#0870E8]">
                      {d.receiptNumber}
                    </td>
                    <td className="px-4 py-2.5 font-mono">{formatDisplayDate(d.date)}</td>
                    <td className="px-4 py-2.5 font-bold text-[#172554]">{d.donorName}</td>
                    <td className="px-4 py-2.5 text-[#64748B]">{d.description}</td>
                    <td className="px-4 py-2.5 text-right font-mono font-bold text-[#078D51] tabular-nums">
                      {formatINR(d.amount)}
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
                  <th className="px-4 py-3 font-semibold">{t.income.payerName}</th>
                  <th className="px-4 py-3 font-semibold">{t.income.category}</th>
                  <th className="px-4 py-3 font-semibold">{t.common.method}</th>
                  <th className="px-4 py-3 text-right font-semibold">{t.common.amount}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E2E8F0]">
                {filteredPayments.map((p) => (
                  <tr key={p.id}>
                    <td className="px-4 py-2.5 font-mono font-bold text-[#0870E8]">
                      {p.receiptNumber}
                    </td>
                    <td className="px-4 py-2.5 font-mono">{formatDisplayDate(p.date)}</td>
                    <td className="px-4 py-2.5 font-bold text-[#172554]">{p.payerName}</td>
                    <td className="px-4 py-2.5">{p.category}</td>
                    <td className="px-4 py-2.5">{p.method}</td>
                    <td className="px-4 py-2.5 text-right font-mono font-bold text-[#078D51] tabular-nums">
                      {formatINR(p.amount)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      </div>
    </div>
  );
};
