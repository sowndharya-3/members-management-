import React, { useEffect, useMemo, useState } from 'react';
import {
  CheckCircle2,
  Eye,
  FileText,
  Pencil,
  Printer,
  Save,
  Upload,
  UserPlus,
  X,
} from 'lucide-react';
import {
  Gender,
  Language,
  Member,
  PaymentMethod,
  PaymentRecord,
  ReceiptModalData,
  ReceiptParticulars,
  UnionDocument,
  UnionSettings,
  WelfareBoardRecord,
  WelfareCategory,
} from '../../types/union';
import { getT } from '../../i18n/translations';
import { DISTRICTS, WELFARE_CATEGORIES, makeMemberAvatar } from '../../data/mockData';
import {
  TODAY,
  ageFromDob,
  amountInWords,
  formatFullAddress,
  computeValidityEndDate,
  formatDisplayDate,
  formatINR,
  generateNextMemberId,
  generateReceiptNumber,
  receiptTotal,
  welfareNextRenewalDate,
} from '../../utils/calculations';
import { ConfirmModal } from '../common/ConfirmModal';

export interface RegistrationPayment {
  particulars: ReceiptParticulars;
  date: string;
  method: PaymentMethod;
  referenceNumber: string;
}

interface NewMemberPageProps {
  lang: Language;
  members: Member[];
  payments: PaymentRecord[];
  settings: UnionSettings;
  onRegisterMember: (
    member: Member,
    payment: RegistrationPayment | null,
    welfare: WelfareBoardRecord | null,
    documents: Omit<UnionDocument, 'id' | 'uploadedBy'>[]
  ) => ReceiptModalData | null;
  onAddOccupation: (occ: { en: string; ta: string }) => void;
  onOpenReceipt: (receipt: ReceiptModalData) => void;
  onViewProfile: (memberId: string) => void;
}

const OTHER_OCC = '__other__';
type DocKey = 'docAadhaar' | 'docWelfareCard' | 'docBankPassbook';
const DOC_NAMES: Record<DocKey, string> = {
  docAadhaar: 'Aadhaar Copy',
  docWelfareCard: 'Welfare Board Card',
  docBankPassbook: 'Bank Passbook',
};
const DRAFT_KEY = 'mplu-member-draft';

const emptyForm = (settings: UnionSettings) => ({
  joiningDate: TODAY,
  collectPayment: true,
  admissionFee: settings.registrationFee,
  annualSubscription: settings.annualRenewalFee,
  welfareFund: 0,
  paymentMethod: 'Cash' as PaymentMethod,
  referenceNumber: '',
  photo: '',
  docAadhaar: true,
  docWelfareCard: false,
  docBankPassbook: false,
  // ponytail: prototype keeps file name/type/size only; the file itself goes to storage once a backend exists
  docFiles: {} as Partial<Record<DocKey, { name: string; type: UnionDocument['fileType']; size: string }>>,
  fullName: '',
  fullNameTa: '',
  fatherOrHusbandName: '',
  dateOfBirth: '',
  gender: 'Male' as Gender,
  occupationKey: settings.occupations[0]?.en || OTHER_OCC,
  otherOccupationEn: '',
  otherOccupationTa: '',
  saveOccupation: true,
  experienceYears: '',
  address: '',
  village: '',
  panchayat: '',
  taluk: 'Sivagangai',
  district: DISTRICTS[0],
  state: 'Tamil Nadu',
  postalCode: '',
  mobileNumber: '',
  aadhaarNumber: '',
  hasWelfare: 'no' as 'yes' | 'no',
  wbRegNumber: '',
  wbOriginalDate: '',
  wbLastRenewal: '',
  wbCategory: 'BC' as WelfareCategory,
  nomineeName: '',
  nomineeRelation: '',
  declarationAccepted: false,
  declarationPlace: 'Sivagangai',
  declarationDate: TODAY,
  approvedBy: settings.authorizedSignatoryName,
  remarks: '',
});

type FormState = ReturnType<typeof emptyForm>;

const inputCls =
  'w-full rounded-lg border border-[#E2E8F0] bg-white px-3 py-2 text-sm focus:border-[#0870E8] focus:outline-none';

const Field: React.FC<{
  id: string;
  label: string;
  required?: boolean;
  error?: string;
  className?: string;
  children: React.ReactNode;
}> = ({ id, label, required, error, className, children }) => (
  <div className={className}>
    <label htmlFor={id} className="mb-1 block text-xs font-bold text-[#172554]">
      {label} {required && <span className="text-[#E32636]">*</span>}
    </label>
    {children}
    {error && <p className="mt-1 text-xs font-medium text-[#E32636]">{error}</p>}
  </div>
);

const Section: React.FC<{ n: string; title: string; children: React.ReactNode }> = ({
  n,
  title,
  children,
}) => (
  <div className="rounded-xl border border-[#E2E8F0] bg-white p-5">
    <h3 className="mb-4 border-b border-[#E2E8F0] pb-2.5 text-sm font-bold text-[#07377F]">
      {n}. {title}
    </h3>
    {children}
  </div>
);

export const NewMemberPage: React.FC<NewMemberPageProps> = ({
  lang,
  members,
  payments,
  settings,
  onRegisterMember,
  onAddOccupation,
  onOpenReceipt,
  onViewProfile,
}) => {
  const t = getT(lang);
  const L = (en: string, ta: string) => (lang === 'ta' ? ta : en);
  const LB = (en: string, ta: string) => (lang === 'ta' ? `${ta} (${en})` : `${en} (${ta})`);

  const generatedId = useMemo(
    () => generateNextMemberId(members, settings.memberIdPrefix),
    [members, settings.memberIdPrefix]
  );

  const [form, setForm] = useState<FormState>(() => emptyForm(settings));
  const set = <K extends keyof FormState>(key: K, value: FormState[K]) =>
    setForm((f) => ({ ...f, [key]: value }));

  const [errors, setErrors] = useState<Record<string, string>>({});
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [previewOpen, setPreviewOpen] = useState(false);
  const [printOnOpen, setPrintOnOpen] = useState(false);
  const [savedMember, setSavedMember] = useState<Member | null>(null);
  const [savedReceipt, setSavedReceipt] = useState<ReceiptModalData | null>(null);
  const [hasDraft, setHasDraft] = useState(() => !!localStorage.getItem(DRAFT_KEY));

  const receiptNumberPreview = generateReceiptNumber(
    payments,
    settings.receiptNumberPrefix,
    form.joiningDate || TODAY
  );
  const particulars: ReceiptParticulars = {
    admissionFee: Number(form.admissionFee) || 0,
    annualSubscription: Number(form.annualSubscription) || 0,
    welfareFund: Number(form.welfareFund) || 0,
    periodFrom: Number((form.joiningDate || TODAY).slice(0, 4)),
    periodTo: Number((form.joiningDate || TODAY).slice(0, 4)) + 1,
  };
  const registrationAmount = receiptTotal(particulars);
  const age = ageFromDob(form.dateOfBirth);

  const occupation =
    form.occupationKey === OTHER_OCC
      ? { en: form.otherOccupationEn.trim(), ta: form.otherOccupationTa.trim() || form.otherOccupationEn.trim() }
      : settings.occupations.find((o) => o.en === form.occupationKey) || { en: '', ta: '' };

  const wbNextRenewal =
    form.hasWelfare === 'yes' && (form.wbLastRenewal || form.wbOriginalDate)
      ? welfareNextRenewalDate(form.wbLastRenewal || form.wbOriginalDate)
      : '';

  useEffect(() => {
    if (previewOpen && printOnOpen) {
      setPrintOnOpen(false);
      window.setTimeout(() => window.print(), 50);
    }
  }, [previewOpen, printOnOpen]);

  const validate = () => {
    const req = t.common.required;
    const next: Record<string, string> = {};
    if (!form.fullName.trim()) next.fullName = req;
    if (!form.fatherOrHusbandName.trim()) next.fatherOrHusbandName = req;
    if (!form.dateOfBirth) next.dateOfBirth = req;
    if (!/^\d{10}$/.test(form.mobileNumber)) next.mobileNumber = L('Enter 10-digit mobile number', '10 இலக்க கைபேசி எண்ணை உள்ளிடவும்');
    if (form.aadhaarNumber && !/^\d{12}$/.test(form.aadhaarNumber.replace(/\s/g, '')))
      next.aadhaarNumber = L('Aadhaar must be 12 digits', 'ஆதார் எண் 12 இலக்கங்கள் இருக்க வேண்டும்');
    if (!form.address.trim()) next.address = req;
    if (!form.village.trim()) next.village = req;
    if (!/^\d{6}$/.test(form.postalCode)) next.postalCode = L('Enter 6-digit PIN code', '6 இலக்க அஞ்சல் குறியீடு');
    if (!occupation.en) next.occupation = L('Enter the occupation', 'தொழிலை உள்ளிடவும்');
    if (form.hasWelfare === 'yes') {
      if (!form.wbRegNumber.trim()) next.wbRegNumber = req;
      if (!form.wbOriginalDate) next.wbOriginalDate = req;
    }
    if (!form.nomineeName.trim()) next.nomineeName = req;
    if (!form.declarationAccepted) next.declaration = L('Applicant declaration must be accepted', 'உறுதிமொழியை ஏற்க வேண்டும்');
    setErrors(next);
    return Object.keys(next).length === 0;
  };

  const handlePhotoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => typeof reader.result === 'string' && set('photo', reader.result);
    reader.readAsDataURL(file);
  };

  const buildMember = (): Member => {
    const initials =
      form.fullName.trim().split(/\s+/).map((s) => s[0]?.toUpperCase() || '').join('').slice(0, 2) || 'MP';
    const validityEnd = computeValidityEndDate(form.joiningDate, settings.validityMonths);
    const paidNow = form.collectPayment && particulars.annualSubscription > 0;
    return {
      id: generatedId,
      fullName: form.fullName.trim(),
      fullNameTa: form.fullNameTa.trim() || form.fullName.trim(),
      fatherOrHusbandName: form.fatherOrHusbandName.trim(),
      dateOfBirth: form.dateOfBirth,
      gender: form.gender,
      mobileNumber: form.mobileNumber,
      altMobileNumber: '',
      aadhaarNumber: form.aadhaarNumber.replace(/\s/g, '').replace(/(\d{4})(?=\d)/g, '$1 '),
      occupation: occupation.en,
      occupationTa: occupation.ta,
      experienceYears: Number(form.experienceYears) || 0,
      address: form.address.trim(),
      village: form.village.trim(),
      panchayat: form.panchayat.trim(),
      taluk: form.taluk.trim(),
      district: form.district,
      state: form.state.trim(),
      postalCode: form.postalCode,
      nomineeName: form.nomineeName.trim(),
      nomineeRelation: form.nomineeRelation.trim(),
      hasWelfareBoardCard: form.hasWelfare === 'yes',
      documentsSubmitted: {
        aadhaar: form.docAadhaar,
        welfareBoardCard: form.docWelfareCard,
        bankPassbook: form.docBankPassbook,
      },
      declarationPlace: form.declarationPlace.trim(),
      approvedBy: form.approvedBy.trim(),
      photoUrl: form.photo || makeMemberAvatar(initials, '#07377F'),
      joiningDate: form.joiningDate,
      registrationDate: form.joiningDate,
      status: 'Active',
      paymentStatus: paidNow ? 'Paid' : 'Pending',
      lastRenewalDate: form.joiningDate,
      renewalDueDate: validityEnd,
      validityEndDate: validityEnd,
      remarks: form.remarks.trim(),
    };
  };

  const handleConfirmRegister = () => {
    const member = buildMember();
    if (form.occupationKey === OTHER_OCC && form.saveOccupation) onAddOccupation(occupation);
    const welfare: WelfareBoardRecord | null =
      form.hasWelfare === 'yes'
        ? {
            memberId: member.id,
            regNumber: form.wbRegNumber.trim(),
            category: form.wbCategory,
            originalRegDate: form.wbOriginalDate,
            lastRenewalDate: form.wbLastRenewal,
            nextRenewalDate: wbNextRenewal,
            remarks: '',
            history: [],
          }
        : null;
    const receipt = onRegisterMember(
      member,
      form.collectPayment && registrationAmount > 0
        ? {
            particulars,
            date: form.joiningDate,
            method: form.paymentMethod,
            referenceNumber: form.referenceNumber.trim(),
          }
        : null,
      welfare,
      (Object.keys(form.docFiles) as DocKey[])
        .filter((k) => form[k] && form.docFiles[k])
        .map((k) => ({
          scope: 'member' as const,
          memberId: member.id,
          memberName: member.fullName,
          name: `${DOC_NAMES[k]} - ${member.id}`,
          category: 'Membership-Related Documents',
          description: form.docFiles[k]!.name,
          uploadDate: form.joiningDate,
          fileType: form.docFiles[k]!.type,
          fileSize: form.docFiles[k]!.size,
        }))
    );
    localStorage.removeItem(DRAFT_KEY);
    setHasDraft(false);
    setConfirmOpen(false);
    setPreviewOpen(false);
    setSavedMember(member);
    setSavedReceipt(receipt);
  };

  const resetForm = () => {
    setForm(emptyForm(settings));
    setSavedMember(null);
    setSavedReceipt(null);
    setErrors({});
  };

  const saveDraft = () => {
    localStorage.setItem(DRAFT_KEY, JSON.stringify(form));
    setHasDraft(true);
  };

  const loadDraft = () => {
    const raw = localStorage.getItem(DRAFT_KEY);
    if (raw) setForm({ ...emptyForm(settings), ...JSON.parse(raw) });
  };

  const occupationLabel = lang === 'ta' ? occupation.ta || occupation.en : occupation.en;
  const genderLabel: Record<Gender, string> = {
    Male: L('Male', 'ஆண்'),
    Female: L('Female', 'பெண்'),
    Transgender: L('Transgender', 'திருநங்கை'),
  };

  return (
    <div className="space-y-6">
      {/* Header with live Membership ID */}
      <div className="flex flex-col justify-between gap-4 rounded-xl border border-[#E2E8F0] bg-white p-5 sm:flex-row sm:items-center">
        <div>
          <h2 className="text-xl font-extrabold text-[#07377F]">
            {L('Membership Application Form', 'உறுப்பினர் சேர்க்கை விண்ணப்பப் படிவம்')}
          </h2>
          <p className="mt-0.5 text-xs text-[#64748B] sm:text-sm">{t.members.regSubtitle}</p>
        </div>
        <div className="rounded-lg border border-[#BFDBFE] bg-[#EFF6FF] px-4 py-2 text-right">
          <p className="text-[11px] font-semibold text-[#0870E8]">
            {L('Membership ID (auto-generated)', 'உறுப்பினர் எண் (தானியங்கி)')}
          </p>
          <p className="font-mono text-lg font-extrabold text-[#07377F]">{generatedId}</p>
        </div>
      </div>

      {hasDraft && !savedMember && (
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[#FDE68A] bg-[#FFFBEB] px-4 py-3 text-xs font-semibold text-[#92400E]">
          <span>{L('A saved draft is available.', 'சேமிக்கப்பட்ட வரைவு உள்ளது.')}</span>
          <div className="flex gap-2">
            <button type="button" onClick={loadDraft} className="rounded-lg bg-[#F59E0B] px-3 py-1.5 font-bold text-white">
              {L('Load Draft', 'வரைவைத் திற')}
            </button>
            <button
              type="button"
              onClick={() => {
                localStorage.removeItem(DRAFT_KEY);
                setHasDraft(false);
              }}
              className="rounded-lg border border-[#FDE68A] bg-white px-3 py-1.5 font-bold"
            >
              {L('Discard', 'நீக்கு')}
            </button>
          </div>
        </div>
      )}

      {savedMember && (
        <div className="flex flex-col items-start justify-between gap-4 rounded-xl border border-[#A7F3D0] bg-[#ECFDF5] p-5 sm:flex-row sm:items-center">
          <div className="flex items-center gap-3">
            <CheckCircle2 className="h-7 w-7 shrink-0 text-[#078D51]" />
            <div>
              <h3 className="text-sm font-bold text-[#078D51]">
                {t.common.successTitle} · {savedMember.id} ({savedMember.fullName})
              </h3>
              <p className="text-xs text-[#172554]">
                {savedReceipt ? `${t.common.receiptNo}: ${savedReceipt.receiptNumber}` : t.common.pending}
                {savedMember.hasWelfareBoardCard && ` · ${L('Welfare Board record created', 'நலவாரியப் பதிவு உருவாக்கப்பட்டது')}`}
              </p>
            </div>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            {savedReceipt && (
              <button
                type="button"
                onClick={() => onOpenReceipt(savedReceipt)}
                className="rounded-lg bg-[#078D51] px-3 py-2 text-xs font-bold text-white hover:bg-[#067242]"
              >
                {L('View Receipt', 'ரசீதைக் காண்க')}
              </button>
            )}
            <button
              type="button"
              onClick={() => onViewProfile(savedMember.id)}
              className="rounded-lg bg-[#0870E8] px-3 py-2 text-xs font-bold text-white hover:bg-[#065cc2]"
            >
              {t.members.viewProfile}
            </button>
            <button
              type="button"
              onClick={resetForm}
              className="rounded-lg border border-[#E2E8F0] bg-white px-3 py-2 text-xs font-bold text-[#172554] hover:bg-slate-50"
            >
              + {t.nav.newMember}
            </button>
          </div>
        </div>
      )}

      <form
        onSubmit={(e) => {
          e.preventDefault();
          if (validate()) setConfirmOpen(true);
        }}
        className="grid grid-cols-1 gap-6 xl:grid-cols-12"
      >
        <div className="space-y-6 xl:col-span-8">
          {/* B. Personal */}
          <Section n="B" title={L('Personal Information', 'தனிப்பட்ட விவரங்கள்')}>
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <Field id="m-name" label={L('Full Name (as per Aadhaar)', 'முழுப் பெயர் (ஆதார் அட்டையில் உள்ளபடி)')} required error={errors.fullName}>
                <input id="m-name" className={inputCls} value={form.fullName} onChange={(e) => set('fullName', e.target.value)} placeholder="e.g. Arumugam V" />
              </Field>
              <Field id="m-name-ta" label={L('Full Name (Tamil)', 'முழுப் பெயர் (தமிழில்)')}>
                <input id="m-name-ta" className={inputCls} value={form.fullNameTa} onChange={(e) => set('fullNameTa', e.target.value)} placeholder="எ.கா. ஆறுமுகம் வ" />
              </Field>
              <Field id="m-father" label={L('Father / Husband Name', 'தந்தை / கணவர் பெயர்')} required error={errors.fatherOrHusbandName}>
                <input id="m-father" className={inputCls} value={form.fatherOrHusbandName} onChange={(e) => set('fatherOrHusbandName', e.target.value)} />
              </Field>
              <div className="grid grid-cols-2 gap-3">
                <Field id="m-dob" label={L('Date of Birth', 'பிறந்த தேதி')} required error={errors.dateOfBirth}>
                  <input id="m-dob" type="date" className={`${inputCls} font-mono text-xs`} value={form.dateOfBirth} max={TODAY} onChange={(e) => set('dateOfBirth', e.target.value)} />
                </Field>
                <Field id="m-age" label={L('Age (auto)', 'வயது (தானியங்கி)')}>
                  <input id="m-age" readOnly className={`${inputCls} bg-[#F4F7FB] font-mono font-bold`} value={age === null ? '—' : `${age}`} />
                </Field>
              </div>
              <div className="sm:col-span-2">
                <p className="mb-1 text-xs font-bold text-[#172554]">{L('Gender', 'பாலினம்')}</p>
                <div className="flex flex-wrap gap-2">
                  {(['Male', 'Female', 'Transgender'] as Gender[]).map((g) => (
                    <label key={g} className={`inline-flex cursor-pointer items-center gap-2 rounded-lg border px-3 py-2 text-xs font-semibold ${form.gender === g ? 'border-[#0870E8] bg-[#EFF6FF] text-[#07377F]' : 'border-[#E2E8F0]'}`}>
                      <input type="radio" name="gender" checked={form.gender === g} onChange={() => set('gender', g)} className="accent-[#0870E8]" />
                      {genderLabel[g]}
                    </label>
                  ))}
                </div>
              </div>
            </div>
          </Section>

          {/* C. Occupation */}
          <Section n="C" title={L('Occupation & Experience', 'செய்யும் தொழில் & அனுபவம்')}>
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <Field id="m-occ" label={L('Occupation / Profession', 'தொழில்')} required error={errors.occupation}>
                <select id="m-occ" className={inputCls} value={form.occupationKey} onChange={(e) => set('occupationKey', e.target.value)}>
                  {settings.occupations.map((o) => (
                    <option key={o.en} value={o.en}>
                      {lang === 'ta' ? `${o.ta} (${o.en})` : `${o.en} (${o.ta})`}
                    </option>
                  ))}
                  <option value={OTHER_OCC}>{L('Other – Enter Occupation', 'பிற – தொழிலை உள்ளிடவும்')}</option>
                </select>
              </Field>
              <Field id="m-exp" label={L('Work Experience (Years)', 'அனுபவம் (ஆண்டுகள்)')}>
                <input id="m-exp" type="number" min={0} max={70} className={`${inputCls} font-mono`} value={form.experienceYears} onChange={(e) => set('experienceYears', e.target.value)} />
              </Field>
              {form.occupationKey === OTHER_OCC && (
                <div className="grid grid-cols-1 gap-3 rounded-lg border border-dashed border-[#0870E8] bg-[#EFF6FF]/50 p-3 sm:col-span-2 sm:grid-cols-2">
                  <Field id="m-occ-en" label={L('Occupation (English)', 'தொழில் (ஆங்கிலம்)')} required>
                    <input id="m-occ-en" className={inputCls} value={form.otherOccupationEn} onChange={(e) => set('otherOccupationEn', e.target.value)} placeholder="e.g. Scaffolding Worker" />
                  </Field>
                  <Field id="m-occ-ta" label={L('Occupation (Tamil)', 'தொழில் (தமிழில்)')}>
                    <input id="m-occ-ta" className={inputCls} value={form.otherOccupationTa} onChange={(e) => set('otherOccupationTa', e.target.value)} placeholder="எ.கா. சாரம் கட்டுபவர்" />
                  </Field>
                  <label className="inline-flex items-center gap-2 text-xs font-semibold text-[#172554] sm:col-span-2">
                    <input type="checkbox" checked={form.saveOccupation} onChange={(e) => set('saveOccupation', e.target.checked)} className="accent-[#0870E8]" />
                    {L('Add this occupation to the dropdown list for future registrations', 'இந்தத் தொழிலை எதிர்காலப் பதிவுகளுக்கான பட்டியலில் சேர்க்கவும்')}
                  </label>
                </div>
              )}
            </div>
          </Section>

          {/* D + E. Address & Contact */}
          <Section n="D" title={L('Address & Contact Information', 'முழு முகவரி & தொடர்பு விவரங்கள்')}>
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
              <Field id="m-addr" label={L('Door No. / Street', 'கதவு எண் / தெரு')} required error={errors.address} className="sm:col-span-3">
                <input id="m-addr" className={inputCls} value={form.address} onChange={(e) => set('address', e.target.value)} />
              </Field>
              <Field id="m-village" label={L('Village / Ward', 'கிராமம் / வார்டு')} required error={errors.village}>
                <input id="m-village" className={inputCls} value={form.village} onChange={(e) => set('village', e.target.value)} />
              </Field>
              <Field id="m-panchayat" label={L('Panchayat', 'ஊராட்சி')}>
                <input id="m-panchayat" className={inputCls} value={form.panchayat} onChange={(e) => set('panchayat', e.target.value)} />
              </Field>
              <Field id="m-taluk" label={L('Taluk', 'வட்டம்')}>
                <input id="m-taluk" className={inputCls} value={form.taluk} onChange={(e) => set('taluk', e.target.value)} />
              </Field>
              <Field id="m-district" label={L('District', 'மாவட்டம்')}>
                <select id="m-district" className={inputCls} value={form.district} onChange={(e) => set('district', e.target.value)}>
                  {DISTRICTS.map((d) => (
                    <option key={d} value={d}>{d}</option>
                  ))}
                </select>
              </Field>
              <Field id="m-state" label={L('State', 'மாநிலம்')}>
                <input id="m-state" className={inputCls} value={form.state} onChange={(e) => set('state', e.target.value)} />
              </Field>
              <Field id="m-pin" label={L('PIN Code', 'அஞ்சல் குறியீடு')} required error={errors.postalCode}>
                <input id="m-pin" maxLength={6} className={`${inputCls} font-mono`} value={form.postalCode} onChange={(e) => set('postalCode', e.target.value.replace(/\D/g, ''))} />
              </Field>
              <Field id="m-mobile" label={L('Mobile Number', 'கைபேசி எண்')} required error={errors.mobileNumber}>
                <input id="m-mobile" type="tel" maxLength={10} className={`${inputCls} font-mono`} value={form.mobileNumber} onChange={(e) => set('mobileNumber', e.target.value.replace(/\D/g, ''))} placeholder="9876543210" />
              </Field>
              <Field id="m-aadhaar" label={L('Aadhaar Number', 'ஆதார் எண்')} error={errors.aadhaarNumber} className="sm:col-span-2">
                <input id="m-aadhaar" maxLength={14} className={`${inputCls} font-mono tracking-wider`} value={form.aadhaarNumber} onChange={(e) => set('aadhaarNumber', e.target.value.replace(/[^\d ]/g, ''))} placeholder="XXXX XXXX XXXX" />
              </Field>
            </div>
          </Section>

          {/* F. Welfare Board */}
          <Section n="F" title={L('Tamil Nadu Welfare Board Card Details', 'தமிழ்நாடு நல வாரிய அட்டை விவரம்')}>
            <p className="mb-2 text-xs font-bold text-[#172554]">
              {L('Does the member have a Tamil Nadu Welfare Board Card?', 'உறுப்பினரிடம் தமிழ்நாடு நல வாரிய அட்டை உள்ளதா?')}
            </p>
            <div className="flex gap-2">
              {(['yes', 'no'] as const).map((v) => (
                <label key={v} className={`inline-flex cursor-pointer items-center gap-2 rounded-lg border px-4 py-2 text-xs font-bold ${form.hasWelfare === v ? 'border-[#0870E8] bg-[#EFF6FF] text-[#07377F]' : 'border-[#E2E8F0]'}`}>
                  <input type="radio" name="has-wb" checked={form.hasWelfare === v} onChange={() => set('hasWelfare', v)} className="accent-[#0870E8]" />
                  {v === 'yes' ? 'Yes (உள்ளது)' : 'No (இல்லை)'}
                </label>
              ))}
            </div>
            {form.hasWelfare === 'yes' ? (
              <div className="mt-4 grid grid-cols-1 gap-4 rounded-lg border border-[#BFDBFE] bg-[#F8FBFF] p-4 sm:grid-cols-2">
                <Field id="wb-reg" label={L('Welfare Board Registration Number', 'நல வாரியப் பதிவு எண்')} required error={errors.wbRegNumber}>
                  <input id="wb-reg" className={`${inputCls} font-mono`} value={form.wbRegNumber} onChange={(e) => set('wbRegNumber', e.target.value)} placeholder="TNCWWB/SVG/2026/00001" />
                </Field>
                <Field id="wb-cat" label={L('Welfare Board Category', 'நல வாரியப் பிரிவு')}>
                  <select id="wb-cat" className={inputCls} value={form.wbCategory} onChange={(e) => set('wbCategory', e.target.value as WelfareCategory)}>
                    {WELFARE_CATEGORIES.map((c) => (
                      <option key={c} value={c}>{c}</option>
                    ))}
                  </select>
                </Field>
                <Field id="wb-orig" label={L('Original Registration Date', 'பதிவு செய்யப்பட்ட தேதி')} required error={errors.wbOriginalDate}>
                  <input id="wb-orig" type="date" max={TODAY} className={`${inputCls} font-mono text-xs`} value={form.wbOriginalDate} onChange={(e) => set('wbOriginalDate', e.target.value)} />
                </Field>
                <Field id="wb-last" label={L('Last Renewal Date (if renewed)', 'இறுதி புதுப்பித்தல் தேதி (இருந்தால்)')}>
                  <input id="wb-last" type="date" max={TODAY} min={form.wbOriginalDate} className={`${inputCls} font-mono text-xs`} value={form.wbLastRenewal} onChange={(e) => set('wbLastRenewal', e.target.value)} />
                </Field>
                <div className="rounded-lg border border-[#A7F3D0] bg-[#ECFDF5] px-3 py-2 sm:col-span-2">
                  <p className="text-xs font-semibold text-[#078D51]">
                    {L('Next Renewal Date (5-year validity, calculated)', 'அடுத்த புதுப்பித்தல் தேதி (5 ஆண்டு செல்லுபடி)')}
                  </p>
                  <p className="font-mono text-base font-extrabold text-[#078D51]">
                    {wbNextRenewal ? formatDisplayDate(wbNextRenewal) : '—'}
                  </p>
                </div>
              </div>
            ) : (
              <p className="mt-3 text-xs text-[#64748B]">
                {L('Member will be saved as not registered with the Welfare Board.', 'உறுப்பினர் நல வாரியத்தில் பதிவு செய்யாதவராகச் சேமிக்கப்படுவார்.')}
              </p>
            )}
          </Section>

          {/* G. Nominee */}
          <Section n="G" title={L('Nominee Information', 'வாரிசுதாரர் (Nominee) விவரம்')}>
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <Field id="m-nominee" label={L('Nominee Name', 'வாரிசுதாரர் பெயர்')} required error={errors.nomineeName}>
                <input id="m-nominee" className={inputCls} value={form.nomineeName} onChange={(e) => set('nomineeName', e.target.value)} />
              </Field>
              <Field id="m-relation" label={L('Relationship with Member', 'உறவு')}>
                <input id="m-relation" className={inputCls} value={form.nomineeRelation} onChange={(e) => set('nomineeRelation', e.target.value)} placeholder={L('e.g. Wife, Son', 'எ.கா. மனைவி, மகன்')} />
              </Field>
            </div>
          </Section>

          {/* H. Declaration & Office Approval */}
          <Section n="H" title={L('Declaration & Office Approval', 'உறுதிமொழி & அலுவலக ஒப்புதல்')}>
            <div className="rounded-lg border-l-4 border-[#07377F] bg-[#F4F7FB] p-4 text-xs leading-relaxed text-[#172554]">
              <p className="mb-1 font-bold text-[#07377F]">உறுதிமொழி (DECLARATION)</p>
              <p>
                மேற்கண்ட விவரங்கள் அனைத்தும் என் அறிவிற்கு எட்டியவரை உண்மையானவை என உறுதியளிக்கிறேன்.{' '}
                {settings.unionNameTa} (பதிவு எண்: {settings.regNumber}) விதிகள் மற்றும் துணை விதிகளுக்குக்
                கட்டுப்பட்டு நடப்பேன் என்றும், சங்கத்தின் சந்தாத் தொகையை முறையாகச் செலுத்துவேன் என்றும் உறுதி கூறுகிறேன்.
              </p>
              {lang === 'en' && (
                <p className="mt-1 text-[#64748B]">
                  I declare that the above details are true to the best of my knowledge, and I agree to abide by
                  the rules and bye-laws of the union and to pay the subscription regularly.
                </p>
              )}
            </div>
            <label className="mt-3 inline-flex items-center gap-2 text-xs font-semibold text-[#172554]">
              <input type="checkbox" checked={form.declarationAccepted} onChange={(e) => set('declarationAccepted', e.target.checked)} className="accent-[#078D51]" />
              {L('Applicant has signed / given thumb impression on the declaration', 'விண்ணப்பதாரர் கையொப்பம் / இடது கை பெருவிரல் ரேகை இட்டுள்ளார்')}
            </label>
            {errors.declaration && <p className="mt-1 text-xs font-medium text-[#E32636]">{errors.declaration}</p>}
            <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-3">
              <Field id="m-place" label={L('Place', 'இடம்')}>
                <input id="m-place" className={inputCls} value={form.declarationPlace} onChange={(e) => set('declarationPlace', e.target.value)} />
              </Field>
              <Field id="m-decl-date" label={L('Date', 'நாள்')}>
                <input id="m-decl-date" type="date" className={`${inputCls} font-mono text-xs`} value={form.declarationDate} onChange={(e) => set('declarationDate', e.target.value)} />
              </Field>
              <Field id="m-approved" label={L('Approved By (Office Use)', 'ஒப்புதல் அளித்தவர் (அலுவலகம்)')}>
                <input id="m-approved" className={inputCls} value={form.approvedBy} onChange={(e) => set('approvedBy', e.target.value)} />
              </Field>
            </div>
            <div className="mt-4 grid grid-cols-2 gap-4 text-center text-[11px] font-bold text-[#64748B]">
              <div className="rounded-lg border border-dashed border-[#CBD5E1] py-5">{L('Union Seal', 'சங்க முத்திரை')}</div>
              <div className="rounded-lg border border-dashed border-[#CBD5E1] py-5">{L('Chairman / Secretary Signature', 'தலைவர் / செயலாளர் கையொப்பம்')}</div>
            </div>
          </Section>
        </div>

        {/* A. Membership information (right column) */}
        <div className="space-y-6 xl:col-span-4">
          <Section n="A" title={L('Membership Information', 'உறுப்பினர் விவரம்')}>
            <div className="space-y-3 text-xs">
              <div className="flex items-center gap-4">
                <img
                  src={form.photo || makeMemberAvatar((form.fullName.trim().slice(0, 2) || 'MP').toUpperCase(), '#07377F')}
                  alt={L('Applicant photograph', 'விண்ணப்பதாரர் புகைப்படம்')}
                  className="h-28 w-24 rounded-lg border border-[#E2E8F0] object-cover"
                />
                <label className="inline-flex cursor-pointer items-center gap-2 rounded-lg border border-[#0870E8] bg-[#EFF6FF] px-3 py-2 font-bold text-[#0870E8] hover:bg-[#0870E8] hover:text-white">
                  <Upload className="h-3.5 w-3.5" />
                  <span>{L('Upload Photo', 'புகைப்படம்')}</span>
                  <input type="file" accept="image/*" onChange={handlePhotoUpload} className="hidden" />
                </label>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <Field id="m-id" label={L('Membership ID', 'உறுப்பினர் எண்')}>
                  <input id="m-id" readOnly className={`${inputCls} bg-[#F4F7FB] font-mono font-bold text-[#07377F]`} value={generatedId} />
                </Field>
                <Field id="m-join" label={L('Joining Date', 'சேர்ந்த தேதி')}>
                  <input id="m-join" type="date" className={`${inputCls} font-mono text-xs`} value={form.joiningDate} onChange={(e) => set('joiningDate', e.target.value)} />
                </Field>
              </div>

              <div>
                <p className="mb-1 font-bold text-[#172554]">{L('Documents Attached', 'இணைக்கப்பட்ட நகல்கள்')}</p>
                {(
                  [
                    ['docAadhaar', L('Aadhaar Copy', 'ஆதார் நகல்')],
                    ['docWelfareCard', L('Welfare Board Card', 'நல வாரிய அட்டை')],
                    ['docBankPassbook', L('Bank Passbook', 'வங்கிப் புத்தகம்')],
                  ] as const
                ).map(([key, label]) => (
                  <div key={key} className="mb-1.5 flex flex-wrap items-center justify-between gap-2">
                    <label className="inline-flex items-center gap-1.5 font-semibold">
                      <input type="checkbox" checked={form[key]} onChange={(e) => set(key, e.target.checked)} className="accent-[#0870E8]" />
                      {label}
                    </label>
                    <label className="inline-flex max-w-[60%] cursor-pointer items-center gap-1 rounded-md border border-dashed border-[#CBD5E1] bg-[#F4F7FB] px-2 py-1 text-[11px] font-semibold text-[#0870E8] hover:border-[#0870E8]">
                      <Upload className="h-3 w-3 shrink-0" />
                      <span className="truncate">{form.docFiles[key]?.name || L('Upload', 'பதிவேற்று')}</span>
                      <input
                        type="file"
                        accept=".pdf,.jpg,.jpeg,.png"
                        className="hidden"
                        onChange={(e) => {
                          const file = e.target.files?.[0];
                          if (!file) return;
                          const ext = file.name.split('.').pop()?.toUpperCase();
                          const type: UnionDocument['fileType'] = ext === 'PDF' ? 'PDF' : ext === 'PNG' ? 'PNG' : 'JPG';
                          const size = file.size >= 1048576 ? `${(file.size / 1048576).toFixed(1)} MB` : `${Math.max(1, Math.round(file.size / 1024))} KB`;
                          setForm((prev) => ({ ...prev, [key]: true, docFiles: { ...prev.docFiles, [key]: { name: file.name, type, size } } }));
                        }}
                      />
                    </label>
                  </div>
                ))}
              </div>

              {/* Subscription receipt particulars collected at joining */}
              <div className="rounded-lg border border-[#E2E8F0] p-3">
                <label className="mb-2 flex items-center justify-between font-bold text-[#07377F]">
                  <span>{L('Collect payment now', 'இப்போது கட்டணம் பெறுக')}</span>
                  <input type="checkbox" checked={form.collectPayment} onChange={(e) => set('collectPayment', e.target.checked)} className="h-4 w-4 accent-[#078D51]" />
                </label>
                {form.collectPayment && (
                  <div className="space-y-2">
                    <div className="flex items-center justify-between rounded bg-[#F4F7FB] px-2 py-1.5">
                      <span className="text-[#64748B]">{L('Subscription Receipt No.', 'சந்தா ரசீது எண்')}</span>
                      <span className="font-mono font-bold text-[#0870E8]">{receiptNumberPreview}</span>
                    </div>
                    {(
                      [
                        ['admissionFee', LB('Admission Fee', 'சேர்க்கைக் கட்டணம்')],
                        ['annualSubscription', `${LB('Annual Subscription', 'சந்தாத் தொகை')} ${particulars.periodFrom}-${particulars.periodTo}`],
                        ['welfareFund', LB('Welfare / Other Fund', 'நலநிதி / இதர')],
                      ] as const
                    ).map(([key, label]) => (
                      <div key={key} className="flex items-center justify-between gap-2">
                        <label htmlFor={`m-${key}`} className="text-[#172554]">{label}</label>
                        <input
                          id={`m-${key}`}
                          type="number"
                          min={0}
                          value={form[key]}
                          onChange={(e) => set(key, Math.max(0, Number(e.target.value) || 0))}
                          className="w-24 rounded-md border border-[#E2E8F0] px-2 py-1 text-right font-mono"
                        />
                      </div>
                    ))}
                    <div className="flex items-center justify-between rounded bg-[#ECFDF5] px-2 py-1.5 font-bold text-[#078D51]">
                      <span>{L('Registration Amount', 'மொத்தத் தொகை')}</span>
                      <span className="font-mono text-base">{formatINR(registrationAmount)}</span>
                    </div>
                    <p className="text-[11px] text-[#64748B]">{L('Rupees', 'ரூபாய்')} {amountInWords(registrationAmount, lang)} {L('Only', 'மட்டும்')}</p>
                    <div className="grid grid-cols-2 gap-2">
                      <select aria-label={t.members.paymentMethod} value={form.paymentMethod} onChange={(e) => set('paymentMethod', e.target.value as PaymentMethod)} className="rounded-md border border-[#E2E8F0] bg-white px-2 py-1.5 font-semibold">
                        <option value="Cash">{t.common.cash}</option>
                        <option value="UPI">{t.common.upi}</option>
                        <option value="Bank Transfer">{t.common.bankTransfer}</option>
                      </select>
                      <input aria-label={t.members.refNumber} value={form.referenceNumber} onChange={(e) => set('referenceNumber', e.target.value)} placeholder={t.members.refNumber} className="rounded-md border border-[#E2E8F0] px-2 py-1.5 font-mono" />
                    </div>
                  </div>
                )}
              </div>
            </div>
          </Section>

          {/* Form actions */}
          <div className="grid grid-cols-2 gap-2 rounded-xl border border-[#E2E8F0] bg-white p-4">
            <button type="submit" className="col-span-2 inline-flex items-center justify-center gap-2 rounded-lg bg-[#0870E8] px-4 py-2.5 text-sm font-bold text-white hover:bg-[#065cc2]">
              <UserPlus className="h-4 w-4" />
              {L('Save Member', 'உறுப்பினரைச் சேமி')}
            </button>
            <button type="button" onClick={saveDraft} className="inline-flex items-center justify-center gap-1.5 rounded-lg border border-[#E2E8F0] px-3 py-2 text-xs font-bold text-[#172554] hover:bg-slate-50">
              <Save className="h-3.5 w-3.5" />
              {L('Save as Draft', 'வரைவாகச் சேமி')}
            </button>
            <button type="button" onClick={() => setPreviewOpen(true)} className="inline-flex items-center justify-center gap-1.5 rounded-lg border border-[#0870E8] bg-[#EFF6FF] px-3 py-2 text-xs font-bold text-[#0870E8]">
              <Eye className="h-3.5 w-3.5" />
              {L('Preview Application', 'முன்னோட்டம்')}
            </button>
            <button type="button" onClick={() => { setPrintOnOpen(true); setPreviewOpen(true); }} className="inline-flex items-center justify-center gap-1.5 rounded-lg border border-[#E2E8F0] px-3 py-2 text-xs font-bold text-[#172554] hover:bg-slate-50">
              <Printer className="h-3.5 w-3.5" />
              {L('Print Application', 'விண்ணப்பம் அச்சிடு')}
            </button>
            <button type="button" onClick={resetForm} className="rounded-lg border border-[#E2E8F0] px-3 py-2 text-xs font-semibold text-[#64748B] hover:bg-slate-50">
              {t.common.cancel}
            </button>
          </div>
        </div>
      </form>

      {/* Application preview in the client's form layout */}
      {previewOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#07377F]/50 p-2 sm:p-4" role="dialog" aria-modal="true">
          <div className="max-h-[94vh] w-full max-w-3xl overflow-y-auto rounded-xl bg-white shadow-2xl">
            <div className="no-print sticky top-0 z-10 flex flex-wrap items-center justify-between gap-2 border-b border-[#E2E8F0] bg-[#F4F7FB] px-3 py-3 sm:px-5">
              <h3 className="flex items-center gap-2 text-sm font-bold text-[#172554]">
                <FileText className="h-4 w-4 text-[#0870E8]" />
                {L('Application Preview', 'விண்ணப்ப முன்னோட்டம்')}
              </h3>
              <div className="ml-auto flex flex-wrap justify-end gap-2">
                <button type="button" onClick={() => setPreviewOpen(false)} className="inline-flex items-center gap-1.5 rounded-lg border border-[#E2E8F0] bg-white px-3 py-1.5 text-xs font-bold">
                  <Pencil className="h-3.5 w-3.5" />
                  {L('Edit Information', 'தகவலைத் திருத்து')}
                </button>
                <button type="button" onClick={() => window.print()} className="inline-flex items-center gap-1.5 rounded-lg bg-[#0870E8] px-3 py-1.5 text-xs font-bold text-white">
                  <Printer className="h-3.5 w-3.5" />
                  {L('Print Application', 'அச்சிடு')}
                </button>
                <button type="button" onClick={() => { setPreviewOpen(false); if (validate()) setConfirmOpen(true); }} className="inline-flex items-center gap-1.5 rounded-lg bg-[#078D51] px-3 py-1.5 text-xs font-bold text-white">
                  <UserPlus className="h-3.5 w-3.5" />
                  {L('Save Member', 'சேமி')}
                </button>
                <button type="button" aria-label={t.common.close} onClick={() => setPreviewOpen(false)} className="rounded-lg border border-[#E2E8F0] bg-white p-1.5">
                  <X className="h-4 w-4" />
                </button>
              </div>
            </div>

            <div className="print-area p-3 text-xs text-[#172554] sm:p-6">
              <div className="flex items-center gap-4 border-b-2 border-[#1E3A8A] pb-3">
                <img src={settings.logoUrl} alt="Union Emblem" className="h-20 w-20 rounded-full object-contain" />
                <div className="flex-1 text-center">
                  <p className="text-lg font-extrabold text-[#1E3A8A]">{settings.unionNameTa}</p>
                  <p className="text-[#475569]">(தொழிற்சங்க சட்டம் 1926-ன் கீழ் பதிவு செய்யப்பட்டது)</p>
                  <p className="mx-auto mt-0.5 inline-block rounded border border-[#FECACA] bg-[#FEF2F2] px-2 font-bold text-[#B91C1C]">
                    பதிவு எண்: {settings.regNumber}
                  </p>
                  <p className="text-[#475569]">{settings.addressTa}</p>
                  <p className="text-[#475569]">தொலைபேசி எண்: {settings.phoneNumbers.split('/')[0].trim()}</p>
                </div>
              </div>
              <p className="mt-3 bg-[#1E3A8A] py-1.5 text-center text-sm font-bold text-white">
                உறுப்பினர் சேர்க்கை விண்ணப்பப் படிவம் (MEMBERSHIP APPLICATION FORM)
              </p>

              <div className="mt-3 flex gap-3">
                <table className="flex-1 border-collapse">
                  <tbody>
                    {[
                      ['உறுப்பினர் எண்', generatedId, 'சேர்ந்த தேதி', formatDisplayDate(form.joiningDate)],
                      ['சந்தா ரசீது எண்', form.collectPayment ? receiptNumberPreview : '', 'தொகை (₹)', form.collectPayment ? formatINR(registrationAmount) : ''],
                    ].map((r, i) => (
                      <tr key={i}>
                        <td className="border border-[#94A3B8] bg-[#F1F5F9] px-2 py-1.5 font-bold">{r[0]}:</td>
                        <td className="border border-[#94A3B8] px-2 py-1.5 font-mono">{r[1]}</td>
                        <td className="border border-[#94A3B8] bg-[#F1F5F9] px-2 py-1.5 font-bold">{r[2]}:</td>
                        <td className="border border-[#94A3B8] px-2 py-1.5 font-mono">{r[3]}</td>
                      </tr>
                    ))}
                    <tr>
                      <td className="border border-[#94A3B8] bg-[#F1F5F9] px-2 py-1.5 font-bold">இணைக்கப்பட்ட நகல்கள்:</td>
                      <td colSpan={3} className="border border-[#94A3B8] px-2 py-1.5">
                        {form.docAadhaar ? '☑' : '☐'} ஆதார் நகல் &nbsp; {form.docWelfareCard ? '☑' : '☐'} நல வாரிய அட்டை &nbsp;{' '}
                        {form.docBankPassbook ? '☑' : '☐'} வங்கிப் புத்தகம்
                      </td>
                    </tr>
                  </tbody>
                </table>
                <div className="flex w-28 shrink-0 items-center justify-center border border-[#94A3B8] p-1">
                  {form.photo ? (
                    <img src={form.photo} alt="Applicant" className="h-full w-full object-cover" />
                  ) : (
                    <span className="text-center text-[10px] text-[#64748B]">விண்ணப்பதாரரின் பாஸ்போர்ட் அளவு புகைப்படம் ஒட்டவும்</span>
                  )}
                </div>
              </div>

              <table className="mt-3 w-full border-collapse">
                <tbody>
                  {[
                    ['விண்ணப்பதாரரின் முழுப் பெயர் (ஆதார் அட்டையில் உள்ளபடி)', `${form.fullName}${form.fullNameTa ? ` / ${form.fullNameTa}` : ''}`],
                    ['தந்தை / கணவர் பெயர்', form.fatherOrHusbandName],
                    ['பிறந்த தேதி மற்றும் வயது', `${formatDisplayDate(form.dateOfBirth)}  |  வயது: ${age ?? ''}`],
                    ['பாலினம்', genderLabel[form.gender]],
                    ['செய்யும் தொழில் & அனுபவம்', `${occupationLabel}  |  அனுபவம்: ${form.experienceYears || '—'} ஆண்டுகள்`],
                    ['முழு முகவரி', formatFullAddress(form as unknown as Member)],
                    ['கைபேசி எண் & ஆதார் எண்', `${form.mobileNumber}  |  ஆதார்: ${form.aadhaarNumber}`],
                    ['தமிழ்நாடு நல வாரிய அட்டை விவரம்', form.hasWelfare === 'yes' ? `☑ உள்ளது  |  பதிவு எண்: ${form.wbRegNumber} (${form.wbCategory})  |  பதிவு: ${formatDisplayDate(form.wbOriginalDate)}` : '☑ இல்லை'],
                    ['வாரிசுதாரர் (Nominee) பெயர் & உறவு', `${form.nomineeName}  |  உறவு: ${form.nomineeRelation}`],
                  ].map(([label, value], i) => (
                    <tr key={label}>
                      <td className="w-8 border border-[#94A3B8] bg-[#F1F5F9] px-2 py-1.5 text-center font-bold text-[#1E3A8A]">{i + 1}.</td>
                      <td className="w-64 border border-[#94A3B8] bg-[#F8FAFC] px-2 py-1.5 font-bold">{label}</td>
                      <td className="border border-[#94A3B8] px-2 py-1.5">{value}</td>
                    </tr>
                  ))}
                </tbody>
              </table>

              <div className="mt-3 border-l-4 border-[#1E3A8A] bg-[#F4F7FB] p-3 leading-relaxed">
                <p className="font-bold text-[#1E3A8A]">உறுதிமொழி (DECLARATION)</p>
                <p>
                  மேற்கண்ட விவரங்கள் அனைத்தும் என் அறிவிற்கு எட்டியவரை உண்மையானவை என உறுதியளிக்கிறேன். {settings.unionNameTa}{' '}
                  (பதிவு எண்: {settings.regNumber}) விதிகள் மற்றும் துணை விதிகளுக்குக் கட்டுப்பட்டு நடப்பேன் என்றும், சங்கத்தின்
                  சந்தாத் தொகையை முறையாகச் செலுத்துவேன் என்றும் உறுதி கூறுகிறேன்.
                </p>
                <div className="mt-6 flex items-end justify-between">
                  <div>
                    <p>இடம்: {form.declarationPlace}</p>
                    <p>நாள்: {formatDisplayDate(form.declarationDate)}</p>
                  </div>
                  <p className="border-t border-[#94A3B8] pt-1 font-bold">விண்ணப்பதாரரின் கையொப்பம் / இடது கை பெருவிரல் ரேகை</p>
                </div>
              </div>

              <div className="mt-3 border border-[#94A3B8] p-3">
                <p className="border-b border-[#CBD5E1] pb-1 font-bold">அலுவலக ஒப்புதல் (FOR OFFICE USE ONLY)</p>
                <p className="mt-2 leading-relaxed">
                  திரு/திருமதி. <b>{form.fullName}</b> அவர்கள் எமது சங்கத்தின் உறுப்பினராகச் சேர்க்கப்பட்டு, சந்தாத் தொகை ₹
                  <b>{form.collectPayment ? registrationAmount : '______'}</b> ரசீது எண் <b>{form.collectPayment ? receiptNumberPreview : '______'}</b> மூலம்
                  பெறப்பட்டது. ஒப்புதல்: <b>{form.approvedBy}</b>
                </p>
                <div className="mt-8 flex justify-between font-bold">
                  <span>சங்க முத்திரை (Seal)</span>
                  <span className="border-t border-[#94A3B8] pt-1">தலைவர் / செயலாளர் கையொப்பம்</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      <ConfirmModal
        open={confirmOpen}
        title={L('Save Member', 'உறுப்பினரைச் சேமி')}
        message={`${t.members.confirmSaveMsg} (${generatedId} - ${form.fullName})`}
        variant="primary"
        lang={lang}
        onConfirm={handleConfirmRegister}
        onCancel={() => setConfirmOpen(false)}
      />
    </div>
  );
};
