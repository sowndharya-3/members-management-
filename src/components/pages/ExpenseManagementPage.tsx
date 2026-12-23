import React, { useMemo, useState } from 'react';
import {
  Download,
  Edit3,
  FileText,
  PlusCircle,
  Trash2,
  TrendingDown,
  TrendingUp,
  Upload,
  Wallet,
  X,
} from 'lucide-react';
import {
  ExpenseCategory,
  ExpenseRecord,
  Language,
  PaymentMethod,
  PaymentRecord,
  PermissionMatrix,
  RoleType,
} from '../../types/union';
import { getT } from '../../i18n/translations';
import { EXPENSE_CATEGORIES } from '../../data/mockData';
import {
  calculateFinancialSummary,
  formatDisplayDate,
  formatINR,
  hasPermission,
  paginateItems,
} from '../../utils/calculations';
import { ConfirmModal } from '../common/ConfirmModal';
import { Pagination } from '../common/Pagination';

interface ExpenseManagementPageProps {
  lang: Language;
  payments: PaymentRecord[];
  expenses: ExpenseRecord[];
  roleType: RoleType;
  permissions: PermissionMatrix;
  onAddExpense: (exp: Omit<ExpenseRecord, 'id' | 'recordedBy'>) => void;
  onUpdateExpense: (exp: ExpenseRecord) => void;
  onDeleteExpense: (id: string) => void;
  onNotifyToast: (msg: string) => void;
}

export const ExpenseManagementPage: React.FC<ExpenseManagementPageProps> = ({
  lang,
  payments,
  expenses,
  roleType,
  permissions,
  onAddExpense,
  onUpdateExpense,
  onDeleteExpense,
  onNotifyToast,
}) => {
  const t = getT(lang);
  const canAdd = hasPermission(roleType, permissions, 'expenseManagement', 'add');
  const canEdit = hasPermission(roleType, permissions, 'expenseManagement', 'edit');
  const canDelete = hasPermission(roleType, permissions, 'expenseManagement', 'delete');

  const [date, setDate] = useState('2026-12-16');
  const [category, setCategory] = useState<ExpenseCategory>('Office Expenses');
  const [description, setDescription] = useState('');
  const [amount, setAmount] = useState('');
  const [method, setMethod] = useState<PaymentMethod>('Cash');
  const [billFileName, setBillFileName] = useState('');
  const [remarks, setRemarks] = useState('');
  const [formError, setFormError] = useState('');

  // Table Filters
  const [filterCat, setFilterCat] = useState('ALL');
  const [filterFrom, setFilterFrom] = useState('');
  const [filterTo, setFilterTo] = useState('');
  const [page, setPage] = useState(1);
  const pageSize = 7;

  const [editing, setEditing] = useState<ExpenseRecord | null>(null);
  const [deleteTargetId, setDeleteTargetId] = useState<string | null>(null);
  const [billPreview, setBillPreview] = useState<ExpenseRecord | null>(null);

  const summary = useMemo(
    () => calculateFinancialSummary(payments, expenses, '2026-12-16'),
    [payments, expenses]
  );

  const filtered = useMemo(() => {
    return expenses.filter((e) => {
      if (filterCat !== 'ALL' && e.category !== filterCat) return false;
      if (filterFrom && e.date < filterFrom) return false;
      if (filterTo && e.date > filterTo) return false;
      return true;
    });
  }, [expenses, filterCat, filterFrom, filterTo]);

  const { paged, totalPages, currentPage } = useMemo(
    () => paginateItems(filtered, page, pageSize),
    [filtered, page]
  );

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const num = Number(amount);
    if (!description.trim() || !num || num <= 0) {
      setFormError(
        lang === 'ta'
          ? 'விவரம் மற்றும் சரியான தொகையை உள்ளிடவும்'
          : 'Enter expense description and a valid amount'
      );
      return;
    }
    setFormError('');
    onAddExpense({
      date,
      category,
      description: description.trim(),
      amount: num,
      method,
      billFileName: billFileName || undefined,
      billPreviewType: billFileName.toLowerCase().endsWith('.pdf') ? 'pdf' : 'image',
      remarks: remarks.trim(),
    });
    setDescription('');
    setAmount('');
    setBillFileName('');
    setRemarks('');
  };

  const handleExportCsv = () => {
    const header = 'Date,Category,Description,Amount,Payment Method,Bill\n';
    const body = filtered
      .map(
        (e) =>
          `"${e.date}","${e.category}","${e.description.replace(/"/g, '""')}",${e.amount},"${e.method}","${e.billFileName || ''}"`
      )
      .join('\n');
    const blob = new Blob([header + body], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'Union_Expenses_Report.csv';
    a.click();
    URL.revokeObjectURL(url);
    onNotifyToast(lang === 'ta' ? 'செலவு அறிக்கை பதிவிறக்கப்பட்டது' : 'Exported Expense Report');
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-col justify-between gap-3 rounded-xl border border-[#E2E8F0] bg-white p-5 sm:flex-row sm:items-center">
        <div>
          <h2 className="text-xl font-extrabold text-[#07377F]">{t.expenses.title}</h2>
          <p className="mt-0.5 text-xs text-[#64748B] sm:text-sm">{t.expenses.subtitle}</p>
        </div>
        <button
          type="button"
          onClick={handleExportCsv}
          className="inline-flex items-center gap-2 rounded-lg bg-[#078D51] px-4 py-2 text-xs font-bold text-white hover:bg-[#067242]"
        >
          <Download className="h-4 w-4" />
          <span>{t.common.exportExcel}</span>
        </button>
      </div>

      {/* Financial Overview Bar */}
      <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-3">
        <div className="flex items-center justify-between rounded-xl border border-[#078D51] bg-gradient-to-br from-[#078D51] to-[#056D3F] p-4 text-white">
          <div>
            <p className="text-xs font-semibold text-white/90">{t.dashboard.totalIncome}</p>
            <p className="mt-1 font-mono text-2xl font-extrabold tabular-nums">
              {formatINR(summary.totalIncome)}
            </p>
          </div>
          <TrendingUp className="h-8 w-8 text-white/80" />
        </div>

        <div className="flex items-center justify-between rounded-xl border border-[#E32636] bg-gradient-to-br from-[#E32636] to-[#B91C1C] p-4 text-white">
          <div>
            <p className="text-xs font-semibold text-white/90">{t.dashboard.totalExpenses}</p>
            <p className="mt-1 font-mono text-2xl font-extrabold tabular-nums">
              {formatINR(summary.totalExpenses)}
            </p>
          </div>
          <TrendingDown className="h-8 w-8 text-white/80" />
        </div>

        <div className="flex items-center justify-between rounded-xl border border-[#0870E8] bg-gradient-to-br from-[#0870E8] to-[#07377F] p-4 text-white">
          <div>
            <p className="text-xs font-semibold text-white/90">{t.dashboard.availableBalance}</p>
            <p className="mt-1 font-mono text-2xl font-extrabold tabular-nums">
              {formatINR(summary.availableBalance)}
            </p>
          </div>
          <Wallet className="h-8 w-8 text-white/80" />
        </div>
      </div>

      <div className="grid grid-cols-1 gap-6 xl:grid-cols-12">
        {/* Expense Table + Filters */}
        <div className="space-y-4 xl:col-span-8">
          <div className="flex flex-wrap items-center gap-3 rounded-xl border border-[#E2E8F0] bg-white p-4">
            <select
              value={filterCat}
              onChange={(e) => {
                setFilterCat(e.target.value);
                setPage(1);
              }}
              className="rounded-lg border border-[#E2E8F0] bg-white px-3 py-2 text-xs font-medium"
            >
              <option value="ALL">{lang === 'ta' ? 'அனைத்து செலவு வகைகள்' : 'All Expense Categories'}</option>
              {EXPENSE_CATEGORIES.map((c) => (
                <option key={c.en} value={c.en}>
                  {lang === 'ta' ? c.ta : c.en}
                </option>
              ))}
            </select>

            <input
              type="date"
              aria-label={t.common.fromDate}
              value={filterFrom}
              onChange={(e) => setFilterFrom(e.target.value)}
              className="rounded-lg border border-[#E2E8F0] px-2.5 py-2 font-mono text-xs"
            />
            <input
              type="date"
              aria-label={t.common.toDate}
              value={filterTo}
              onChange={(e) => setFilterTo(e.target.value)}
              className="rounded-lg border border-[#E2E8F0] px-2.5 py-2 font-mono text-xs"
            />
            <button
              type="button"
              onClick={() => {
                setFilterCat('ALL');
                setFilterFrom('');
                setFilterTo('');
                setPage(1);
              }}
              className="rounded-lg border border-[#E2E8F0] px-3 py-2 text-xs font-semibold text-[#64748B]"
            >
              {t.common.reset}
            </button>
          </div>

          <div className="overflow-hidden rounded-xl border border-[#E2E8F0] bg-white">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="border-b border-[#E2E8F0] bg-[#F4F7FB] text-[#64748B]">
                  <tr>
                    <th className="px-4 py-3 font-semibold">{t.common.sNo}</th>
                    <th className="px-4 py-3 font-semibold">{t.expenses.expenseDate}</th>
                    <th className="px-4 py-3 font-semibold">{t.expenses.expenseCategory}</th>
                    <th className="px-4 py-3 font-semibold">{t.expenses.expenseDesc}</th>
                    <th className="px-4 py-3 text-right font-semibold">{t.common.amount}</th>
                    <th className="px-4 py-3 font-semibold">{t.common.method}</th>
                    <th className="px-4 py-3 font-semibold">{t.expenses.billAttachment}</th>
                    <th className="px-4 py-3 text-right font-semibold">{t.common.actions}</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#E2E8F0]">
                  {paged.map((exp, idx) => (
                    <tr key={exp.id} className="hover:bg-[#FEF2F2]/35">
                      <td className="px-4 py-3 font-mono text-[#64748B]">
                        {(currentPage - 1) * pageSize + idx + 1}
                      </td>
                      <td className="px-4 py-3 font-mono text-[#172554]">
                        {formatDisplayDate(exp.date)}
                      </td>
                      <td className="px-4 py-3 font-semibold text-[#172554]">{exp.category}</td>
                      <td className="px-4 py-3 text-[#64748B]">{exp.description}</td>
                      <td className="px-4 py-3 text-right font-mono font-bold text-[#E32636] tabular-nums">
                        {formatINR(exp.amount)}
                      </td>
                      <td className="px-4 py-3">{exp.method}</td>
                      <td className="px-4 py-3">
                        {exp.billFileName ? (
                          <button
                            type="button"
                            onClick={() => setBillPreview(exp)}
                            className="inline-flex items-center gap-1 rounded bg-[#EFF6FF] px-2 py-1 text-[11px] font-bold text-[#0870E8]"
                          >
                            <FileText className="h-3 w-3" />
                            <span>{t.common.view}</span>
                          </button>
                        ) : (
                          <span className="text-[#64748B]">—</span>
                        )}
                      </td>
                      <td className="px-4 py-3 text-right">
                        <div className="inline-flex gap-1">
                          {canEdit && (
                            <button
                              type="button"
                              onClick={() => setEditing(exp)}
                              aria-label={`Edit ${exp.description}`}
                              className="rounded border border-[#E2E8F0] p-1.5 text-[#172554] hover:bg-slate-100"
                            >
                              <Edit3 className="h-3.5 w-3.5" />
                            </button>
                          )}
                          {canDelete && (
                            <button
                              type="button"
                              onClick={() => setDeleteTargetId(exp.id)}
                              aria-label={`Delete ${exp.description}`}
                              className="rounded border border-[#FECACA] p-1.5 text-[#E32636] hover:bg-[#FEF2F2]"
                            >
                              <Trash2 className="h-3.5 w-3.5" />
                            </button>
                          )}
                        </div>
                      </td>
                    </tr>
                  ))}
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

        {/* Add Expense Form (matching right-side panel from reference image) */}
        <div className="xl:col-span-4">
          <form
            onSubmit={handleSubmit}
            className="space-y-4 rounded-xl border border-[#E2E8F0] bg-white p-5"
          >
            <h3 className="flex items-center gap-2 border-b border-[#E2E8F0] pb-2.5 text-sm font-bold text-[#07377F]">
              <PlusCircle className="h-4 w-4 text-[#0870E8]" />
              <span>{t.expenses.addExpense}</span>
            </h3>

            {!canAdd && (
              <p className="rounded-lg bg-[#FFF7ED] px-3 py-2 text-xs font-semibold text-[#C2410C]">
                Read-only permission for Expense Entry under current Sub Admin profile.
              </p>
            )}

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="mb-1 block text-xs font-bold text-[#172554]">
                  {t.expenses.expenseDate}
                </label>
                <input
                  type="date"
                  value={date}
                  onChange={(e) => setDate(e.target.value)}
                  className="w-full rounded-lg border border-[#E2E8F0] px-2.5 py-2 font-mono text-xs"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-bold text-[#172554]">
                  {t.expenses.expenseCategory}
                </label>
                <select
                  value={category}
                  onChange={(e) => setCategory(e.target.value as ExpenseCategory)}
                  className="w-full rounded-lg border border-[#E2E8F0] bg-white px-2.5 py-2 text-xs font-semibold"
                >
                  {EXPENSE_CATEGORIES.map((c) => (
                    <option key={c.en} value={c.en}>
                      {lang === 'ta' ? c.ta : c.en}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div>
              <label className="mb-1 block text-xs font-bold text-[#172554]">
                {t.expenses.expenseDesc} <span className="text-[#E32636]">*</span>
              </label>
              <input
                type="text"
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder={lang === 'ta' ? 'செலவு விவரத்தை உள்ளிடவும்' : 'Enter expense description'}
                className="w-full rounded-lg border border-[#E2E8F0] px-3 py-2 text-xs"
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="mb-1 block text-xs font-bold text-[#172554]">
                  {t.common.amount} <span className="text-[#E32636]">*</span>
                </label>
                <input
                  type="number"
                  min={1}
                  value={amount}
                  onChange={(e) => setAmount(e.target.value)}
                  placeholder="2500"
                  className="w-full rounded-lg border border-[#E2E8F0] px-3 py-2 font-mono text-xs font-bold"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-bold text-[#172554]">
                  {t.common.method}
                </label>
                <select
                  value={method}
                  onChange={(e) => setMethod(e.target.value as PaymentMethod)}
                  className="w-full rounded-lg border border-[#E2E8F0] bg-white px-2.5 py-2 text-xs font-semibold"
                >
                  <option value="Cash">{t.common.cash}</option>
                  <option value="UPI">{t.common.upi}</option>
                  <option value="Bank Transfer">{t.common.bankTransfer}</option>
                </select>
              </div>
            </div>

            <div>
              <label className="mb-1 block text-xs font-bold text-[#172554]">
                {t.expenses.billUpload}
              </label>
              <label className="flex cursor-pointer items-center justify-between rounded-lg border border-dashed border-[#CBD5E1] bg-[#F4F7FB] px-3 py-2 text-xs hover:border-[#0870E8]">
                <span className="truncate text-[#64748B]">
                  {billFileName || (lang === 'ta' ? 'பில் PDF / படத்தைத் தேர்வு செய்யவும்' : 'Choose bill PDF / image')}
                </span>
                <Upload className="h-4 w-4 shrink-0 text-[#0870E8]" />
                <input
                  type="file"
                  accept=".pdf,image/*"
                  onChange={(e) => {
                    const f = e.target.files?.[0];
                    if (f) setBillFileName(f.name);
                  }}
                  className="hidden"
                />
              </label>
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

            {formError && (
              <p className="rounded-lg bg-[#FEF2F2] px-3 py-2 text-xs font-semibold text-[#E32636]">
                {formError}
              </p>
            )}

            <button
              type="submit"
              disabled={!canAdd}
              className="w-full rounded-lg bg-[#0870E8] px-4 py-2.5 text-sm font-bold text-white hover:bg-[#065cc2] disabled:cursor-not-allowed disabled:opacity-50"
            >
              {t.expenses.saveExpense}
            </button>
          </form>
        </div>
      </div>

      {/* Edit Expense Modal */}
      {editing && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#07377F]/45 p-4">
          <div className="w-full max-w-md rounded-xl border border-[#E2E8F0] bg-white p-5 shadow-2xl">
            <div className="flex items-center justify-between border-b border-[#E2E8F0] pb-2.5">
              <h3 className="text-sm font-bold text-[#07377F]">{t.common.edit}</h3>
              <button
                type="button"
                onClick={() => setEditing(null)}
                className="rounded p-1 text-slate-400"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <form
              onSubmit={(e) => {
                e.preventDefault();
                onUpdateExpense(editing);
                setEditing(null);
              }}
              className="mt-4 space-y-3 text-xs"
            >
              <div>
                <label className="mb-1 block font-bold">{t.expenses.expenseDesc}</label>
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

      {/* Mock Bill Preview Modal */}
      {billPreview && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#07377F]/45 p-4">
          <div className="w-full max-w-md rounded-xl border border-[#E2E8F0] bg-white p-5 shadow-2xl">
            <div className="flex items-center justify-between border-b border-[#E2E8F0] pb-2.5">
              <h3 className="text-sm font-bold text-[#07377F]">{billPreview.billFileName}</h3>
              <button
                type="button"
                onClick={() => setBillPreview(null)}
                className="rounded p-1 text-slate-400"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <div className="mt-4 rounded-xl border border-dashed border-[#CBD5E1] bg-[#F4F7FB] p-6 text-center text-xs">
              <FileText className="mx-auto h-10 w-10 text-[#0870E8]" />
              <p className="mt-2 font-bold text-[#172554]">{billPreview.description}</p>
              <p className="mt-1 font-mono text-base font-extrabold text-[#E32636]">
                {formatINR(billPreview.amount)}
              </p>
              <p className="mt-1 text-[#64748B]">
                {formatDisplayDate(billPreview.date)} · {billPreview.method}
              </p>
            </div>
          </div>
        </div>
      )}

      <ConfirmModal
        open={Boolean(deleteTargetId)}
        title={t.common.delete}
        message={t.expenses.confirmDelete}
        variant="danger"
        lang={lang}
        onConfirm={() => {
          if (deleteTargetId) onDeleteExpense(deleteTargetId);
          setDeleteTargetId(null);
        }}
        onCancel={() => setDeleteTargetId(null)}
      />
    </div>
  );
};
