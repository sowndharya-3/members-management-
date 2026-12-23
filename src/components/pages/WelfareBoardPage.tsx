import React, { useEffect, useMemo, useState } from 'react';
import {
  AlertTriangle,
  CalendarClock,
  CheckCircle2,
  ClipboardList,
  History,
  LayoutDashboard,
  RefreshCw,
  Search,
  ShieldCheck,
  UserRound,
  XCircle,
} from 'lucide-react';
import { Language, Member, WelfareBoardRecord, WelfareCategory } from '../../types/union';
import { WELFARE_CATEGORIES } from '../../data/mockData';
import {
  TODAY,
  WelfareStatus,
  formatDisplayDate,
  formatFullAddress,
  getWelfareStatus,
  remainingValidityLabel,
  welfareNextRenewalDate,
} from '../../utils/calculations';

type Tab = 'dashboard' | 'list' | 'manage';

interface WelfareBoardPageProps {
  lang: Language;
  members: Member[];
  records: WelfareBoardRecord[];
  onSaveRecord: (record: WelfareBoardRecord) => void;
  onRenew: (memberId: string, renewalDate: string) => void;
  onViewProfile: (memberId: string) => void;
}

const STATUS_STYLE: Record<WelfareStatus, string> = {
  Active: 'border-[#A7F3D0] bg-[#ECFDF5] text-[#078D51]',
  'Expiring Soon': 'border-[#FED7AA] bg-[#FFF7ED] text-[#C2410C]',
  'Renewal Due': 'border-[#FDE68A] bg-[#FFFBEB] text-[#B45309]',
  Expired: 'border-[#FECACA] bg-[#FEF2F2] text-[#E32636]',
};

const inputCls = 'w-full rounded-lg border border-[#E2E8F0] bg-white px-3 py-2 text-xs focus:border-[#0870E8] focus:outline-none';

export const WelfareBoardPage: React.FC<WelfareBoardPageProps> = ({
  lang,
  members,
  records,
  onSaveRecord,
  onRenew,
  onViewProfile,
}) => {
  const L = (en: string, ta: string) => (lang === 'ta' ? ta : en);
  const statusLabel: Record<WelfareStatus, string> = {
    Active: L('Active', 'செயலில்'),
    'Expiring Soon': L('Expiring Soon', 'விரைவில் காலாவதி'),
    'Renewal Due': L('Renewal Due', 'புதுப்பித்தல் நிலுவையில் உள்ளது'),
    Expired: L('Expired', 'புதுப்பித்தல் காலாவதி'),
  };
  const StatusPill = ({ s }: { s: WelfareStatus }) => (
    <span className={`inline-flex whitespace-nowrap rounded-md border px-2 py-0.5 text-[11px] font-bold ${STATUS_STYLE[s]}`}>
      {statusLabel[s]}
    </span>
  );

  const [tab, setTab] = useState<Tab>('dashboard');
  const memberById = useMemo(() => new Map(members.map((m) => [m.id, m])), [members]);

  const rows = useMemo(
    () =>
      records
        .map((r) => ({ r, m: memberById.get(r.memberId)!, status: getWelfareStatus(r.nextRenewalDate) }))
        .filter((x) => x.m && x.m.status !== 'Removed')
        .sort((a, b) => a.r.nextRenewalDate.localeCompare(b.r.nextRenewalDate)),
    [records, memberById]
  );
  const count = (s: WelfareStatus) => rows.filter((x) => x.status === s).length;

  // ---------- Manage (search by Membership ID) ----------
  const [lookup, setLookup] = useState('');
  const found = memberById.get(lookup.trim().toUpperCase());
  const foundMember = found && found.status !== 'Removed' ? found : undefined;
  const existing = foundMember ? records.find((r) => r.memberId === foundMember.id) : undefined;

  const [regNumber, setRegNumber] = useState('');
  const [category, setCategory] = useState<WelfareCategory>('BC');
  const [originalDate, setOriginalDate] = useState('');
  const [lastRenewal, setLastRenewal] = useState('');
  const [remarks, setRemarks] = useState('');
  const [renewalDate, setRenewalDate] = useState(TODAY);

  useEffect(() => {
    setRegNumber(existing?.regNumber || '');
    setCategory(existing?.category || 'BC');
    setOriginalDate(existing?.originalRegDate || '');
    setLastRenewal(existing?.lastRenewalDate || '');
    setRemarks(existing?.remarks || '');
    setRenewalDate(TODAY);
  }, [existing]);

  const openManage = (memberId: string) => {
    setLookup(memberId);
    setTab('manage');
  };

  const calcNext = lastRenewal || originalDate ? welfareNextRenewalDate(lastRenewal || originalDate) : '';
  const renewalNext = renewalDate ? welfareNextRenewalDate(renewalDate) : '';

  // ---------- List filters ----------
  const [q, setQ] = useState('');
  const [fCategory, setFCategory] = useState('ALL');
  const [fOccupation, setFOccupation] = useState('ALL');
  const [fRegYear, setFRegYear] = useState('ALL');
  const [fRenewYear, setFRenewYear] = useState('ALL');
  const [fStatus, setFStatus] = useState<'ALL' | WelfareStatus>('ALL');

  const regYears = [...new Set(rows.map((x) => x.r.originalRegDate.slice(0, 4)))].sort();
  const renewYears = [...new Set(rows.map((x) => x.r.nextRenewalDate.slice(0, 4)))].sort();
  const occupations = [...new Map(rows.map((x) => [x.m.occupation, x.m.occupationTa || x.m.occupation])).entries()].sort();

  const listRows = rows.filter(({ r, m, status }) => {
    const hay = `${m.id} ${m.fullName} ${m.fullNameTa} ${m.mobileNumber} ${r.regNumber}`.toLowerCase();
    if (q.trim() && !hay.includes(q.trim().toLowerCase())) return false;
    if (fCategory !== 'ALL' && r.category !== fCategory) return false;
    if (fOccupation !== 'ALL' && m.occupation !== fOccupation) return false;
    if (fRegYear !== 'ALL' && !r.originalRegDate.startsWith(fRegYear)) return false;
    if (fRenewYear !== 'ALL' && !r.nextRenewalDate.startsWith(fRenewYear)) return false;
    if (fStatus !== 'ALL' && status !== fStatus) return false;
    return true;
  });

  const tabs: { id: Tab; label: string; icon: React.ElementType }[] = [
    { id: 'dashboard', label: L('Welfare Board Dashboard', 'நலவாரிய முகப்பு'), icon: LayoutDashboard },
    { id: 'list', label: L('Welfare Board Member List', 'நலவாரிய உறுப்பினர் பட்டியல்'), icon: ClipboardList },
    { id: 'manage', label: L('Register / Renew', 'பதிவு / புதுப்பித்தல்'), icon: RefreshCw },
  ];

  const AlertList = ({ title, status, tone }: { title: string; status: WelfareStatus; tone: string }) => {
    const items = rows.filter((x) => x.status === status);
    return (
      <div className="rounded-xl border border-[#E2E8F0] bg-white">
        <h3 className={`flex items-center justify-between border-b border-[#E2E8F0] px-4 py-2.5 text-sm font-bold ${tone}`}>
          <span>{title}</span>
          <span className="font-mono">{items.length}</span>
        </h3>
        <div className="divide-y divide-[#E2E8F0] text-xs">
          {items.length === 0 && <p className="px-4 py-5 text-center text-[#64748B]">{L('No members', 'உறுப்பினர்கள் இல்லை')}</p>}
          {items.map(({ r, m }) => (
            <div key={r.memberId} className="flex items-center justify-between gap-2 px-4 py-2.5">
              <div className="min-w-0">
                <p className="truncate font-bold text-[#172554]">
                  <span className="font-mono text-[#0870E8]">{m.id}</span> · {lang === 'ta' ? m.fullNameTa : m.fullName}
                </p>
                <p className="text-[#64748B]">
                  {L('Next Renewal', 'அடுத்த புதுப்பித்தல்')}: <span className="font-mono">{formatDisplayDate(r.nextRenewalDate)}</span> ·{' '}
                  {remainingValidityLabel(r.nextRenewalDate, lang)}
                </p>
              </div>
              <div className="flex shrink-0 gap-1.5">
                <button type="button" onClick={() => onViewProfile(m.id)} className="rounded-md border border-[#E2E8F0] px-2 py-1 font-bold text-[#172554]">
                  {L('Profile', 'சுயவிவரம்')}
                </button>
                <button type="button" onClick={() => openManage(m.id)} className="rounded-md bg-[#0870E8] px-2 py-1 font-bold text-white">
                  {L('Renew', 'புதுப்பி')}
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>
    );
  };

  return (
    <div className="space-y-5">
      <div className="rounded-xl border border-[#E2E8F0] bg-white p-5">
        <div className="flex flex-col justify-between gap-4 lg:flex-row lg:items-center">
          <div>
            <h2 className="flex items-center gap-2 text-xl font-extrabold text-[#07377F]">
              <ShieldCheck className="h-5 w-5 text-[#078D51]" />
              {L('Tamil Nadu Welfare Board Management', 'தமிழ்நாடு நலவாரியம் மேலாண்மை')}
            </h2>
            <p className="mt-0.5 text-xs text-[#64748B] sm:text-sm">
              {L('Five-year registration validity and renewal tracking', 'ஐந்தாண்டு பதிவு செல்லுபடி மற்றும் புதுப்பித்தல் கண்காணிப்பு')}
            </p>
          </div>
          <div className="flex flex-wrap gap-1.5 rounded-lg bg-[#F4F7FB] p-1">
            {tabs.map(({ id, label, icon: Icon }) => (
              <button
                key={id}
                type="button"
                onClick={() => setTab(id)}
                className={`inline-flex items-center gap-1.5 rounded-md px-3 py-2 text-xs font-bold ${tab === id ? 'bg-[#0870E8] text-white shadow-sm' : 'text-[#64748B] hover:text-[#172554]'}`}
              >
                <Icon className="h-3.5 w-3.5" />
                {label}
              </button>
            ))}
          </div>
        </div>
      </div>

      {tab === 'dashboard' && (
        <>
          <div className="grid grid-cols-2 gap-3.5 lg:grid-cols-5">
            {[
              { label: L('Total Welfare Board Registered', 'மொத்த நலவாரியப் பதிவுகள்'), value: rows.length, icon: ShieldCheck, tone: 'text-[#07377F]', filter: 'ALL' as const },
              { label: L('Currently Active Registrations', 'செயலில் உள்ள பதிவுகள்'), value: count('Active'), icon: CheckCircle2, tone: 'text-[#078D51]', filter: 'Active' as const },
              { label: L('Renewals Due Soon', 'விரைவில் புதுப்பிக்க வேண்டியவை'), value: count('Expiring Soon'), icon: CalendarClock, tone: 'text-[#C2410C]', filter: 'Expiring Soon' as const },
              { label: L('Renewal Pending', 'புதுப்பித்தல் நிலுவை'), value: count('Renewal Due'), icon: AlertTriangle, tone: 'text-[#B45309]', filter: 'Renewal Due' as const },
              { label: L('Expired Registrations', 'காலாவதியான பதிவுகள்'), value: count('Expired'), icon: XCircle, tone: 'text-[#E32636]', filter: 'Expired' as const },
            ].map(({ label, value, icon: Icon, tone, filter }) => (
              <button
                key={label}
                type="button"
                onClick={() => {
                  setFStatus(filter);
                  setTab('list');
                }}
                className="flex items-center justify-between rounded-xl border border-[#E2E8F0] bg-white p-4 text-left hover:border-[#0870E8]"
              >
                <div>
                  <p className={`text-xs font-semibold ${tone}`}>{label}</p>
                  <p className="mt-1 font-mono text-2xl font-extrabold text-[#172554]">{value}</p>
                </div>
                <Icon className={`h-7 w-7 ${tone}`} />
              </button>
            ))}
          </div>
          <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
            <AlertList title={L('Upcoming Renewal List', 'வரவிருக்கும் புதுப்பித்தல்கள்')} status="Expiring Soon" tone="text-[#C2410C]" />
            <AlertList title={L('Renewal Due List', 'புதுப்பித்தல் நிலுவைப் பட்டியல்')} status="Renewal Due" tone="text-[#B45309]" />
            <AlertList title={L('Expired Registration List', 'காலாவதியான பதிவுகள்')} status="Expired" tone="text-[#E32636]" />
          </div>
          <p className="text-[11px] text-[#64748B]">
            {L(
              'Expiring Soon = within 90 days of the next renewal date · Renewal Due = date reached (30-day grace) · Expired = beyond grace.',
              'விரைவில் காலாவதி = 90 நாட்களுக்குள் · நிலுவை = தேதி கடந்தது (30 நாள் அவகாசம்) · காலாவதி = அவகாசம் முடிந்தது.'
            )}
          </p>
        </>
      )}

      {tab === 'list' && (
        <div className="space-y-4">
          <div className="grid grid-cols-2 gap-2.5 rounded-xl border border-[#E2E8F0] bg-white p-4 md:grid-cols-4 xl:grid-cols-7">
            <div className="relative col-span-2">
              <Search className="pointer-events-none absolute top-1/2 left-2.5 h-3.5 w-3.5 -translate-y-1/2 text-[#64748B]" />
              <input
                value={q}
                onChange={(e) => setQ(e.target.value)}
                placeholder={L('ID, name, mobile, WB reg. no.', 'எண், பெயர், கைபேசி, பதிவு எண்')}
                className={`${inputCls} pl-8`}
              />
            </div>
            <select aria-label={L('Category', 'பிரிவு')} value={fCategory} onChange={(e) => setFCategory(e.target.value)} className={inputCls}>
              <option value="ALL">{L('All Categories', 'அனைத்துப் பிரிவுகள்')}</option>
              {WELFARE_CATEGORIES.map((c) => <option key={c}>{c}</option>)}
            </select>
            <select aria-label={L('Occupation', 'தொழில்')} value={fOccupation} onChange={(e) => setFOccupation(e.target.value)} className={inputCls}>
              <option value="ALL">{L('All Occupations', 'அனைத்துத் தொழில்கள்')}</option>
              {occupations.map(([en, ta]) => <option key={en} value={en}>{lang === 'ta' ? ta : en}</option>)}
            </select>
            <select aria-label={L('Registration Year', 'பதிவு ஆண்டு')} value={fRegYear} onChange={(e) => setFRegYear(e.target.value)} className={inputCls}>
              <option value="ALL">{L('Reg. Year: All', 'பதிவு ஆண்டு: அனைத்தும்')}</option>
              {regYears.map((y) => <option key={y}>{y}</option>)}
            </select>
            <select aria-label={L('Renewal Year', 'புதுப்பித்தல் ஆண்டு')} value={fRenewYear} onChange={(e) => setFRenewYear(e.target.value)} className={inputCls}>
              <option value="ALL">{L('Renewal Year: All', 'புதுப்பித்தல் ஆண்டு: அனைத்தும்')}</option>
              {renewYears.map((y) => <option key={y}>{y}</option>)}
            </select>
            <select aria-label={L('Status', 'நிலை')} value={fStatus} onChange={(e) => setFStatus(e.target.value as typeof fStatus)} className={inputCls}>
              <option value="ALL">{L('All Status', 'அனைத்து நிலைகள்')}</option>
              {(Object.keys(statusLabel) as WelfareStatus[]).map((s) => <option key={s} value={s}>{statusLabel[s]}</option>)}
            </select>
          </div>

          <div className="overflow-hidden rounded-xl border border-[#E2E8F0] bg-white">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="border-b border-[#E2E8F0] bg-[#F4F7FB] text-[#64748B]">
                  <tr>
                    {[
                      L('S.No.', 'வ.எண்'),
                      L('Membership ID', 'உறுப்பினர் எண்'),
                      L('Member Name', 'உறுப்பினர் பெயர்'),
                      L('Mobile', 'கைபேசி'),
                      L('WB Registration No.', 'பதிவு எண்'),
                      L('Category', 'பிரிவு'),
                      L('Occupation', 'தொழில்'),
                      L('Original Registration Date', 'பதிவு செய்யப்பட்ட தேதி'),
                      L('Last Renewal Date', 'இறுதி புதுப்பித்தல் தேதி'),
                      L('Next Renewal Date', 'அடுத்த புதுப்பித்தல் தேதி'),
                      L('Remaining Validity', 'மீதமுள்ள காலம்'),
                      L('Status', 'நிலை'),
                      L('Actions', 'செயல்கள்'),
                    ].map((h) => (
                      <th key={h} className="whitespace-nowrap px-3 py-3 font-semibold">{h}</th>
                    ))}
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#E2E8F0]">
                  {listRows.length === 0 ? (
                    <tr>
                      <td colSpan={13} className="px-4 py-8 text-center text-[#64748B]">{L('No matching records found', 'பொருந்தும் பதிவுகள் இல்லை')}</td>
                    </tr>
                  ) : (
                    listRows.map(({ r, m, status }, i) => (
                      <tr key={r.memberId} className="hover:bg-[#F8FBFF]">
                        <td className="px-3 py-2.5">{i + 1}</td>
                        <td className="px-3 py-2.5 font-mono font-bold text-[#0870E8]">{m.id}</td>
                        <td className="whitespace-nowrap px-3 py-2.5 font-bold text-[#172554]">{lang === 'ta' ? m.fullNameTa : m.fullName}</td>
                        <td className="px-3 py-2.5 font-mono">{m.mobileNumber}</td>
                        <td className="whitespace-nowrap px-3 py-2.5 font-mono">{r.regNumber}</td>
                        <td className="px-3 py-2.5 font-bold">{r.category}</td>
                        <td className="whitespace-nowrap px-3 py-2.5">{lang === 'ta' ? m.occupationTa : m.occupation}</td>
                        <td className="px-3 py-2.5 font-mono">{formatDisplayDate(r.originalRegDate)}</td>
                        <td className="px-3 py-2.5 font-mono">{r.lastRenewalDate ? formatDisplayDate(r.lastRenewalDate) : '—'}</td>
                        <td className="px-3 py-2.5 font-mono font-bold text-[#07377F]">{formatDisplayDate(r.nextRenewalDate)}</td>
                        <td className="whitespace-nowrap px-3 py-2.5 font-semibold">{remainingValidityLabel(r.nextRenewalDate, lang)}</td>
                        <td className="px-3 py-2.5"><StatusPill s={status} /></td>
                        <td className="whitespace-nowrap px-3 py-2.5">
                          <button type="button" onClick={() => onViewProfile(m.id)} className="mr-1.5 rounded-md border border-[#E2E8F0] px-2 py-1 font-bold">
                            {L('Profile', 'சுயவிவரம்')}
                          </button>
                          <button type="button" onClick={() => openManage(m.id)} className="rounded-md bg-[#0870E8] px-2 py-1 font-bold text-white">
                            {L('Renew', 'புதுப்பி')}
                          </button>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {tab === 'manage' && (
        <div className="space-y-5">
          <div className="rounded-xl border border-[#E2E8F0] bg-white p-5">
            <label htmlFor="wb-lookup" className="mb-1 block text-xs font-bold text-[#172554]">
              {L('Search Member by Membership ID', 'உறுப்பினர் எண் மூலம் தேடுக')}
            </label>
            <div className="relative max-w-md">
              <Search className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-[#64748B]" />
              <input
                id="wb-lookup"
                list="wb-member-ids"
                value={lookup}
                onChange={(e) => setLookup(e.target.value)}
                placeholder="MPLU00001"
                className="w-full rounded-lg border border-[#0870E8] py-2.5 pr-3 pl-9 font-mono text-sm font-bold uppercase"
              />
              <datalist id="wb-member-ids">
                {members.filter((m) => m.status !== 'Removed').map((m) => (
                  <option key={m.id} value={m.id}>{m.fullName}</option>
                ))}
              </datalist>
            </div>
            {lookup.trim() && !foundMember && (
              <p className="mt-2 text-xs font-semibold text-[#E32636]">{L('No active member with this Membership ID.', 'இந்த எண்ணில் செயலில் உள்ள உறுப்பினர் இல்லை.')}</p>
            )}
          </div>

          {foundMember && (
            <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
              {/* Member details pulled from the profile, read-only */}
              <div className="rounded-xl border border-[#E2E8F0] bg-white p-5 lg:col-span-4">
                <h3 className="mb-3 flex items-center gap-2 text-sm font-bold text-[#07377F]">
                  <UserRound className="h-4 w-4" />
                  {L('Member Details (from profile)', 'உறுப்பினர் விவரம் (சுயவிவரத்திலிருந்து)')}
                </h3>
                <div className="flex items-center gap-3">
                  <img src={foundMember.photoUrl} alt={foundMember.fullName} className="h-24 w-20 rounded-lg border border-[#E2E8F0] object-cover" />
                  <div>
                    <p className="font-mono text-xs font-extrabold text-[#0870E8]">{foundMember.id}</p>
                    <p className="text-sm font-extrabold text-[#172554]">{lang === 'ta' ? foundMember.fullNameTa : foundMember.fullName}</p>
                    <button type="button" onClick={() => onViewProfile(foundMember.id)} className="mt-1 text-xs font-bold text-[#0870E8] hover:underline">
                      {L('Open Profile', 'சுயவிவரத்தைத் திற')} →
                    </button>
                  </div>
                </div>
                <dl className="mt-4 space-y-2 text-xs">
                  {[
                    [L('Date of Birth', 'பிறந்த தேதி'), formatDisplayDate(foundMember.dateOfBirth)],
                    [L('Father / Husband Name', 'தந்தை / கணவர் பெயர்'), foundMember.fatherOrHusbandName],
                    [L('Occupation', 'தொழில்'), lang === 'ta' ? foundMember.occupationTa : foundMember.occupation],
                    [L('Mobile Number', 'கைபேசி எண்'), foundMember.mobileNumber],
                    [L('Full Address', 'முழு முகவரி'), formatFullAddress(foundMember)],
                  ].map(([k, v]) => (
                    <div key={k}>
                      <dt className="text-[#64748B]">{k}</dt>
                      <dd className="font-semibold text-[#172554]">{v}</dd>
                    </div>
                  ))}
                </dl>
              </div>

              <div className="space-y-5 lg:col-span-8">
                {/* Registration details (create or edit) */}
                <form
                  onSubmit={(e) => {
                    e.preventDefault();
                    if (!regNumber.trim() || !originalDate) return;
                    onSaveRecord({
                      memberId: foundMember.id,
                      regNumber: regNumber.trim(),
                      category,
                      originalRegDate: originalDate,
                      lastRenewalDate: lastRenewal,
                      nextRenewalDate: calcNext,
                      remarks: remarks.trim(),
                      history: existing?.history || [],
                    });
                  }}
                  className="rounded-xl border border-[#E2E8F0] bg-white p-5"
                >
                  <div className="mb-4 flex items-center justify-between border-b border-[#E2E8F0] pb-2.5">
                    <h3 className="text-sm font-bold text-[#07377F]">
                      {existing ? L('Welfare Board Registration Details', 'நலவாரியப் பதிவு விவரங்கள்') : L('New Welfare Board Registration', 'புதிய நலவாரியப் பதிவு')}
                    </h3>
                    {existing && <StatusPill s={getWelfareStatus(existing.nextRenewalDate)} />}
                  </div>
                  <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                    <label className="text-xs font-bold text-[#172554]">
                      {L('Welfare Board Registration Number', 'பதிவு எண்')} *
                      <input required value={regNumber} onChange={(e) => setRegNumber(e.target.value)} className={`${inputCls} mt-1 font-mono`} placeholder="TNCWWB/SVG/2026/00001" />
                    </label>
                    <label className="text-xs font-bold text-[#172554]">
                      {L('Welfare Board Category', 'நலவாரியப் பிரிவு')}
                      <select value={category} onChange={(e) => setCategory(e.target.value as WelfareCategory)} className={`${inputCls} mt-1`}>
                        {WELFARE_CATEGORIES.map((c) => <option key={c}>{c}</option>)}
                      </select>
                    </label>
                    <label className="text-xs font-bold text-[#172554]">
                      {L('Original Registration Date', 'பதிவு செய்யப்பட்ட தேதி')} *
                      <input required type="date" max={TODAY} value={originalDate} onChange={(e) => setOriginalDate(e.target.value)} className={`${inputCls} mt-1 font-mono`} />
                    </label>
                    <label className="text-xs font-bold text-[#172554]">
                      {L('Last Renewal Date', 'இறுதி புதுப்பித்தல் தேதி')}
                      <input type="date" min={originalDate} max={TODAY} value={lastRenewal} onChange={(e) => setLastRenewal(e.target.value)} disabled={!!existing?.history.length} className={`${inputCls} mt-1 font-mono disabled:bg-[#F4F7FB]`} />
                    </label>
                    <label className="text-xs font-bold text-[#172554] sm:col-span-2">
                      {L('Additional Remarks', 'கூடுதல் குறிப்புகள்')}
                      <input value={remarks} onChange={(e) => setRemarks(e.target.value)} className={`${inputCls} mt-1`} />
                    </label>
                  </div>
                  <div className="mt-3 flex flex-wrap items-center justify-between gap-3 rounded-lg border border-[#A7F3D0] bg-[#ECFDF5] px-3 py-2">
                    <div className="text-xs">
                      <p className="font-semibold text-[#078D51]">{L('Next Renewal Date (calculated, review before saving)', 'அடுத்த புதுப்பித்தல் தேதி (சரிபார்த்துச் சேமிக்கவும்)')}</p>
                      <p className="font-mono text-base font-extrabold text-[#078D51]">
                        {calcNext ? formatDisplayDate(calcNext) : '—'}
                        {calcNext && (
                          <span className="ml-2 text-xs font-semibold">
                            ({L('valid', 'செல்லுபடி')} {formatDisplayDate(lastRenewal || originalDate)} – {formatDisplayDate(calcNext)} · {remainingValidityLabel(calcNext, lang)})
                          </span>
                        )}
                      </p>
                    </div>
                    <button type="submit" className="rounded-lg bg-[#078D51] px-4 py-2 text-xs font-bold text-white hover:bg-[#067242]">
                      {existing ? L('Update Details', 'விவரங்களைப் புதுப்பி') : L('Save Registration', 'பதிவைச் சேமி')}
                    </button>
                  </div>
                </form>

                {existing && (
                  <>
                    {/* Renewal */}
                    <form
                      onSubmit={(e) => {
                        e.preventDefault();
                        if (renewalDate) onRenew(existing.memberId, renewalDate);
                      }}
                      className="rounded-xl border border-[#BFDBFE] bg-white p-5"
                    >
                      <h3 className="mb-3 flex items-center gap-2 text-sm font-bold text-[#07377F]">
                        <RefreshCw className="h-4 w-4" />
                        {L('Record Welfare Board Renewal', 'நலவாரியப் புதுப்பித்தலைப் பதிவு செய்')}
                      </h3>
                      <div className="grid grid-cols-1 items-end gap-3 sm:grid-cols-3">
                        <label className="text-xs font-bold text-[#172554]">
                          {L('Latest Renewal Date', 'சமீபத்திய புதுப்பித்தல் தேதி')}
                          <input type="date" required max={TODAY} min={existing.lastRenewalDate || existing.originalRegDate} value={renewalDate} onChange={(e) => setRenewalDate(e.target.value)} className={`${inputCls} mt-1 font-mono`} />
                        </label>
                        <div className="rounded-lg border border-[#E2E8F0] bg-[#F4F7FB] px-3 py-2 text-xs">
                          <p className="text-[#64748B]">{L('New Next Renewal Date', 'புதிய அடுத்த புதுப்பித்தல் தேதி')}</p>
                          <p className="font-mono text-sm font-extrabold text-[#07377F]">{renewalNext ? formatDisplayDate(renewalNext) : '—'}</p>
                        </div>
                        <button type="submit" className="rounded-lg bg-[#0870E8] px-4 py-2.5 text-xs font-bold text-white hover:bg-[#065cc2]">
                          {L('Save Renewal', 'புதுப்பித்தலைச் சேமி')}
                        </button>
                      </div>
                    </form>

                    {/* History */}
                    <div className="overflow-hidden rounded-xl border border-[#E2E8F0] bg-white">
                      <h3 className="flex items-center gap-2 border-b border-[#E2E8F0] px-5 py-3 text-sm font-bold text-[#07377F]">
                        <History className="h-4 w-4" />
                        {L('Renewal History', 'புதுப்பித்தல் வரலாறு')}
                      </h3>
                      <WelfareHistoryTable record={existing} lang={lang} />
                    </div>
                  </>
                )}
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
};

/** Original registration plus every renewal cycle, newest first. Shared with the member profile. */
export const WelfareHistoryTable: React.FC<{ record: WelfareBoardRecord; lang: Language }> = ({ record, lang }) => {
  const L = (en: string, ta: string) => (lang === 'ta' ? ta : en);
  const cycles = [
    ...[...record.history].reverse().map((h) => ({ kind: L('Renewal', 'புதுப்பித்தல்'), from: h.renewalDate, to: h.nextRenewalDate, by: h.recordedBy })),
    {
      kind: L('Original Registration', 'முதல் பதிவு'),
      from: record.originalRegDate,
      to: welfareNextRenewalDate(record.originalRegDate),
      by: '—',
    },
  ];
  return (
    <table className="w-full text-left text-xs">
      <thead className="bg-[#F4F7FB] text-[#64748B]">
        <tr>
          <th className="px-4 py-2.5 font-semibold">{L('Type', 'வகை')}</th>
          <th className="px-4 py-2.5 font-semibold">{L('Valid From', 'தொடக்கம்')}</th>
          <th className="px-4 py-2.5 font-semibold">{L('Valid Until', 'முடிவு')}</th>
          <th className="px-4 py-2.5 font-semibold">{L('Recorded By', 'பதிவு செய்தவர்')}</th>
        </tr>
      </thead>
      <tbody className="divide-y divide-[#E2E8F0]">
        {cycles.map((c, i) => (
          <tr key={i}>
            <td className="px-4 py-2.5 font-bold text-[#172554]">{c.kind}</td>
            <td className="px-4 py-2.5 font-mono">{formatDisplayDate(c.from)}</td>
            <td className="px-4 py-2.5 font-mono">{formatDisplayDate(c.to)}</td>
            <td className="px-4 py-2.5">{c.by}</td>
          </tr>
        ))}
      </tbody>
    </table>
  );
};
