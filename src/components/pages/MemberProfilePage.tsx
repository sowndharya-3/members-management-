import React, { useState } from 'react';
import {
  ArrowLeft,
  Calendar,
  CalendarCheck,
  CreditCard,
  Download,
  Printer,
  ShieldPlus,
  FileText,
  HeartHandshake,
  History,
  IdCard,
  MapPin,
  Phone,
  RefreshCw,
  User,
} from 'lucide-react';
import {
  ActivityLog,
  DonationRecord,
  Language,
  Member,
  PaymentRecord,
  ReceiptModalData,
  RenewalRecord,
  UnionDocument,
  UnionSettings,
  WelfareBoardRecord,
} from '../../types/union';
import { getT, valueLabel } from '../../i18n/translations';
import {
  ageFromDob,
  formatDisplayDate,
  formatFullAddress,
  formatINR,
  getWelfareStatus,
  remainingValidityLabel,
} from '../../utils/calculations';
import { SubscriptionHistoryTable, paymentToReceipt } from './AnnualSubscriptionPanel';
import { WelfareHistoryTable } from './WelfareBoardPage';
import { StatusBadge } from '../common/StatusBadge';
import { QrCodeSvg } from '../common/QrCodeSvg';

interface MemberProfilePageProps {
  lang: Language;
  member: Member;
  settings: UnionSettings;
  payments: PaymentRecord[];
  renewals: RenewalRecord[];
  donations: DonationRecord[];
  welfareRecord?: WelfareBoardRecord;
  documents: UnionDocument[];
  activityLogs: ActivityLog[];
  onBack: () => void;
  onOpenIdCard: (memberId: string) => void;
  onOpenReceipt: (receipt: ReceiptModalData) => void;
}

export const MemberProfilePage: React.FC<MemberProfilePageProps> = ({
  lang,
  member,
  settings,
  payments,
  renewals,
  donations,
  welfareRecord,
  documents,
  activityLogs,
  onBack,
  onOpenIdCard,
  onOpenReceipt,
}) => {
  const t = getT(lang);
  const [activeTab, setActiveTab] = useState<
    | 'personal'
    | 'payments'
    | 'subscriptions'
    | 'welfare'
    | 'renewals'
    | 'donations'
    | 'documents'
    | 'idcard'
    | 'activity'
  >('personal');
  const L = (en: string, ta: string) => (lang === 'ta' ? ta : en);
  const openAndPrint = (p: PaymentRecord) => {
    onOpenReceipt(paymentToReceipt(p));
    window.setTimeout(() => window.print(), 300);
  };

  const memberPayments = payments.filter((p) => p.memberId === member.id);
  const memberRenewals = renewals.filter((r) => r.memberId === member.id);
  const memberDonations = donations.filter((d) => d.memberId === member.id);
  const memberDocs = documents.filter((d) => d.memberId === member.id);

  const tabs = [
    { id: 'personal', label: `${t.members.personalInfo} & ${t.members.membershipInfo}`, icon: User },
    { id: 'payments', label: `${L('Receipt History', 'ரசீது வரலாறு')} (${memberPayments.length})`, icon: CreditCard },
    { id: 'subscriptions', label: L('Annual Subscription (Year-wise)', 'ஆண்டு சந்தா (ஆண்டு வாரியாக)'), icon: CalendarCheck },
    { id: 'welfare', label: L('Welfare Board', 'நலவாரியம்'), icon: ShieldPlus },
    { id: 'renewals', label: `${t.members.renewalHistory} (${memberRenewals.length})`, icon: RefreshCw },
    { id: 'donations', label: `${t.members.donationHistory} (${memberDonations.length})`, icon: HeartHandshake },
    { id: 'documents', label: `${t.members.documentsTab} (${memberDocs.length})`, icon: FileText },
    { id: 'idcard', label: t.members.idCardTab, icon: IdCard },
    { id: 'activity', label: t.members.activityTab, icon: History },
  ] as const;

  return (
    <div className="space-y-5">
      {/* Top Back Bar */}
      <div className="flex items-center justify-between">
        <button
          type="button"
          onClick={onBack}
          className="inline-flex items-center gap-2 rounded-lg border border-[#E2E8F0] bg-white px-3.5 py-2 text-xs font-bold text-[#172554] hover:bg-slate-50"
        >
          <ArrowLeft className="h-4 w-4" />
          <span>{t.nav.memberList}</span>
        </button>

        <button
          type="button"
          onClick={() => onOpenIdCard(member.id)}
          className="inline-flex items-center gap-2 rounded-lg bg-[#0870E8] px-4 py-2 text-xs font-bold text-white hover:bg-[#065cc2]"
        >
          <IdCard className="h-4 w-4" />
          <span>{t.members.generateIdCard}</span>
        </button>
      </div>

      {/* Hero Profile Banner */}
      <div className="rounded-xl border border-[#E2E8F0] bg-white p-6">
        <div className="flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-center gap-4">
            <img
              src={member.photoUrl}
              alt={member.fullName}
              className="h-24 w-24 rounded-2xl border-2 border-[#0870E8]/30 object-cover shadow-sm"
            />
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <span className="rounded bg-[#EFF6FF] px-2.5 py-0.5 font-mono text-xs font-extrabold text-[#0870E8]">
                  {member.id}
                </span>
                <StatusBadge status={member.status} lang={lang} />
                <StatusBadge status={member.paymentStatus} lang={lang} />
              </div>
              <h2 className="mt-2 text-xl font-extrabold text-[#172554]">
                {lang === 'ta' ? member.fullNameTa : member.fullName}
              </h2>
              <p className="text-sm font-medium text-[#64748B]">
                {lang === 'ta' ? member.fullName : member.fullNameTa} ·{' '}
                {lang === 'ta' ? member.occupationTa : member.occupation}
              </p>
              <div className="mt-2 flex flex-wrap items-center gap-4 text-xs text-[#64748B]">
                <span className="inline-flex items-center gap-1 font-mono">
                  <Phone className="h-3.5 w-3.5 text-[#0870E8]" />
                  <span>{member.mobileNumber}</span>
                </span>
                <span className="inline-flex items-center gap-1">
                  <MapPin className="h-3.5 w-3.5 text-[#0870E8]" />
                  <span>
                    {member.taluk}, {member.district}
                  </span>
                </span>
                <span className="inline-flex items-center gap-1 font-mono">
                  <Calendar className="h-3.5 w-3.5 text-[#0870E8]" />
                  <span>
                    {t.idCard.validity}: {formatDisplayDate(member.validityEndDate)}
                  </span>
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* Profile Section Tabs */}
        <div className="mt-6 flex flex-wrap gap-1.5 border-t border-[#E2E8F0] pt-4">
          {tabs.map((tab) => {
            const Icon = tab.icon;
            const active = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveTab(tab.id)}
                className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-2 text-xs font-bold transition-colors ${
                  active
                    ? 'bg-[#07377F] text-white'
                    : 'bg-[#F4F7FB] text-[#64748B] hover:bg-[#EFF6FF] hover:text-[#172554]'
                }`}
              >
                <Icon className="h-3.5 w-3.5" />
                <span>{tab.label}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Tab Content */}
      {activeTab === 'personal' && (
        <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
          <div className="rounded-xl border border-[#E2E8F0] bg-white p-5">
            <h3 className="mb-4 border-b border-[#E2E8F0] pb-2 text-sm font-bold text-[#07377F]">
              {t.members.personalInfo}
            </h3>
            <dl className="grid grid-cols-2 gap-3 text-xs">
              <div>
                <dt className="text-[#64748B]">{t.members.fatherOrHusband}</dt>
                <dd className="mt-0.5 font-bold text-[#172554]">{member.fatherOrHusbandName}</dd>
              </div>
              <div>
                <dt className="text-[#64748B]">{t.members.dob}</dt>
                <dd className="mt-0.5 font-mono font-bold text-[#172554]">
                  {formatDisplayDate(member.dateOfBirth)}
                </dd>
              </div>
              <div>
                <dt className="text-[#64748B]">{t.members.gender} / {L('Age', 'வயது')}</dt>
                <dd className="mt-0.5 font-bold text-[#172554]">
                  {{ Male: L('Male', 'ஆண்'), Female: L('Female', 'பெண்'), Transgender: L('Transgender', 'திருநங்கை') }[member.gender]} · {ageFromDob(member.dateOfBirth)}
                </dd>
              </div>
              <div>
                <dt className="text-[#64748B]">{L('Aadhaar Number', 'ஆதார் எண்')}</dt>
                <dd className="mt-0.5 font-mono font-bold text-[#172554]">
                  {member.aadhaarNumber ? `XXXX XXXX ${member.aadhaarNumber.slice(-4)}` : '—'}
                </dd>
              </div>
              <div>
                <dt className="text-[#64748B]">{L('Work Experience', 'அனுபவம்')}</dt>
                <dd className="mt-0.5 font-bold text-[#172554]">
                  {member.experienceYears} {L('years', 'ஆண்டுகள்')}
                </dd>
              </div>
              <div>
                <dt className="text-[#64748B]">{L('Nominee & Relationship', 'வாரிசுதாரர் & உறவு')}</dt>
                <dd className="mt-0.5 font-bold text-[#172554]">
                  {member.nomineeName || '—'} {member.nomineeRelation && `(${member.nomineeRelation})`}
                </dd>
              </div>
              <div>
                <dt className="text-[#64748B]">{t.members.altMobile}</dt>
                <dd className="mt-0.5 font-mono font-bold text-[#172554]">
                  {member.altMobileNumber || '—'}
                </dd>
              </div>
              <div className="col-span-2">
                <dt className="text-[#64748B]">{t.members.address}</dt>
                <dd className="mt-0.5 font-semibold text-[#172554]">{formatFullAddress(member)}</dd>
              </div>
            </dl>
          </div>

          <div className="rounded-xl border border-[#E2E8F0] bg-white p-5">
            <h3 className="mb-4 border-b border-[#E2E8F0] pb-2 text-sm font-bold text-[#07377F]">
              {t.members.membershipInfo}
            </h3>
            <dl className="grid grid-cols-2 gap-3 text-xs">
              <div>
                <dt className="text-[#64748B]">{t.members.joiningDate}</dt>
                <dd className="mt-0.5 font-mono font-bold text-[#172554]">
                  {formatDisplayDate(member.joiningDate)}
                </dd>
              </div>
              <div>
                <dt className="text-[#64748B]">{t.members.regDate}</dt>
                <dd className="mt-0.5 font-mono font-bold text-[#172554]">
                  {formatDisplayDate(member.registrationDate)}
                </dd>
              </div>
              <div>
                <dt className="text-[#64748B]">{t.payments.prevRenewalDate}</dt>
                <dd className="mt-0.5 font-mono font-bold text-[#172554]">
                  {formatDisplayDate(member.lastRenewalDate)}
                </dd>
              </div>
              <div>
                <dt className="text-[#64748B]">{t.payments.renewalDueDate}</dt>
                <dd className="mt-0.5 font-mono font-bold text-[#0870E8]">
                  {formatDisplayDate(member.renewalDueDate)}
                </dd>
              </div>
              <div>
                <dt className="text-[#64748B]">{L('Welfare Board Card', 'நல வாரிய அட்டை')}</dt>
                <dd className="mt-0.5 font-bold text-[#172554]">
                  {member.hasWelfareBoardCard ? L('Yes', 'உள்ளது') : L('No', 'இல்லை')}
                </dd>
              </div>
              <div>
                <dt className="text-[#64748B]">{L('Documents Attached', 'இணைக்கப்பட்ட நகல்கள்')}</dt>
                <dd className="mt-0.5 font-semibold text-[#172554]">
                  {[
                    member.documentsSubmitted.aadhaar && L('Aadhaar', 'ஆதார்'),
                    member.documentsSubmitted.welfareBoardCard && L('Welfare Card', 'நல வாரிய அட்டை'),
                    member.documentsSubmitted.bankPassbook && L('Bank Passbook', 'வங்கிப் புத்தகம்'),
                  ]
                    .filter(Boolean)
                    .join(', ') || '—'}
                </dd>
              </div>
              <div>
                <dt className="text-[#64748B]">{L('Approved By', 'ஒப்புதல் அளித்தவர்')}</dt>
                <dd className="mt-0.5 font-bold text-[#172554]">{member.approvedBy || '—'}</dd>
              </div>
              <div className="col-span-2">
                <dt className="text-[#64748B]">{t.common.remarks}</dt>
                <dd className="mt-0.5 text-[#172554]">{member.remarks || '—'}</dd>
              </div>
            </dl>
          </div>
        </div>
      )}

      {activeTab === 'payments' && (
        <div className="overflow-hidden rounded-xl border border-[#E2E8F0] bg-white">
          <table className="w-full text-left text-xs">
            <thead className="bg-[#F4F7FB] text-[#64748B]">
              <tr>
                <th className="px-4 py-3 font-semibold">{t.common.receiptNo}</th>
                <th className="px-4 py-3 font-semibold">{t.common.date}</th>
                <th className="px-4 py-3 font-semibold">{t.income.category}</th>
                <th className="px-4 py-3 font-semibold">{t.common.method}</th>
                <th className="px-4 py-3 text-right font-semibold">{t.common.amount}</th>
                <th className="px-4 py-3 text-right font-semibold">{t.common.actions}</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E2E8F0]">
              {memberPayments.length === 0 ? (
                <tr>
                  <td colSpan={6} className="px-4 py-8 text-center text-[#64748B]">
                    {t.common.noRecords}
                  </td>
                </tr>
              ) : (
                memberPayments.map((p) => (
                  <tr key={p.id}>
                    <td className="px-4 py-3 font-mono font-bold text-[#0870E8]">
                      {p.receiptNumber}
                    </td>
                    <td className="px-4 py-3 font-mono">{formatDisplayDate(p.date)}</td>
                    <td className="px-4 py-3">{valueLabel(p.category, lang)}</td>
                    <td className="px-4 py-3">{p.method}</td>
                    <td className="px-4 py-3 text-right font-mono font-bold text-[#078D51] tabular-nums">
                      {formatINR(p.amount)}
                    </td>
                    <td className="whitespace-nowrap px-4 py-3 text-right">
                      <button
                        type="button"
                        onClick={() => onOpenReceipt(paymentToReceipt(p))}
                        className="rounded-md bg-[#EFF6FF] px-2.5 py-1 font-bold text-[#0870E8]"
                      >
                        {t.common.view}
                      </button>
                      <button
                        type="button"
                        title={L('Download PDF', 'PDF பதிவிறக்கம்')}
                        onClick={() => openAndPrint(p)}
                        className="ml-1 rounded-md bg-[#FEF2F2] p-1.5 text-[#E32636]"
                      >
                        <Download className="h-3.5 w-3.5" />
                      </button>
                      <button
                        type="button"
                        title={L('Print Receipt', 'ரசீது அச்சிடு')}
                        onClick={() => openAndPrint(p)}
                        className="ml-1 rounded-md bg-[#F4F7FB] p-1.5 text-[#172554]"
                      >
                        <Printer className="h-3.5 w-3.5" />
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      )}

      {activeTab === 'subscriptions' && (
        <div className="overflow-hidden rounded-xl border border-[#E2E8F0] bg-white">
          <SubscriptionHistoryTable member={member} payments={payments} lang={lang} onOpenReceipt={onOpenReceipt} />
        </div>
      )}

      {activeTab === 'welfare' && (
        <div className="space-y-4">
          {welfareRecord ? (
            <>
              <div className="grid grid-cols-2 gap-3 rounded-xl border border-[#E2E8F0] bg-white p-5 text-xs sm:grid-cols-4">
                {[
                  [L('Registration Number', 'பதிவு எண்'), welfareRecord.regNumber],
                  [L('Category', 'பிரிவு'), welfareRecord.category],
                  [L('Original Registration Date', 'பதிவு செய்யப்பட்ட தேதி'), formatDisplayDate(welfareRecord.originalRegDate)],
                  [L('Last Renewal Date', 'இறுதி புதுப்பித்தல் தேதி'), welfareRecord.lastRenewalDate ? formatDisplayDate(welfareRecord.lastRenewalDate) : '—'],
                  [L('Next Renewal Date', 'அடுத்த புதுப்பித்தல் தேதி'), formatDisplayDate(welfareRecord.nextRenewalDate)],
                  [L('Remaining Validity', 'மீதமுள்ள காலம்'), remainingValidityLabel(welfareRecord.nextRenewalDate, lang)],
                  [L('Current Status', 'தற்போதைய நிலை'), getWelfareStatus(welfareRecord.nextRenewalDate)],
                  [L('Remarks', 'குறிப்புகள்'), welfareRecord.remarks || '—'],
                ].map(([k, v]) => (
                  <div key={k}>
                    <p className="text-[#64748B]">{k}</p>
                    <p className="mt-0.5 font-bold text-[#172554]">{v}</p>
                  </div>
                ))}
              </div>
              <div className="overflow-hidden rounded-xl border border-[#E2E8F0] bg-white">
                <h3 className="border-b border-[#E2E8F0] px-5 py-3 text-sm font-bold text-[#07377F]">
                  {L('Renewal History', 'புதுப்பித்தல் வரலாறு')}
                </h3>
                <WelfareHistoryTable record={welfareRecord} lang={lang} />
              </div>
            </>
          ) : (
            <p className="rounded-xl border border-[#E2E8F0] bg-white p-8 text-center text-xs text-[#64748B]">
              {L('Not registered with the Tamil Nadu Welfare Board.', 'தமிழ்நாடு நல வாரியத்தில் பதிவு செய்யப்படவில்லை.')}
            </p>
          )}
        </div>
      )}

      {activeTab === 'renewals' && (
        <div className="overflow-hidden rounded-xl border border-[#E2E8F0] bg-white">
          <table className="w-full text-left text-xs">
            <thead className="bg-[#F4F7FB] text-[#64748B]">
              <tr>
                <th className="px-4 py-3 font-semibold">{t.common.receiptNo}</th>
                <th className="px-4 py-3 font-semibold">{t.payments.prevRenewalDate}</th>
                <th className="px-4 py-3 font-semibold">{t.members.paymentDate}</th>
                <th className="px-4 py-3 font-semibold">{t.idCard.validity}</th>
                <th className="px-4 py-3 text-right font-semibold">{t.common.amount}</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E2E8F0]">
              {memberRenewals.length === 0 ? (
                <tr>
                  <td colSpan={5} className="px-4 py-8 text-center text-[#64748B]">
                    {t.common.noRecords}
                  </td>
                </tr>
              ) : (
                memberRenewals.map((r) => (
                  <tr key={r.id}>
                    <td className="px-4 py-3 font-mono font-bold text-[#0870E8]">
                      {r.receiptNumber}
                    </td>
                    <td className="px-4 py-3 font-mono">
                      {formatDisplayDate(r.previousRenewalDate)}
                    </td>
                    <td className="px-4 py-3 font-mono">{formatDisplayDate(r.paymentDate)}</td>
                    <td className="px-4 py-3 font-mono text-[#078D51]">
                      {formatDisplayDate(r.validityEndDate)}
                    </td>
                    <td className="px-4 py-3 text-right font-mono font-bold tabular-nums">
                      {formatINR(r.amount)}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      )}

      {activeTab === 'donations' && (
        <div className="overflow-hidden rounded-xl border border-[#E2E8F0] bg-white">
          <table className="w-full text-left text-xs">
            <thead className="bg-[#F4F7FB] text-[#64748B]">
              <tr>
                <th className="px-4 py-3 font-semibold">{t.common.receiptNo}</th>
                <th className="px-4 py-3 font-semibold">{t.common.date}</th>
                <th className="px-4 py-3 font-semibold">{t.donations.description}</th>
                <th className="px-4 py-3 text-right font-semibold">{t.common.amount}</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E2E8F0]">
              {memberDonations.length === 0 ? (
                <tr>
                  <td colSpan={4} className="px-4 py-8 text-center text-[#64748B]">
                    {t.common.noRecords}
                  </td>
                </tr>
              ) : (
                memberDonations.map((d) => (
                  <tr key={d.id}>
                    <td className="px-4 py-3 font-mono font-bold text-[#0870E8]">
                      {d.receiptNumber}
                    </td>
                    <td className="px-4 py-3 font-mono">{formatDisplayDate(d.date)}</td>
                    <td className="px-4 py-3">{d.description}</td>
                    <td className="px-4 py-3 text-right font-mono font-bold text-[#078D51] tabular-nums">
                      {formatINR(d.amount)}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      )}

      {activeTab === 'documents' && (
        <div className="rounded-xl border border-[#E2E8F0] bg-white p-5">
          {memberDocs.length === 0 ? (
            <p className="py-6 text-center text-xs text-[#64748B]">{t.common.noRecords}</p>
          ) : (
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              {memberDocs.map((doc) => (
                <div
                  key={doc.id}
                  className="flex items-center justify-between rounded-lg border border-[#E2E8F0] p-3 text-xs"
                >
                  <div>
                    <p className="font-bold text-[#172554]">{doc.name}</p>
                    <p className="text-[#64748B]">
                      {valueLabel(doc.category, lang)} · {doc.fileType} · {doc.fileSize}
                    </p>
                  </div>
                  <span className="font-mono text-[11px] text-[#64748B]">
                    {formatDisplayDate(doc.uploadDate)}
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {activeTab === 'idcard' && (
        <div className="flex flex-col items-center gap-4 rounded-xl border border-[#E2E8F0] bg-white p-6">
          <div className="w-full max-w-sm overflow-hidden rounded-xl border-2 border-[#07377F] shadow-md">
            <div className="bg-[#07377F] px-4 py-2.5 text-white">
              <div className="flex items-center gap-2.5">
                <img
                  src={settings.logoUrl}
                  alt="Union Logo"
                  className="h-10 w-10 rounded-full bg-white object-contain"
                />
                <div className="min-w-0">
                  <p className="truncate text-[11px] font-bold text-[#FDE047]">
                    {settings.unionNameTa}
                  </p>
                  <p className="truncate text-[10px] text-white/90">{settings.unionNameEn}</p>
                </div>
              </div>
            </div>
            <div className="flex items-center justify-between gap-3 bg-white p-4 text-xs">
              <div className="flex items-center gap-3">
                <img
                  src={member.photoUrl}
                  alt={member.fullName}
                  className="h-16 w-16 rounded-lg border border-[#E2E8F0] object-cover"
                />
                <div>
                  <p className="font-mono text-xs font-extrabold text-[#0870E8]">{member.id}</p>
                  <p className="font-bold text-[#172554]">
                    {lang === 'ta' ? member.fullNameTa : member.fullName}
                  </p>
                  <p className="text-[#64748B]">
                    {lang === 'ta' ? member.occupationTa : member.occupation}
                  </p>
                  <p className="mt-1 font-mono text-[11px] text-[#078D51]">
                    {t.idCard.validity}: {formatDisplayDate(member.validityEndDate)}
                  </p>
                </div>
              </div>
              <QrCodeSvg value={`${member.id}|${member.status}`} size={68} />
            </div>
          </div>
          <button
            type="button"
            onClick={() => onOpenIdCard(member.id)}
            className="rounded-lg bg-[#0870E8] px-4 py-2 text-xs font-bold text-white"
          >
            {t.idCard.printCard}
          </button>
        </div>
      )}

      {activeTab === 'activity' && (
        <div className="rounded-xl border border-[#E2E8F0] bg-white p-5">
          <div className="divide-y divide-[#E2E8F0] text-xs">
            {activityLogs.slice(0, 5).map((log) => (
              <div key={log.id} className="flex items-center justify-between py-2.5">
                <span className="font-medium text-[#172554]">
                  {lang === 'ta' ? log.actionTa : log.actionEn}
                </span>
                <span className="font-mono text-[#64748B]">{log.timestamp}</span>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};
