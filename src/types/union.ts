export type Language = 'en' | 'ta';

export type ModuleId =
  | 'dashboard'
  | 'new-member'
  | 'member-list'
  | 'member-profile'
  | 'id-cards'
  | 'payment-receipt'
  | 'renewal'
  | 'pending-renewals'
  | 'subscription-receipts'
  | 'welfare-board'
  | 'subscription-report'
  | 'donations'
  | 'other-payments'
  | 'income'
  | 'expenses'
  | 'reports'
  | 'removed-members'
  | 'documents'
  | 'notifications'
  | 'admin-management'
  | 'settings'
  | 'help';

export type RoleType = 'super_admin' | 'sub_admin';

export type PermissionAction =
  | 'view'
  | 'add'
  | 'edit'
  | 'delete'
  | 'export'
  | 'print'
  | 'manage';

export type PermissionModuleKey =
  | 'dashboard'
  | 'memberRegistration'
  | 'memberList'
  | 'memberProfileEdit'
  | 'idCardGeneration'
  | 'membershipRenewal'
  | 'paymentCollection'
  | 'donationCollection'
  | 'incomeManagement'
  | 'expenseManagement'
  | 'reportsAccess'
  | 'pdfExcelExport'
  | 'documentManagement'
  | 'memberRemoval'
  | 'removedMembersList'
  | 'memberRestoration'
  | 'notificationAccess'
  | 'applicationSettings'
  | 'welfareBoard';

export type PermissionMatrix = Record<PermissionModuleKey, Record<PermissionAction, boolean>>;

export type Gender = 'Male' | 'Female' | 'Transgender';

export interface DocumentChecklist {
  aadhaar: boolean;
  welfareBoardCard: boolean;
  bankPassbook: boolean;
}

export interface Occupation {
  en: string;
  ta: string;
}

export type WelfareCategory = 'BC' | 'MBC' | 'OBC' | 'SC' | 'ST' | 'Other';

export interface WelfareRenewalEntry {
  renewalDate: string;
  nextRenewalDate: string;
  recordedOn: string;
  recordedBy: string;
}

export interface WelfareBoardRecord {
  memberId: string;
  regNumber: string;
  category: WelfareCategory;
  originalRegDate: string;
  lastRenewalDate: string; // '' until the first renewal
  nextRenewalDate: string;
  remarks: string;
  history: WelfareRenewalEntry[];
}

/** The three particulars printed on the client's சந்தா ரசீது. */
export interface ReceiptParticulars {
  admissionFee: number;
  annualSubscription: number;
  welfareFund: number;
  periodFrom?: number; // subscription year, e.g. 2026
  periodTo?: number; // e.g. 2027
}

export type MembershipStatus = 'Active' | 'Inactive' | 'Removed';
export type PaymentStatus = 'Paid' | 'Pending' | 'Expired' | 'Upcoming';
export type PaymentMethod = 'UPI' | 'Cash' | 'Bank Transfer';
export type ReceiptType = 'registration' | 'renewal' | 'donation' | 'other';

export interface Member {
  id: string; // e.g., MPLU00001
  fullName: string;
  fullNameTa: string;
  fatherOrHusbandName: string;
  dateOfBirth: string;
  gender: Gender;
  mobileNumber: string;
  altMobileNumber: string;
  aadhaarNumber: string;
  occupation: string;
  occupationTa: string;
  experienceYears: number;
  address: string; // door no / street
  village: string; // village / ward
  panchayat: string;
  taluk: string;
  district: string;
  state: string;
  postalCode: string;
  nomineeName: string;
  nomineeRelation: string;
  hasWelfareBoardCard: boolean;
  documentsSubmitted: DocumentChecklist;
  declarationPlace: string;
  approvedBy: string;
  photoUrl: string;
  joiningDate: string;
  registrationDate: string;
  status: MembershipStatus;
  paymentStatus: PaymentStatus;
  lastRenewalDate: string;
  renewalDueDate: string;
  validityEndDate: string;
  remarks: string;
  removedDate?: string;
  removalReason?: string;
  removedBy?: string;
  restorationHistory?: {
    restoredDate: string;
    restoredBy: string;
    note: string;
  }[];
}

export interface PaymentRecord {
  id: string;
  receiptNumber: string;
  date: string;
  memberId?: string;
  payerName: string;
  payerNameTa?: string;
  category: 'Admission Fee' | 'Annual Subscription' | 'Donation' | 'Other Payment';
  subCategory?: string;
  amount: number;
  method: PaymentMethod;
  referenceNumber: string;
  status: 'Paid' | 'Pending';
  type: ReceiptType;
  remarks?: string;
  recordedBy: string;
  particulars?: ReceiptParticulars;
}

export interface RenewalRecord {
  id: string;
  memberId: string;
  memberName: string;
  previousRenewalDate: string;
  renewalDueDate: string;
  paymentDate: string;
  amount: number;
  method: PaymentMethod;
  referenceNumber: string;
  receiptNumber: string;
  validityEndDate: string;
}

export interface DonationRecord {
  id: string;
  receiptNumber: string;
  donorName: string;
  donorMobile: string;
  memberId?: string;
  amount: number;
  date: string;
  method: PaymentMethod;
  referenceNumber: string;
  description: string;
  remarks: string;
}

export interface OtherPaymentRecord {
  id: string;
  receiptNumber: string;
  category: string;
  description: string;
  amount: number;
  date: string;
  method: PaymentMethod;
  referenceNumber: string;
  remarks: string;
}

export type ExpenseCategory =
  | 'Office Expenses'
  | 'Building Rent'
  | 'Travel Expenses'
  | 'Administrative Expenses'
  | 'Welfare Activities'
  | 'Event Expenses'
  | 'Miscellaneous Expenses';

export interface ExpenseRecord {
  id: string;
  date: string;
  category: ExpenseCategory;
  description: string;
  amount: number;
  method: PaymentMethod;
  billFileName?: string;
  billPreviewType?: 'pdf' | 'image';
  remarks: string;
  recordedBy: string;
}

export interface UnionDocument {
  id: string;
  scope: 'member' | 'union';
  memberId?: string;
  memberName?: string;
  name: string;
  category: string;
  description: string;
  uploadDate: string;
  uploadedBy: string;
  fileType: 'PDF' | 'JPG' | 'PNG';
  fileSize: string;
}

export interface NotificationItem {
  id: string;
  type: 'registration' | 'renewal' | 'pending_alert' | 'payment' | 'donation' | 'removal' | 'announcement';
  titleEn: string;
  titleTa: string;
  messageEn: string;
  messageTa: string;
  timestamp: string;
  read: boolean;
  targetModule?: ModuleId;
}

export interface SubAdmin {
  id: string;
  name: string;
  username: string;
  mobile: string;
  email: string;
  roleLabel: string;
  roleType: RoleType;
  status: 'Active' | 'Inactive';
  lastLogin: string;
  permissions: PermissionMatrix;
}

export interface ActivityLog {
  id: string;
  timestamp: string;
  actor: string;
  actorRole: string;
  actionEn: string;
  actionTa: string;
  module: string;
}

export interface UnionSettings {
  unionNameEn: string;
  unionNameTa: string;
  sloganEn: string;
  sloganTa: string;
  regNumber: string;
  addressTa: string;
  addressEn: string;
  phoneNumbers: string;
  email: string;
  website: string;
  logoUrl: string;
  registrationFee: number;
  annualRenewalFee: number;
  validityMonths: number;
  memberIdPrefix: string;
  upiId: string;
  bankAccountName: string;
  bankAccountNumber: string;
  bankIfsc: string;
  bankName: string;
  receiptNumberPrefix: string;
  receiptHeaderNote: string;
  receiptFooterNote: string;
  authorizedSignatoryName: string;
  authorizedSignatoryTitle: string;
  otherPaymentCategories: string[];
  occupations: Occupation[];
}

export interface ReceiptModalData {
  receiptNumber: string;
  type: ReceiptType;
  date: string;
  memberId?: string;
  payerName: string;
  categoryLabel: string;
  amount: number;
  method: PaymentMethod;
  referenceNumber: string;
  remarks?: string;
  particulars?: ReceiptParticulars;
}
