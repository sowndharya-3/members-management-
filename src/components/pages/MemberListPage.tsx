import React, { useMemo, useState } from 'react';
import {
  Download,
  Edit3,
  Eye,
  IdCard,
  Search,
  UserPlus,
  X,
} from 'lucide-react';
import { Language, Member, Occupation, PermissionMatrix, RoleType } from '../../types/union';
import { getT } from '../../i18n/translations';
import { DISTRICTS } from '../../data/mockData';
import {
  filterMembers,
  formatDisplayDate,
  hasPermission,
  paginateItems,
} from '../../utils/calculations';
import { StatusBadge } from '../common/StatusBadge';
import { Pagination } from '../common/Pagination';

interface MemberListPageProps {
  lang: Language;
  members: Member[];
  occupations: Occupation[];
  roleType: RoleType;
  permissions: PermissionMatrix;
  onViewProfile: (memberId: string) => void;
  onOpenIdCard: (memberId: string) => void;
  onUpdateMember: (updated: Member) => void;
  onNavigateNewMember: () => void;
  onNotifyToast: (msg: string) => void;
}

export const MemberListPage: React.FC<MemberListPageProps> = ({
  lang,
  members,
  occupations,
  roleType,
  permissions,
  onViewProfile,
  onOpenIdCard,
  onUpdateMember,
  onNavigateNewMember,
  onNotifyToast,
}) => {
  const t = getT(lang);
  const [query, setQuery] = useState('');
  const [districtFilter, setDistrictFilter] = useState('ALL');
  const [statusFilter, setStatusFilter] = useState('ALL');
  const [paymentFilter, setPaymentFilter] = useState('ALL');
  const [dateFrom, setDateFrom] = useState('');
  const [dateTo, setDateTo] = useState('');
  const [page, setPage] = useState(1);
  const pageSize = 8;

  const [editingMember, setEditingMember] = useState<Member | null>(null);
  const [editError, setEditError] = useState('');
  const L = (en: string, ta: string) => (lang === 'ta' ? ta : en);

  const canEdit = hasPermission(roleType, permissions, 'memberProfileEdit', 'edit');
  const canAdd = hasPermission(roleType, permissions, 'memberRegistration', 'add');

  const activeDirectory = useMemo(
    () => members.filter((m) => m.status !== 'Removed'),
    [members]
  );

  const filtered = useMemo(
    () =>
      filterMembers(activeDirectory, {
        query,
        district: districtFilter,
        status: statusFilter,
        paymentStatus: paymentFilter,
        dateFrom,
        dateTo,
      }),
    [activeDirectory, query, districtFilter, statusFilter, paymentFilter, dateFrom, dateTo]
  );

  const { paged, totalPages, currentPage } = useMemo(
    () => paginateItems(filtered, page, pageSize),
    [filtered, page]
  );

  const handleDownloadMemberDetails = (m: Member) => {
    const csvContent = [
      'Membership ID,Full Name,Mobile,Occupation,District,Joining Date,Status,Payment Status',
      `"${m.id}","${m.fullName}","${m.mobileNumber}","${m.occupation}","${m.district}","${m.joiningDate}","${m.status}","${m.paymentStatus}"`,
    ].join('\n');
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${m.id}_${m.fullName.replace(/\s+/g, '_')}.csv`;
    a.click();
    URL.revokeObjectURL(url);
    onNotifyToast(
      lang === 'ta'
        ? `${m.id} உறுப்பினர் விவரம் பதிவிறக்கப்பட்டது`
        : `Downloaded details for ${m.id}`
    );
  };

  return (
    <div className="space-y-5">
      {/* Header */}
      <div className="flex flex-col justify-between gap-4 rounded-xl border border-[#E2E8F0] bg-white p-5 sm:flex-row sm:items-center">
        <div>
          <h2 className="text-xl font-extrabold text-[#07377F]">{t.members.listTitle}</h2>
          <p className="mt-0.5 text-xs text-[#64748B] sm:text-sm">{t.members.listSubtitle}</p>
        </div>

        {canAdd && (
          <button
            type="button"
            onClick={onNavigateNewMember}
            className="inline-flex items-center gap-2 rounded-lg bg-[#0870E8] px-4 py-2.5 text-xs font-bold text-white hover:bg-[#065cc2]"
          >
            <UserPlus className="h-4 w-4" />
            <span>{t.nav.newMember}</span>
          </button>
        )}
      </div>

      {/* Search & Filter Panel */}
      <div className="grid grid-cols-1 gap-3 rounded-xl border border-[#E2E8F0] bg-white p-4 sm:grid-cols-2 lg:grid-cols-6">
        <div className="relative lg:col-span-2">
          <Search className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-[#64748B]" />
          <input
            type="text"
            value={query}
            onChange={(e) => {
              setQuery(e.target.value);
              setPage(1);
            }}
            placeholder={t.common.searchPlaceholder}
            aria-label={t.common.searchPlaceholder}
            className="w-full rounded-lg border border-[#E2E8F0] bg-[#F4F7FB] py-2 pr-3 pl-9 text-xs text-[#172554] focus:border-[#0870E8] focus:bg-white focus:outline-none"
          />
        </div>

        <select
          aria-label={t.members.district}
          value={districtFilter}
          onChange={(e) => {
            setDistrictFilter(e.target.value);
            setPage(1);
          }}
          className="rounded-lg border border-[#E2E8F0] bg-white px-3 py-2 text-xs font-medium text-[#172554]"
        >
          <option value="ALL">{lang === 'ta' ? 'அனைத்து மாவட்டங்கள்' : 'All Districts'}</option>
          {DISTRICTS.map((d) => (
            <option key={d} value={d}>
              {d}
            </option>
          ))}
        </select>

        <select
          aria-label={t.members.memberStatus}
          value={statusFilter}
          onChange={(e) => {
            setStatusFilter(e.target.value);
            setPage(1);
          }}
          className="rounded-lg border border-[#E2E8F0] bg-white px-3 py-2 text-xs font-medium text-[#172554]"
        >
          <option value="ALL">{lang === 'ta' ? 'அனைத்து நிலைகள்' : 'All Status'}</option>
          <option value="Active">{t.common.active}</option>
          <option value="Inactive">{t.common.inactive}</option>
        </select>

        <select
          aria-label={t.members.paymentStatus}
          value={paymentFilter}
          onChange={(e) => {
            setPaymentFilter(e.target.value);
            setPage(1);
          }}
          className="rounded-lg border border-[#E2E8F0] bg-white px-3 py-2 text-xs font-medium text-[#172554]"
        >
          <option value="ALL">{lang === 'ta' ? 'அனைத்து கட்டண நிலைகள்' : 'All Payment Status'}</option>
          <option value="Paid">{t.common.paid}</option>
          <option value="Pending">{t.common.pending}</option>
          <option value="Upcoming">{t.common.upcoming}</option>
          <option value="Expired">{t.common.expired}</option>
        </select>

        <div className="flex items-center gap-2">
          <input
            type="date"
            aria-label={t.common.fromDate}
            value={dateFrom}
            onChange={(e) => {
              setDateFrom(e.target.value);
              setPage(1);
            }}
            className="w-full rounded-lg border border-[#E2E8F0] px-2 py-2 font-mono text-[11px]"
          />
          <button
            type="button"
            onClick={() => {
              setQuery('');
              setDistrictFilter('ALL');
              setStatusFilter('ALL');
              setPaymentFilter('ALL');
              setDateFrom('');
              setDateTo('');
              setPage(1);
            }}
            className="shrink-0 rounded-lg border border-[#E2E8F0] px-3 py-2 text-xs font-semibold text-[#64748B] hover:bg-slate-50"
          >
            {t.common.reset}
          </button>
        </div>
      </div>

      {/* Desktop Table */}
      <div className="overflow-hidden rounded-xl border border-[#E2E8F0] bg-white">
        <div className="hidden overflow-x-auto md:block">
          <table className="w-full text-left text-xs">
            <thead className="border-b border-[#E2E8F0] bg-[#F4F7FB] text-[#64748B]">
              <tr>
                <th className="px-4 py-3 font-semibold">{t.common.sNo}</th>
                <th className="px-4 py-3 font-semibold">{t.members.memberId}</th>
                <th className="px-4 py-3 font-semibold">{t.members.memberName}</th>
                <th className="px-4 py-3 font-semibold">{t.members.occupation}</th>
                <th className="px-4 py-3 font-semibold">{t.members.mobile}</th>
                <th className="px-4 py-3 font-semibold">{t.members.district}</th>
                <th className="px-4 py-3 font-semibold">{t.members.joiningDate}</th>
                <th className="px-4 py-3 font-semibold">{t.members.paymentStatus}</th>
                <th className="px-4 py-3 font-semibold">{t.common.status}</th>
                <th className="px-4 py-3 text-right font-semibold">{t.common.actions}</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E2E8F0]">
              {paged.length === 0 ? (
                <tr>
                  <td colSpan={10} className="px-4 py-10 text-center text-sm text-[#64748B]">
                    {t.common.noRecords}
                  </td>
                </tr>
              ) : (
                paged.map((m, idx) => (
                  <tr key={m.id} className="hover:bg-[#EFF6FF]/45">
                    <td className="px-4 py-3 font-mono text-[#64748B] tabular-nums">
                      {(currentPage - 1) * pageSize + idx + 1}
                    </td>
                    <td className="px-4 py-3 font-mono font-bold text-[#0870E8]">{m.id}</td>
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-2.5">
                        <img
                          src={m.photoUrl}
                          alt={m.fullName}
                          className="h-8 w-8 rounded-lg object-cover"
                        />
                        <div>
                          <p className="font-bold text-[#172554]">
                            {lang === 'ta' ? m.fullNameTa : m.fullName}
                          </p>
                          <p className="text-[11px] text-[#64748B]">
                            {lang === 'ta' ? m.fullName : m.fullNameTa}
                          </p>
                        </div>
                      </div>
                    </td>
                    <td className="px-4 py-3 text-[#172554]">
                      {lang === 'ta' ? m.occupationTa : m.occupation}
                    </td>
                    <td className="px-4 py-3 font-mono text-[#172554] tabular-nums">
                      {m.mobileNumber}
                    </td>
                    <td className="px-4 py-3 text-[#64748B]">{m.district}</td>
                    <td className="px-4 py-3 font-mono text-[#64748B] tabular-nums">
                      {formatDisplayDate(m.joiningDate)}
                    </td>
                    <td className="px-4 py-3">
                      <StatusBadge status={m.paymentStatus} lang={lang} />
                    </td>
                    <td className="px-4 py-3">
                      <StatusBadge status={m.status} lang={lang} />
                    </td>
                    <td className="px-4 py-3 text-right">
                      <div className="inline-flex items-center justify-end gap-1">
                        <button
                          type="button"
                          onClick={() => onViewProfile(m.id)}
                          title={t.members.viewProfile}
                          aria-label={`${t.members.viewProfile} ${m.id}`}
                          className="rounded-md border border-[#E2E8F0] p-1.5 text-[#0870E8] hover:bg-[#EFF6FF]"
                        >
                          <Eye className="h-3.5 w-3.5" />
                        </button>
                        {canEdit && (
                          <button
                            type="button"
                            onClick={() => setEditingMember(m)}
                            title={t.members.editMember}
                            aria-label={`${t.members.editMember} ${m.id}`}
                            className="rounded-md border border-[#E2E8F0] p-1.5 text-[#172554] hover:bg-slate-100"
                          >
                            <Edit3 className="h-3.5 w-3.5" />
                          </button>
                        )}
                        <button
                          type="button"
                          onClick={() => onOpenIdCard(m.id)}
                          title={t.members.generateIdCard}
                          aria-label={`${t.members.generateIdCard} ${m.id}`}
                          className="rounded-md border border-[#E2E8F0] p-1.5 text-[#078D51] hover:bg-[#ECFDF5]"
                        >
                          <IdCard className="h-3.5 w-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => handleDownloadMemberDetails(m)}
                          title={t.members.downloadDetails}
                          aria-label={`${t.members.downloadDetails} ${m.id}`}
                          className="rounded-md border border-[#E2E8F0] p-1.5 text-[#64748B] hover:bg-slate-100"
                        >
                          <Download className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        {/* Mobile Card List */}
        <div className="divide-y divide-[#E2E8F0] md:hidden">
          {paged.map((m) => (
            <div key={m.id} className="space-y-3 p-4">
              <div className="flex items-start justify-between gap-3">
                <div className="flex items-center gap-3">
                  <img
                    src={m.photoUrl}
                    alt={m.fullName}
                    className="h-11 w-11 rounded-lg object-cover"
                  />
                  <div>
                    <span className="font-mono text-xs font-bold text-[#0870E8]">{m.id}</span>
                    <h3 className="text-sm font-bold text-[#172554]">
                      {lang === 'ta' ? m.fullNameTa : m.fullName}
                    </h3>
                    <p className="text-xs text-[#64748B]">
                      {lang === 'ta' ? m.occupationTa : m.occupation} · {m.district}
                    </p>
                  </div>
                </div>
                <StatusBadge status={m.paymentStatus} lang={lang} />
              </div>
              <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                <span className="font-mono text-[#172554]">{m.mobileNumber}</span>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => onViewProfile(m.id)}
                    className="rounded-lg bg-[#EFF6FF] px-3 py-1.5 font-bold text-[#0870E8]"
                  >
                    {t.members.viewProfile}
                  </button>
                  <button
                    type="button"
                    onClick={() => onOpenIdCard(m.id)}
                    className="rounded-lg bg-[#ECFDF5] px-3 py-1.5 font-bold text-[#078D51]"
                  >
                    ID Card
                  </button>
                </div>
              </div>
            </div>
          ))}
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

      {/* Edit Member Modal */}
      {editingMember && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#07377F]/45 p-4 backdrop-blur-[2px]"
          role="dialog"
          aria-modal="true"
        >
          <div className="max-h-[90vh] w-full max-w-xl overflow-y-auto rounded-xl border border-[#E2E8F0] bg-white p-6 shadow-2xl">
            <div className="flex items-center justify-between border-b border-[#E2E8F0] pb-3">
              <h3 className="text-base font-bold text-[#07377F]">
                {t.members.editMember} · {editingMember.id}
              </h3>
              <button
                type="button"
                onClick={() => { setEditingMember(null); setEditError(''); }}
                className="rounded-lg p-1 text-slate-400 hover:bg-slate-100"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <form
              onSubmit={(e) => {
                e.preventDefault();
                const m = editingMember;
                const problem = !m.fullName.trim()
                  ? L('Full name is required', 'முழுப் பெயர் கட்டாயம்')
                  : !/^\d{10}$/.test(m.mobileNumber)
                    ? L('Enter a 10-digit mobile number', '10 இலக்க கைபேசி எண்ணை உள்ளிடவும்')
                    : m.postalCode && !/^\d{6}$/.test(m.postalCode)
                      ? L('Enter a 6-digit PIN code', '6 இலக்க அஞ்சல் குறியீடு')
                      : m.aadhaarNumber && !/^\d{12}$/.test(m.aadhaarNumber.replace(/\s/g, ''))
                        ? L('Aadhaar number must be 12 digits', 'ஆதார் எண் 12 இலக்கங்கள் இருக்க வேண்டும்')
                        : '';
                setEditError(problem);
                if (problem) return;
                onUpdateMember(m);
                setEditingMember(null);
              }}
              className="mt-4 grid grid-cols-1 gap-3 text-xs sm:grid-cols-2"
            >
              <div>
                <label className="mb-1 block font-bold text-[#172554]">
                  {t.members.fullName}
                </label>
                <input
                  type="text"
                  value={editingMember.fullName}
                  onChange={(e) =>
                    setEditingMember({ ...editingMember, fullName: e.target.value })
                  }
                  className="w-full rounded-lg border border-[#E2E8F0] px-3 py-2 text-sm"
                />
              </div>
              <div>
                <label className="mb-1 block font-bold text-[#172554]">
                  {t.members.fullNameTa}
                </label>
                <input
                  type="text"
                  value={editingMember.fullNameTa}
                  onChange={(e) =>
                    setEditingMember({ ...editingMember, fullNameTa: e.target.value })
                  }
                  className="w-full rounded-lg border border-[#E2E8F0] px-3 py-2 text-sm"
                />
              </div>
              <div>
                <label className="mb-1 block font-bold text-[#172554]">
                  {t.members.mobile}
                </label>
                <input
                  type="text"
                  value={editingMember.mobileNumber}
                  onChange={(e) =>
                    setEditingMember({ ...editingMember, mobileNumber: e.target.value })
                  }
                  className="w-full rounded-lg border border-[#E2E8F0] px-3 py-2 font-mono text-sm"
                />
              </div>
              <div>
                <label className="mb-1 block font-bold text-[#172554]">
                  {t.members.occupation}
                </label>
                <select
                  value={editingMember.occupation}
                  onChange={(e) => {
                    const occ = occupations.find((o) => o.en === e.target.value);
                    setEditingMember({
                      ...editingMember,
                      occupation: e.target.value,
                      occupationTa: occ ? occ.ta : editingMember.occupationTa,
                    });
                  }}
                  className="w-full rounded-lg border border-[#E2E8F0] bg-white px-3 py-2 text-sm"
                >
                  {(occupations.some((o) => o.en === editingMember.occupation)
                    ? occupations
                    : [{ en: editingMember.occupation, ta: editingMember.occupationTa }, ...occupations]
                  ).map((o) => (
                    <option key={o.en} value={o.en}>
                      {o.en} ({o.ta})
                    </option>
                  ))}
                </select>
              </div>
              <div className="sm:col-span-2">
                <label className="mb-1 block font-bold text-[#172554]">
                  {t.members.address}
                </label>
                <input
                  type="text"
                  value={editingMember.address}
                  onChange={(e) =>
                    setEditingMember({ ...editingMember, address: e.target.value })
                  }
                  className="w-full rounded-lg border border-[#E2E8F0] px-3 py-2 text-sm"
                />
              </div>
              {(
                [
                  ['village', L('Village / Ward', 'கிராமம் / வார்டு')],
                  ['panchayat', L('Panchayat', 'ஊராட்சி')],
                  ['taluk', L('Taluk', 'வட்டம்')],
                  ['postalCode', L('PIN Code', 'அஞ்சல் குறியீடு')],
                  ['aadhaarNumber', L('Aadhaar Number', 'ஆதார் எண்')],
                  ['nomineeName', L('Nominee Name', 'வாரிசுதாரர் பெயர்')],
                  ['nomineeRelation', L('Relationship with Member', 'உறுப்பினருடன் உறவு')],
                ] as const
              ).map(([key, label]) => (
                <div key={key}>
                  <label className="mb-1 block font-bold text-[#172554]">{label}</label>
                  <input
                    type="text"
                    value={editingMember[key] || ''}
                    onChange={(e) => setEditingMember({ ...editingMember, [key]: e.target.value })}
                    className="w-full rounded-lg border border-[#E2E8F0] px-3 py-2 text-sm"
                  />
                </div>
              ))}
              <div>
                <label className="mb-1 block font-bold text-[#172554]">
                  {t.members.district}
                </label>
                <select
                  value={editingMember.district}
                  onChange={(e) =>
                    setEditingMember({ ...editingMember, district: e.target.value })
                  }
                  className="w-full rounded-lg border border-[#E2E8F0] bg-white px-3 py-2 text-sm"
                >
                  {DISTRICTS.map((d) => (
                    <option key={d} value={d}>
                      {d}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="mb-1 block font-bold text-[#172554]">
                  {t.members.memberStatus}
                </label>
                <select
                  value={editingMember.status}
                  onChange={(e) =>
                    setEditingMember({
                      ...editingMember,
                      status: e.target.value as 'Active' | 'Inactive',
                    })
                  }
                  className="w-full rounded-lg border border-[#E2E8F0] bg-white px-3 py-2 text-sm"
                >
                  <option value="Active">{t.common.active}</option>
                  <option value="Inactive">{t.common.inactive}</option>
                </select>
              </div>

              {editError && (
                <p className="rounded-lg bg-[#FEF2F2] px-3 py-2 text-xs font-semibold text-[#E32636] sm:col-span-2">{editError}</p>
              )}
              <div className="mt-3 flex justify-end gap-2 sm:col-span-2">
                <button
                  type="button"
                  onClick={() => {
                    setEditingMember(null);
                    setEditError('');
                  }}
                  className="rounded-lg border border-[#E2E8F0] px-4 py-2 text-xs font-bold text-[#64748B]"
                >
                  {t.common.cancel}
                </button>
                <button
                  type="submit"
                  className="rounded-lg bg-[#0870E8] px-4 py-2 text-xs font-bold text-white hover:bg-[#065cc2]"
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
