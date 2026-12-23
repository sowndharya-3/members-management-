import React, { useMemo, useState } from 'react';
import {
  AlertTriangle,
  ArrowUpRight,
  Calendar,
  HeartHandshake,
  IndianRupee,
  RefreshCw,
  Search,
  TrendingDown,
  TrendingUp,
  UserCheck,
  UserMinus,
  UserPlus,
  Users,
  UserX,
  Wallet,
} from 'lucide-react';
import {
  ActivityLog,
  DonationRecord,
  ExpenseRecord,
  Language,
  Member,
  ModuleId,
  PaymentRecord,
} from '../../types/union';
import { getT, valueLabel } from '../../i18n/translations';
import {
  calculateFinancialSummary,
  formatDisplayDate,
  formatINR,
} from '../../utils/calculations';
import { MONTHLY_CHART_DATA } from '../../data/mockData';
import { DonutChart, GroupedBarChart } from '../common/Charts';
import { StatusBadge } from '../common/StatusBadge';

interface DashboardPageProps {
  lang: Language;
  members: Member[];
  payments: PaymentRecord[];
  donations: DonationRecord[];
  expenses: ExpenseRecord[];
  activityLogs: ActivityLog[];
  onNavigate: (module: ModuleId) => void;
  onSelectMemberProfile: (memberId: string) => void;
}

export const DashboardPage: React.FC<DashboardPageProps> = ({
  lang,
  members,
  payments,
  donations,
  expenses,
  activityLogs,
  onNavigate,
  onSelectMemberProfile,
}) => {
  const t = getT(lang);
  const L = (en: string, ta: string) => (lang === 'ta' ? ta : en);
  const [dateFrom, setDateFrom] = useState('2026-01-01');
  const [dateTo, setDateTo] = useState('2026-12-31');
  const [searchQuery, setSearchQuery] = useState('');

  const filteredPayments = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return payments.filter((p) => {
      if (dateFrom && p.date < dateFrom) return false;
      if (dateTo && p.date > dateTo) return false;
      if (q && !`${p.payerName} ${p.memberId || ''} ${p.receiptNumber}`.toLowerCase().includes(q)) {
        return false;
      }
      return true;
    });
  }, [payments, dateFrom, dateTo, searchQuery]);

  const filteredExpenses = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return expenses.filter((e) => {
      if (dateFrom && e.date < dateFrom) return false;
      if (dateTo && e.date > dateTo) return false;
      if (q && !`${e.description} ${e.category}`.toLowerCase().includes(q)) {
        return false;
      }
      return true;
    });
  }, [expenses, dateFrom, dateTo, searchQuery]);

  const summary = useMemo(
    () => calculateFinancialSummary(filteredPayments, filteredExpenses, '2026-12-16'),
    [filteredPayments, filteredExpenses]
  );

  const memberCounts = useMemo(() => {
    const total = members.length;
    const active = members.filter((m) => m.status === 'Active').length;
    const inactive = members.filter((m) => m.status === 'Inactive').length;
    const removed = members.filter((m) => m.status === 'Removed').length;
    const newMonth = members.filter(
      (m) => m.status !== 'Removed' && m.registrationDate.startsWith('2026-12')
    ).length;
    const pendingRenewals = members.filter(
      (m) =>
        m.status !== 'Removed' &&
        (m.paymentStatus === 'Pending' || m.paymentStatus === 'Expired')
    ).length;
    return { total, active, inactive, removed, newMonth, pendingRenewals };
  }, [members]);

  // Payment method distribution
  const paymentMethodSlices = useMemo(() => {
    const upi = filteredPayments
      .filter((p) => p.method === 'UPI')
      .reduce((s, p) => s + p.amount, 0);
    const cash = filteredPayments
      .filter((p) => p.method === 'Cash')
      .reduce((s, p) => s + p.amount, 0);
    const bank = filteredPayments
      .filter((p) => p.method === 'Bank Transfer')
      .reduce((s, p) => s + p.amount, 0);
    return [
      { label: t.common.upi, value: upi, color: '#0870E8' },
      { label: t.common.cash, value: cash, color: '#078D51' },
      { label: t.common.bankTransfer, value: bank, color: '#F59E0B' },
    ];
  }, [filteredPayments, t]);

  const kpiCards = [
    {
      label: t.dashboard.totalMembers,
      value: String(memberCounts.total),
      sub: L('All registered members', 'அனைத்துப் பதிவு உறுப்பினர்கள்'),
      icon: Users,
      tone: 'navy',
      target: 'member-list' as ModuleId,
    },
    {
      label: t.dashboard.activeMembers,
      value: String(memberCounts.active),
      sub: `${memberCounts.total ? Math.round((memberCounts.active / memberCounts.total) * 1000) / 10 : 0}% ${L('Active', 'செயலில்')}`,
      icon: UserCheck,
      tone: 'green',
      target: 'member-list' as ModuleId,
    },
    {
      label: t.dashboard.inactiveMembers,
      value: String(memberCounts.inactive),
      sub: L('Follow-up needed', 'பின்தொடர்தல் தேவை'),
      icon: UserX,
      tone: 'slate',
      target: 'member-list' as ModuleId,
    },
    {
      label: t.dashboard.removedMembers,
      value: String(memberCounts.removed),
      sub: L('Archived safely', 'பாதுகாப்பாகக் காப்பகப்படுத்தப்பட்டது'),
      icon: UserMinus,
      tone: 'red',
      target: 'removed-members' as ModuleId,
    },
    {
      label: t.dashboard.newMembers,
      value: String(memberCounts.newMonth),
      sub: L('This month', 'இந்த மாதம்'),
      icon: UserPlus,
      tone: 'blue',
      target: 'new-member' as ModuleId,
    },
    {
      label: t.dashboard.pendingRenewals,
      value: String(memberCounts.pendingRenewals),
      sub: L('Due / Overdue', 'நிலுவை / காலாவதி'),
      icon: AlertTriangle,
      tone: 'orange',
      target: 'pending-renewals' as ModuleId,
    },
    {
      label: t.dashboard.membershipCollections,
      value: formatINR(summary.membershipCollections),
      sub: L('Admission Fees', 'சேர்க்கைக் கட்டணம்'),
      icon: IndianRupee,
      tone: 'blue',
      target: 'income' as ModuleId,
    },
    {
      label: t.dashboard.renewalCollections,
      value: formatINR(summary.renewalCollections),
      sub: L('Annual Subscription', 'ஆண்டு சந்தா'),
      icon: RefreshCw,
      tone: 'blue',
      target: 'renewal' as ModuleId,
    },
    {
      label: t.dashboard.donationCollections,
      value: formatINR(summary.donationCollections),
      sub: L('Welfare Fund', 'நலநிதி'),
      icon: HeartHandshake,
      tone: 'orange',
      target: 'donations' as ModuleId,
    },
    {
      label: t.dashboard.totalIncome,
      value: formatINR(summary.totalIncome),
      sub: L('All Receipts', 'அனைத்து ரசீதுகள்'),
      icon: TrendingUp,
      tone: 'green-solid',
      target: 'income' as ModuleId,
    },
    {
      label: t.dashboard.totalExpenses,
      value: formatINR(summary.totalExpenses),
      sub: L('Verified Bills', 'சரிபார்க்கப்பட்ட பில்கள்'),
      icon: TrendingDown,
      tone: 'red-solid',
      target: 'expenses' as ModuleId,
    },
    {
      label: t.dashboard.availableBalance,
      value: formatINR(summary.availableBalance),
      sub: lang === 'ta' ? 'மொத்த வரவு − செலவு' : 'Total Income − Expenses',
      icon: Wallet,
      tone: 'blue-solid',
      target: 'reports' as ModuleId,
    },
  ];

  const getToneClass = (tone: string) => {
    switch (tone) {
      case 'green-solid':
        return 'bg-gradient-to-br from-[#078D51] to-[#056D3F] text-white border-[#078D51]';
      case 'red-solid':
        return 'bg-gradient-to-br from-[#E32636] to-[#B91C1C] text-white border-[#E32636]';
      case 'blue-solid':
        return 'bg-gradient-to-br from-[#0870E8] to-[#07377F] text-white border-[#0870E8]';
      default:
        return 'bg-white text-[#172554] border-[#E2E8F0] hover:border-[#0870E8]/40';
    }
  };

  const getIconBadgeClass = (tone: string) => {
    switch (tone) {
      case 'green-solid':
      case 'red-solid':
      case 'blue-solid':
        return 'bg-white/20 text-white';
      case 'green':
        return 'bg-[#ECFDF5] text-[#078D51]';
      case 'red':
        return 'bg-[#FEF2F2] text-[#E32636]';
      case 'orange':
        return 'bg-[#FFF7ED] text-[#C2410C]';
      case 'blue':
        return 'bg-[#EFF6FF] text-[#0870E8]';
      case 'navy':
        return 'bg-[#07377F]/10 text-[#07377F]';
      default:
        return 'bg-slate-100 text-slate-600';
    }
  };

  return (
    <div className="space-y-6">
      {/* Page Title & Date/Search Filter Bar */}
      <div className="flex flex-col gap-4 rounded-xl border border-[#E2E8F0] bg-white p-4 sm:p-5 lg:flex-row lg:items-center lg:justify-between">
        <div>
          <h2 className="text-xl font-extrabold text-[#07377F] sm:text-2xl">
            {t.dashboard.title}
          </h2>
          <p className="mt-0.5 text-xs font-medium text-[#64748B] sm:text-sm">
            {t.dashboard.subtitle}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <div className="relative">
            <Search className="pointer-events-none absolute top-1/2 left-2.5 h-4 w-4 -translate-y-1/2 text-[#64748B]" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder={t.common.searchPlaceholder}
              aria-label={t.common.searchPlaceholder}
              className="w-48 rounded-lg border border-[#E2E8F0] bg-[#F4F7FB] py-2 pr-3 pl-8 text-xs text-[#172554] focus:border-[#0870E8] focus:bg-white focus:outline-none sm:w-56"
            />
          </div>

          <div className="flex items-center gap-1.5 rounded-lg border border-[#E2E8F0] bg-[#F4F7FB] px-2.5 py-1.5 text-xs">
            <Calendar className="h-3.5 w-3.5 text-[#0870E8]" aria-hidden="true" />
            <input
              type="date"
              value={dateFrom}
              onChange={(e) => setDateFrom(e.target.value)}
              aria-label={t.common.fromDate}
              className="bg-transparent font-mono text-xs text-[#172554] focus:outline-none"
            />
            <span className="text-[#64748B]">–</span>
            <input
              type="date"
              value={dateTo}
              onChange={(e) => setDateTo(e.target.value)}
              aria-label={t.common.toDate}
              className="bg-transparent font-mono text-xs text-[#172554] focus:outline-none"
            />
          </div>

          <button
            type="button"
            onClick={() => {
              setDateFrom('2026-01-01');
              setDateTo('2026-12-31');
              setSearchQuery('');
            }}
            className="rounded-lg border border-[#E2E8F0] bg-white px-3 py-2 text-xs font-semibold text-[#172554] hover:bg-slate-50"
          >
            {t.common.reset}
          </button>
        </div>
      </div>

      {/* 12 Top Statistics Cards */}
      <section aria-label="Key Statistics" className="grid grid-cols-1 gap-3.5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
        {kpiCards.map((card) => {
          const Icon = card.icon;
          const isSolid = card.tone.endsWith('-solid');
          return (
            <button
              key={card.label}
              type="button"
              onClick={() => onNavigate(card.target)}
              className={`group flex items-start justify-between rounded-xl border p-4 text-left transition-all ${getToneClass(
                card.tone
              )}`}
            >
              <div className="min-w-0 flex-1 pr-2">
                <p
                  className={`text-xs font-semibold leading-snug ${
                    isSolid ? 'text-white/90' : 'text-[#64748B]'
                  }`}
                >
                  {card.label}
                </p>
                <p className="mt-1.5 font-mono text-2xl font-extrabold tracking-tight tabular-nums">
                  {card.value}
                </p>
                <p
                  className={`mt-1 text-[11px] font-medium leading-snug ${
                    isSolid ? 'text-white/85' : 'text-[#64748B]'
                  }`}
                >
                  {card.sub}
                </p>
              </div>
              <div className="flex flex-col items-end gap-2">
                <div
                  className={`flex h-10 w-10 items-center justify-center rounded-lg ${getIconBadgeClass(
                    card.tone
                  )}`}
                >
                  <Icon className="h-5 w-5" />
                </div>
                <ArrowUpRight
                  className={`h-3.5 w-3.5 opacity-0 transition-opacity group-hover:opacity-100 ${
                    isSolid ? 'text-white' : 'text-[#0870E8]'
                  }`}
                />
              </div>
            </button>
          );
        })}
      </section>

      {/* Primary Charts Row: Income vs Expense + Income vs Expense Donut + Payment Methods */}
      <section className="grid grid-cols-1 gap-4 xl:grid-cols-12">
        <div className="rounded-xl border border-[#E2E8F0] bg-white p-5 xl:col-span-6">
          <div className="mb-3 flex items-center justify-between">
            <h3 className="text-sm font-bold text-[#07377F]">
              {t.dashboard.chartIncomeVsExpense}
            </h3>
            <span className="font-mono text-xs font-semibold text-[#078D51] tabular-nums">
              {formatINR(summary.availableBalance)}
            </span>
          </div>
          <GroupedBarChart
            data={MONTHLY_CHART_DATA.map((d) => ({
              label: lang === 'ta' ? d.monthTa : d.month,
              primary: d.income,
              secondary: d.expense,
            }))}
            primaryLabel={t.dashboard.totalIncome}
            secondaryLabel={t.dashboard.totalExpenses}
            primaryColor="#078D51"
            secondaryColor="#E32636"
          />
        </div>

        <div className="rounded-xl border border-[#E2E8F0] bg-white p-5 xl:col-span-3">
          <h3 className="mb-4 text-sm font-bold text-[#07377F]">
            {t.dashboard.financialSummary}
          </h3>
          <DonutChart
            slices={[
              { label: t.dashboard.totalIncome, value: summary.totalIncome, color: '#078D51' },
              { label: t.dashboard.totalExpenses, value: summary.totalExpenses, color: '#E32636' },
            ]}
            centerTitle={t.dashboard.availableBalance}
            centerValue={formatINR(summary.availableBalance)}
            size={136}
          />
        </div>

        <div className="rounded-xl border border-[#E2E8F0] bg-white p-5 xl:col-span-3">
          <h3 className="mb-4 text-sm font-bold text-[#07377F]">
            {t.dashboard.chartPaymentMethods}
          </h3>
          <DonutChart
            slices={paymentMethodSlices}
            centerTitle={t.dashboard.totalIncome}
            centerValue={formatINR(summary.totalIncome)}
            size={136}
          />
        </div>
      </section>

      {/* Secondary Charts Row: Member Growth, Monthly Collection, Annual Renewal, Donation & Status */}
      <section className="grid grid-cols-1 gap-4 md:grid-cols-2">
        <div className="rounded-xl border border-[#E2E8F0] bg-white p-5">
          <h3 className="mb-2 text-sm font-bold text-[#07377F]">
            {t.dashboard.chartRegGrowth}
          </h3>
          <GroupedBarChart
            data={MONTHLY_CHART_DATA.map((d) => ({
              label: lang === 'ta' ? d.monthTa : d.month,
              primary: d.registrations,
            }))}
            primaryLabel={t.dashboard.newMembers}
            primaryColor="#0870E8"
            isCurrency={false}
            height={190}
          />
        </div>

        <div className="rounded-xl border border-[#E2E8F0] bg-white p-5">
          <h3 className="mb-2 text-sm font-bold text-[#07377F]">
            {t.dashboard.chartMonthlyCollection} &amp; {t.dashboard.chartAnnualRenewal}
          </h3>
          <GroupedBarChart
            data={MONTHLY_CHART_DATA.map((d) => ({
              label: lang === 'ta' ? d.monthTa : d.month,
              primary: d.regAmount,
              secondary: d.renewals,
            }))}
            primaryLabel={t.dashboard.membershipCollections}
            secondaryLabel={t.dashboard.renewalCollections}
            primaryColor="#07377F"
            secondaryColor="#0870E8"
            height={190}
          />
        </div>

        <div className="rounded-xl border border-[#E2E8F0] bg-white p-5">
          <h3 className="mb-2 text-sm font-bold text-[#07377F]">
            {t.dashboard.chartDonationStats}
          </h3>
          <GroupedBarChart
            data={MONTHLY_CHART_DATA.map((d) => ({
              label: lang === 'ta' ? d.monthTa : d.month,
              primary: d.donations,
            }))}
            primaryLabel={t.dashboard.donationCollections}
            primaryColor="#F59E0B"
            height={190}
          />
        </div>

        <div className="rounded-xl border border-[#E2E8F0] bg-white p-5">
          <h3 className="mb-4 text-sm font-bold text-[#07377F]">
            {t.dashboard.chartMemberStatus}
          </h3>
          <DonutChart
            slices={[
              { label: t.common.active, value: memberCounts.active, color: '#078D51' },
              { label: t.common.inactive, value: memberCounts.inactive, color: '#64748B' },
              { label: t.common.removed, value: memberCounts.removed, color: '#E32636' },
            ]}
            centerTitle={t.dashboard.totalMembers}
            centerValue={String(memberCounts.total)}
            isCurrency={false}
            size={150}
          />
        </div>
      </section>

      {/* Recent Activity Tables: Registrations, Payments, Donations, Expenses */}
      <section className="grid grid-cols-1 gap-4 xl:grid-cols-2">
        {/* Recent Member Registrations */}
        <div className="rounded-xl border border-[#E2E8F0] bg-white">
          <div className="flex items-center justify-between border-b border-[#E2E8F0] px-5 py-3.5">
            <h3 className="text-sm font-bold text-[#07377F]">
              {t.dashboard.recentRegistrations}
            </h3>
            <button
              type="button"
              onClick={() => onNavigate('member-list')}
              className="rounded-md bg-[#EFF6FF] px-2.5 py-1 text-xs font-bold text-[#0870E8] hover:bg-[#0870E8] hover:text-white"
            >
              {t.common.viewAll}
            </button>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-[#F4F7FB] text-[#64748B]">
                <tr>
                  <th className="px-4 py-2.5 font-semibold">{t.members.memberId}</th>
                  <th className="px-4 py-2.5 font-semibold">{t.members.memberName}</th>
                  <th className="px-4 py-2.5 font-semibold">{t.members.occupation}</th>
                  <th className="px-4 py-2.5 font-semibold">{t.common.date}</th>
                  <th className="px-4 py-2.5 font-semibold">{t.common.status}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E2E8F0]">
                {members
                  .filter((m) => m.status !== 'Removed')
                  .slice(-5)
                  .reverse()
                  .map((m) => (
                    <tr
                      key={m.id}
                      onClick={() => onSelectMemberProfile(m.id)}
                      className="cursor-pointer hover:bg-[#EFF6FF]/60"
                    >
                      <td className="px-4 py-2.5 font-mono font-bold text-[#0870E8]">{m.id}</td>
                      <td className="px-4 py-2.5 font-semibold text-[#172554]">
                        {lang === 'ta' ? m.fullNameTa : m.fullName}
                      </td>
                      <td className="px-4 py-2.5 text-[#64748B]">
                        {lang === 'ta' ? m.occupationTa : m.occupation}
                      </td>
                      <td className="px-4 py-2.5 font-mono text-[#64748B] tabular-nums">
                        {formatDisplayDate(m.registrationDate)}
                      </td>
                      <td className="px-4 py-2.5">
                        <StatusBadge status={m.status} lang={lang} />
                      </td>
                    </tr>
                  ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Recent Payment Transactions */}
        <div className="rounded-xl border border-[#E2E8F0] bg-white">
          <div className="flex items-center justify-between border-b border-[#E2E8F0] px-5 py-3.5">
            <h3 className="text-sm font-bold text-[#07377F]">
              {t.dashboard.recentPayments}
            </h3>
            <button
              type="button"
              onClick={() => onNavigate('income')}
              className="rounded-md bg-[#ECFDF5] px-2.5 py-1 text-xs font-bold text-[#078D51] hover:bg-[#078D51] hover:text-white"
            >
              {t.common.viewAll}
            </button>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-[#F4F7FB] text-[#64748B]">
                <tr>
                  <th className="px-4 py-2.5 font-semibold">{t.common.date}</th>
                  <th className="px-4 py-2.5 font-semibold">{t.income.payerName}</th>
                  <th className="px-4 py-2.5 font-semibold">{t.income.category}</th>
                  <th className="px-4 py-2.5 text-right font-semibold">{t.common.amount}</th>
                  <th className="px-4 py-2.5 font-semibold">{t.common.receiptNo}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E2E8F0]">
                {filteredPayments.slice(0, 5).map((p) => (
                  <tr key={p.id} className="hover:bg-[#F4F7FB]">
                    <td className="px-4 py-2.5 font-mono text-[#64748B] tabular-nums">
                      {formatDisplayDate(p.date)}
                    </td>
                    <td className="px-4 py-2.5 font-semibold text-[#172554]">
                      {lang === 'ta' && p.payerNameTa ? p.payerNameTa : p.payerName}
                    </td>
                    <td className="px-4 py-2.5 text-[#64748B]">{p.category}</td>
                    <td className="px-4 py-2.5 text-right font-mono font-bold text-[#078D51] tabular-nums">
                      {formatINR(p.amount)}
                    </td>
                    <td className="px-4 py-2.5 font-mono text-[11px] text-[#0870E8]">
                      {p.receiptNumber}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Recent Donations */}
        <div className="rounded-xl border border-[#E2E8F0] bg-white">
          <div className="flex items-center justify-between border-b border-[#E2E8F0] px-5 py-3.5">
            <h3 className="text-sm font-bold text-[#07377F]">
              {t.dashboard.recentDonations}
            </h3>
            <button
              type="button"
              onClick={() => onNavigate('donations')}
              className="rounded-md bg-[#FFF7ED] px-2.5 py-1 text-xs font-bold text-[#C2410C] hover:bg-[#C2410C] hover:text-white"
            >
              {t.common.viewAll}
            </button>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-[#F4F7FB] text-[#64748B]">
                <tr>
                  <th className="px-4 py-2.5 font-semibold">{t.common.date}</th>
                  <th className="px-4 py-2.5 font-semibold">{t.donations.donorName}</th>
                  <th className="px-4 py-2.5 font-semibold">{t.donations.description}</th>
                  <th className="px-4 py-2.5 text-right font-semibold">{t.common.amount}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E2E8F0]">
                {donations.slice(0, 4).map((d) => (
                  <tr key={d.id} className="hover:bg-[#F4F7FB]">
                    <td className="px-4 py-2.5 font-mono text-[#64748B] tabular-nums">
                      {formatDisplayDate(d.date)}
                    </td>
                    <td className="px-4 py-2.5 font-semibold text-[#172554]">{d.donorName}</td>
                    <td className="px-4 py-2.5 text-[#64748B]">{d.description}</td>
                    <td className="px-4 py-2.5 text-right font-mono font-bold text-[#078D51] tabular-nums">
                      {formatINR(d.amount)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Recent Expenses */}
        <div className="rounded-xl border border-[#E2E8F0] bg-white">
          <div className="flex items-center justify-between border-b border-[#E2E8F0] px-5 py-3.5">
            <h3 className="text-sm font-bold text-[#07377F]">
              {t.dashboard.recentExpenses}
            </h3>
            <button
              type="button"
              onClick={() => onNavigate('expenses')}
              className="rounded-md bg-[#FEF2F2] px-2.5 py-1 text-xs font-bold text-[#E32636] hover:bg-[#E32636] hover:text-white"
            >
              {t.common.viewAll}
            </button>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-[#F4F7FB] text-[#64748B]">
                <tr>
                  <th className="px-4 py-2.5 font-semibold">{t.common.date}</th>
                  <th className="px-4 py-2.5 font-semibold">{t.expenses.expenseCategory}</th>
                  <th className="px-4 py-2.5 font-semibold">{t.expenses.expenseDesc}</th>
                  <th className="px-4 py-2.5 text-right font-semibold">{t.common.amount}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E2E8F0]">
                {filteredExpenses.slice(0, 4).map((e) => (
                  <tr key={e.id} className="hover:bg-[#F4F7FB]">
                    <td className="px-4 py-2.5 font-mono text-[#64748B] tabular-nums">
                      {formatDisplayDate(e.date)}
                    </td>
                    <td className="px-4 py-2.5 font-semibold text-[#172554]">{e.category}</td>
                    <td className="px-4 py-2.5 text-[#64748B]">{e.description}</td>
                    <td className="px-4 py-2.5 text-right font-mono font-bold text-[#E32636] tabular-nums">
                      {formatINR(e.amount)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </section>

      {/* Recent Administrative Activities */}
      <section className="rounded-xl border border-[#E2E8F0] bg-white">
        <div className="flex items-center justify-between border-b border-[#E2E8F0] px-5 py-3.5">
          <h3 className="text-sm font-bold text-[#07377F]">
            {t.dashboard.recentActivities}
          </h3>
          <button
            type="button"
            onClick={() => onNavigate('admin-management')}
            className="text-xs font-bold text-[#0870E8] hover:underline"
          >
            {t.common.viewAll}
          </button>
        </div>
        <div className="divide-y divide-[#E2E8F0]">
          {activityLogs.slice(0, 5).map((log) => (
            <div
              key={log.id}
              className="flex flex-col justify-between gap-1 px-5 py-3 text-xs sm:flex-row sm:items-center"
            >
              <div>
                <p className="font-semibold text-[#172554]">
                  {lang === 'ta' ? log.actionTa : log.actionEn}
                </p>
                <p className="mt-0.5 text-[11px] text-[#64748B]">
                  {log.actor} · {valueLabel(log.actorRole, lang)} · {valueLabel(log.module, lang)}
                </p>
              </div>
              <span className="font-mono text-[11px] text-[#64748B] tabular-nums">
                {log.timestamp}
              </span>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
};
