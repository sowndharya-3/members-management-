import {
  ExpenseRecord,
  Language,
  Member,
  ReceiptParticulars,
  PaymentRecord,
  PaymentStatus,
  PermissionAction,
  PermissionMatrix,
  PermissionModuleKey,
  RoleType,
} from '../types/union';

export interface FinancialSummary {
  totalIncome: number;
  totalExpenses: number;
  availableBalance: number;
  membershipCollections: number;
  renewalCollections: number;
  donationCollections: number;
  otherCollections: number;
  todayIncome: number;
  monthlyIncome: number;
  annualIncome: number;
}

export function formatINR(amount: number): string {
  const rounded = Math.round(amount);
  const formatted = new Intl.NumberFormat('en-IN').format(Math.abs(rounded));
  return rounded < 0 ? `-₹ ${formatted}` : `₹ ${formatted}`;
}

export function calculateFinancialSummary(
  payments: PaymentRecord[],
  expenses: ExpenseRecord[],
  referenceDateStr = '2026-12-16'
): FinancialSummary {
  const paidPayments = payments.filter((p) => p.status === 'Paid');

  // A subscription receipt carries up to three particulars; each one counts
  // towards its own collection bucket instead of the receipt's headline type.
  let membershipCollections = 0;
  let renewalCollections = 0;
  let donationCollections = 0;
  let otherCollections = 0;
  for (const p of paidPayments) {
    if (p.particulars) {
      membershipCollections += p.particulars.admissionFee;
      renewalCollections += p.particulars.annualSubscription;
      otherCollections += p.particulars.welfareFund;
    } else if (p.type === 'registration') membershipCollections += p.amount;
    else if (p.type === 'renewal') renewalCollections += p.amount;
    else if (p.type === 'donation') donationCollections += p.amount;
    else otherCollections += p.amount;
  }

  const totalIncome =
    membershipCollections + renewalCollections + donationCollections + otherCollections;
  const totalExpenses = expenses.reduce((sum, e) => sum + e.amount, 0);
  const availableBalance = totalIncome - totalExpenses;

  const refMonthPrefix = referenceDateStr.slice(0, 7); // YYYY-MM
  const refYearPrefix = referenceDateStr.slice(0, 4); // YYYY

  const todayIncome = paidPayments
    .filter((p) => p.date === referenceDateStr)
    .reduce((sum, p) => sum + p.amount, 0);

  const monthlyIncome = paidPayments
    .filter((p) => p.date.startsWith(refMonthPrefix))
    .reduce((sum, p) => sum + p.amount, 0);

  const annualIncome = paidPayments
    .filter((p) => p.date.startsWith(refYearPrefix))
    .reduce((sum, p) => sum + p.amount, 0);

  return {
    totalIncome,
    totalExpenses,
    availableBalance,
    membershipCollections,
    renewalCollections,
    donationCollections,
    otherCollections,
    todayIncome,
    monthlyIncome,
    annualIncome,
  };
}

// Membership IDs never get reused: removed members stay in the list, so max + 1 is always new.
export function generateNextMemberId(members: Member[], prefix = 'MPLU'): string {
  let maxNum = 0;
  const regex = new RegExp(`^${prefix}(\\d+)$`, 'i');
  for (const m of members) {
    const match = m.id.match(regex);
    if (match) {
      const val = parseInt(match[1], 10);
      if (!Number.isNaN(val) && val > maxNum) {
        maxNum = val;
      }
    }
  }
  const next = maxNum + 1;
  return `${prefix}${String(next).padStart(5, '0')}`;
}

export function generateReceiptNumber(
  existingPayments: PaymentRecord[],
  prefix = 'RCP',
  dateStr = '2026-12-16'
): string {
  const compactDate = dateStr.replace(/-/g, '');
  const count = existingPayments.length + 1;
  return `${prefix}${compactDate}${String(count).padStart(3, '0')}`;
}

export function computeValidityEndDate(startDateStr: string, validityMonths = 12): string {
  const [y, m, d] = startDateStr.split('-').map(Number);
  if (!y || !m || !d) return startDateStr;
  const dt = new Date(Date.UTC(y, m - 1 + validityMonths, d));
  const yy = dt.getUTCFullYear();
  const mm = String(dt.getUTCMonth() + 1).padStart(2, '0');
  const dd = String(dt.getUTCDate()).padStart(2, '0');
  return `${yy}-${mm}-${dd}`;
}

export function getRenewalStatus(
  renewalDueDate: string,
  lastRenewalDate: string,
  referenceDateStr = '2026-12-16'
): PaymentStatus {
  const dueMs = Date.parse(renewalDueDate);
  const refMs = Date.parse(referenceDateStr);
  const lastMs = Date.parse(lastRenewalDate);
  if (Number.isNaN(dueMs) || Number.isNaN(refMs)) return 'Pending';

  const diffDays = Math.round((dueMs - refMs) / (1000 * 60 * 60 * 24));
  // If last renewal was within 30 days of reference date and due date is > 180 days away, it's Paid
  if (!Number.isNaN(lastMs) && diffDays > 60) {
    return 'Paid';
  }
  if (diffDays > 0 && diffDays <= 60) {
    return 'Upcoming';
  }
  if (diffDays < -30) {
    return 'Expired';
  }
  return 'Pending';
}

export function hasPermission(
  roleType: RoleType,
  permissions: PermissionMatrix | undefined,
  moduleKey: PermissionModuleKey,
  action: PermissionAction = 'view'
): boolean {
  if (roleType === 'super_admin') return true;
  if (!permissions) return false;
  return Boolean(permissions[moduleKey]?.[action]);
}

export interface MemberFilterCriteria {
  query: string;
  district: string;
  status: string;
  paymentStatus: string;
  dateFrom?: string;
  dateTo?: string;
}

export function filterMembers(members: Member[], criteria: MemberFilterCriteria): Member[] {
  const q = criteria.query.trim().toLowerCase();
  return members.filter((m) => {
    if (q) {
      const hay = `${m.id} ${m.fullName} ${m.fullNameTa} ${m.mobileNumber} ${m.occupation} ${m.occupationTa} ${m.district}`.toLowerCase();
      if (!hay.includes(q)) return false;
    }
    if (criteria.district && criteria.district !== 'ALL' && m.district !== criteria.district) {
      return false;
    }
    if (criteria.status && criteria.status !== 'ALL' && m.status !== criteria.status) {
      return false;
    }
    if (
      criteria.paymentStatus &&
      criteria.paymentStatus !== 'ALL' &&
      m.paymentStatus !== criteria.paymentStatus
    ) {
      return false;
    }
    if (criteria.dateFrom && m.registrationDate < criteria.dateFrom) {
      return false;
    }
    if (criteria.dateTo && m.registrationDate > criteria.dateTo) {
      return false;
    }
    return true;
  });
}

export function paginateItems<T>(
  items: T[],
  page: number,
  pageSize: number
): { paged: T[]; totalPages: number; currentPage: number } {
  const totalPages = Math.max(1, Math.ceil(items.length / pageSize));
  const currentPage = Math.min(Math.max(1, page), totalPages);
  const start = (currentPage - 1) * pageSize;
  return {
    paged: items.slice(start, start + pageSize),
    totalPages,
    currentPage,
  };
}

export function formatDisplayDate(isoDate: string): string {
  if (!isoDate || !isoDate.includes('-')) return isoDate;
  const [y, m, d] = isoDate.split('-');
  return `${d}-${m}-${y}`;
}

/** Fixed "today" for the prototype so sample data stays meaningful. */
export const TODAY = '2026-12-16';

function shiftIsoDate(iso: string, years: number, days: number): string {
  const [y, m, d] = iso.split('-').map(Number);
  if (!y || !m || !d) return '';
  const dt = new Date(Date.UTC(y + years, m - 1, d + days));
  return dt.toISOString().slice(0, 10);
}

/**
 * Welfare Board validity follows the client's convention: 5 years, ending the
 * day before the anniversary (21-09-2026 -> 20-09-2031).
 */
export function welfareNextRenewalDate(fromIso: string, years = 5): string {
  return shiftIsoDate(fromIso, years, -1);
}

export function daysBetween(fromIso: string, toIso: string): number {
  return Math.round((Date.parse(toIso) - Date.parse(fromIso)) / 86400000);
}

export type WelfareStatus = 'Active' | 'Expiring Soon' | 'Renewal Due' | 'Expired';

// ponytail: fixed thresholds; move into UnionSettings if the client wants to tune them.
export const WELFARE_EXPIRING_SOON_DAYS = 90;
export const WELFARE_GRACE_DAYS = 30;

export function getWelfareStatus(nextRenewalIso: string, today = TODAY): WelfareStatus {
  const left = daysBetween(today, nextRenewalIso);
  if (left > WELFARE_EXPIRING_SOON_DAYS) return 'Active';
  if (left > 0) return 'Expiring Soon';
  if (left >= -WELFARE_GRACE_DAYS) return 'Renewal Due';
  return 'Expired';
}

export function remainingValidityLabel(
  nextRenewalIso: string,
  lang: 'en' | 'ta',
  today = TODAY
): string {
  const left = daysBetween(today, nextRenewalIso);
  const status = getWelfareStatus(nextRenewalIso, today);
  if (status === 'Expired') return lang === 'ta' ? 'காலாவதியானது' : 'Expired';
  if (status === 'Renewal Due') return lang === 'ta' ? 'புதுப்பித்தல் நிலுவை' : 'Renewal Due';
  if (left >= 365) {
    const yrs = Math.floor(left / 365);
    return lang === 'ta'
      ? `${yrs} ஆண்டுகள் மீதம்`
      : `${yrs} ${yrs === 1 ? 'Year' : 'Years'} Remaining`;
  }
  return lang === 'ta' ? `${left} நாட்கள் மீதம்` : `${left} Days Remaining`;
}

export function receiptTotal(p: ReceiptParticulars): number {
  return p.admissionFee + p.annualSubscription + p.welfareFund;
}

const ONES = [
  '', 'One', 'Two', 'Three', 'Four', 'Five', 'Six', 'Seven', 'Eight', 'Nine', 'Ten',
  'Eleven', 'Twelve', 'Thirteen', 'Fourteen', 'Fifteen', 'Sixteen', 'Seventeen',
  'Eighteen', 'Nineteen',
];
const TENS = ['', '', 'Twenty', 'Thirty', 'Forty', 'Fifty', 'Sixty', 'Seventy', 'Eighty', 'Ninety'];

function underHundred(n: number): string {
  if (n < 20) return ONES[n];
  return `${TENS[Math.floor(n / 10)]}${n % 10 ? ` ${ONES[n % 10]}` : ''}`;
}

const TA_ONES = [
  '', 'ஒன்று', 'இரண்டு', 'மூன்று', 'நான்கு', 'ஐந்து', 'ஆறு', 'ஏழு', 'எட்டு', 'ஒன்பது', 'பத்து',
  'பதினொன்று', 'பன்னிரண்டு', 'பதின்மூன்று', 'பதினான்கு', 'பதினைந்து', 'பதினாறு', 'பதினேழு',
  'பதினெட்டு', 'பத்தொன்பது',
];
const TA_TENS = ['', '', 'இருபது', 'முப்பது', 'நாற்பது', 'ஐம்பது', 'அறுபது', 'எழுபது', 'எண்பது', 'தொண்ணூறு'];
const TA_TENS_JOIN = ['', '', 'இருபத்து', 'முப்பத்து', 'நாற்பத்து', 'ஐம்பத்து', 'அறுபத்து', 'எழுபத்து', 'எண்பத்து', 'தொண்ணூற்று'];
const TA_HUNDREDS = ['', 'நூறு', 'இருநூறு', 'முந்நூறு', 'நானூறு', 'ஐந்நூறு', 'அறுநூறு', 'எழுநூறு', 'எண்ணூறு', 'தொள்ளாயிரம்'];
const TA_HUNDREDS_JOIN = ['', 'நூற்று', 'இருநூற்று', 'முந்நூற்று', 'நானூற்று', 'ஐந்நூற்று', 'அறுநூற்று', 'எழுநூற்று', 'எண்ணூற்று', 'தொள்ளாயிரத்து'];

function taUnderHundred(n: number): string {
  if (n < 20) return TA_ONES[n];
  const t = Math.floor(n / 10);
  return n % 10 ? `${TA_TENS_JOIN[t]} ${TA_ONES[n % 10]}` : TA_TENS[t];
}

/** Tamil words, Indian system: 1500 -> "ஆயிரத்து ஐந்நூறு". Joined forms (…த்து / …ற்று) when more follows. */
function amountInWordsTa(amount: number): string {
  let n = amount;
  const parts: string[] = [];
  const units: [number, string, string][] = [
    [10000000, 'கோடி', 'கோடியே'],
    [100000, 'இலட்சம்', 'இலட்சத்து'],
    [1000, 'ஆயிரம்', 'ஆயிரத்து'],
  ];
  for (const [size, word, joined] of units) {
    const q = Math.floor(n / size);
    if (!q) continue;
    n %= size;
    // ponytail: spaced "இரண்டு ஆயிரம்" (cheque style), not the fused "இரண்டாயிரம்"
    const count = q === 1 ? (size === 1000 ? '' : 'ஒரு') : (size === 10000000 ? amountInWordsTa(q) : taUnderHundred(q)).replace(/ஒன்று$/, 'ஒரு');
    parts.push(`${count} ${n ? joined : word}`.trim());
  }
  const h = Math.floor(n / 100);
  const r = n % 100;
  if (h) parts.push(r ? TA_HUNDREDS_JOIN[h] : TA_HUNDREDS[h]);
  if (r) parts.push(taUnderHundred(r));
  return parts.join(' ');
}

/** Indian-system words: 125450 -> "One Lakh Twenty Five Thousand Four Hundred Fifty" (or Tamil when lang is 'ta'). */
export function amountInWords(amount: number, lang: Language = 'en'): string {
  let n = Math.round(Math.abs(amount));
  if (lang === 'ta') return n === 0 ? 'பூஜ்ஜியம்' : amountInWordsTa(n);
  if (n === 0) return 'Zero';
  const parts: string[] = [];
  const units: [number, string][] = [
    [10000000, 'Crore'],
    [100000, 'Lakh'],
    [1000, 'Thousand'],
    [100, 'Hundred'],
  ];
  for (const [size, name] of units) {
    const q = Math.floor(n / size);
    if (q) {
      parts.push(`${size === 10000000 ? amountInWords(q) : underHundred(q)} ${name}`);
      n %= size;
    }
  }
  if (n) parts.push(underHundred(n));
  return parts.join(' ');
}

/** Paid annual-subscription receipt for a member and subscription year, if any. */
export function findSubscriptionPayment(
  payments: PaymentRecord[],
  memberId: string,
  year: number
): PaymentRecord | undefined {
  return payments.find(
    (p) =>
      p.memberId === memberId &&
      p.status === 'Paid' &&
      !!p.particulars &&
      p.particulars.annualSubscription > 0 &&
      p.particulars.periodFrom === year
  );
}

export function formatFullAddress(m: Member): string {
  // ponytail: skips a part already present in the text so far (street lines often repeat village/taluk)
  const text = [m.address, m.village, m.panchayat, m.taluk, m.district, m.state].reduce<string>(
    (acc, part) => (!part || acc.toLowerCase().includes(part.toLowerCase()) ? acc : acc ? `${acc}, ${part}` : part),
    ''
  );
  return text + (m.postalCode ? ` - ${m.postalCode}` : '');
}

export function ageFromDob(dobIso: string, today = TODAY): number | null {
  if (!dobIso) return null;
  const [y, m, d] = dobIso.split('-').map(Number);
  const [ty, tm, td] = today.split('-').map(Number);
  if (!y) return null;
  return ty - y - (tm < m || (tm === m && td < d) ? 1 : 0);
}
