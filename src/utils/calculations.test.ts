import test from 'node:test';
import assert from 'node:assert/strict';
import {
  calculateFinancialSummary,
  computeValidityEndDate,
  filterMembers,
  formatDisplayDate,
  formatINR,
  generateNextMemberId,
  generateReceiptNumber,
  getRenewalStatus,
  hasPermission,
  paginateItems,
  welfareNextRenewalDate,
  getWelfareStatus,
  remainingValidityLabel,
  amountInWords,
  formatFullAddress,
} from './calculations';
import type { ExpenseRecord, Member, PaymentRecord, PermissionMatrix } from '../types/union';

test('formatINR formats Indian Rupees with Indian numbering separators', () => {
  assert.equal(formatINR(129850), '₹ 1,29,850');
  assert.equal(formatINR(42360), '₹ 42,360');
  assert.equal(formatINR(0), '₹ 0');
  assert.equal(formatINR(-500), '-₹ 500');
});

test('calculateFinancialSummary computes income, expenses, balance, and category totals', () => {
  const payments: PaymentRecord[] = [
    {
      id: 'p1',
      receiptNumber: 'RCP01',
      date: '2026-12-16',
      payerName: 'Ravi',
      category: 'Admission Fee',
      amount: 500,
      method: 'UPI',
      referenceNumber: 'U1',
      status: 'Paid',
      type: 'registration',
      recordedBy: 'Admin',
    },
    {
      id: 'p2',
      receiptNumber: 'RCP02',
      date: '2026-12-10',
      payerName: 'Kumar',
      category: 'Annual Subscription',
      amount: 300,
      method: 'Cash',
      referenceNumber: 'C1',
      status: 'Paid',
      type: 'renewal',
      recordedBy: 'Admin',
    },
    {
      id: 'p3',
      receiptNumber: 'DON01',
      date: '2026-11-05',
      payerName: 'Raja',
      category: 'Donation',
      amount: 1000,
      method: 'Bank Transfer',
      referenceNumber: 'B1',
      status: 'Paid',
      type: 'donation',
      recordedBy: 'Admin',
    },
    {
      id: 'p4',
      receiptNumber: 'OTH01',
      date: '2026-12-16',
      payerName: 'Senthil',
      category: 'Other Payment',
      amount: 200,
      method: 'Cash',
      referenceNumber: 'C2',
      status: 'Paid',
      type: 'other',
      recordedBy: 'Admin',
    },
    {
      id: 'p5',
      receiptNumber: 'RCP03',
      date: '2026-12-16',
      payerName: 'Pending User',
      category: 'Annual Subscription',
      amount: 999,
      method: 'UPI',
      referenceNumber: 'U2',
      status: 'Pending',
      type: 'renewal',
      recordedBy: 'Admin',
    },
  ];

  const expenses: ExpenseRecord[] = [
    {
      id: 'e1',
      date: '2026-12-12',
      category: 'Office Expenses',
      description: 'Stationery',
      amount: 450,
      method: 'Cash',
      remarks: '',
      recordedBy: 'Admin',
    },
  ];

  const summary = calculateFinancialSummary(payments, expenses, '2026-12-16');
  assert.equal(summary.membershipCollections, 500);
  assert.equal(summary.renewalCollections, 300);
  assert.equal(summary.donationCollections, 1000);
  assert.equal(summary.otherCollections, 200);
  assert.equal(summary.totalIncome, 2000);
  assert.equal(summary.totalExpenses, 450);
  assert.equal(summary.availableBalance, 1550);
  assert.equal(summary.todayIncome, 700);
  assert.equal(summary.monthlyIncome, 1000);
  assert.equal(summary.annualIncome, 2000);
});

test('generateNextMemberId produces MPLU + 5-digit sequence', () => {
  const members = [{ id: 'MPLU00001' }, { id: 'MPLU00015' }, { id: 'MPLU00009' }] as Member[];
  assert.equal(generateNextMemberId(members, 'MPLU'), 'MPLU00016');
  assert.equal(generateNextMemberId([], 'MPLU'), 'MPLU00001');
});

test('welfare board 5-year rule follows client example (ends day before anniversary)', () => {
  assert.equal(welfareNextRenewalDate('2026-09-21'), '2031-09-20');
  assert.equal(welfareNextRenewalDate('2021-07-21'), '2026-07-20');
  assert.equal(welfareNextRenewalDate('2024-03-01'), '2029-02-28');
});

test('welfare status and remaining validity labels', () => {
  assert.equal(getWelfareStatus('2031-09-20', '2026-12-16'), 'Active');
  assert.equal(getWelfareStatus('2027-02-10', '2026-12-16'), 'Expiring Soon');
  assert.equal(getWelfareStatus('2026-12-01', '2026-12-16'), 'Renewal Due');
  assert.equal(getWelfareStatus('2026-07-20', '2026-12-16'), 'Expired');
  assert.equal(remainingValidityLabel('2031-09-20', 'en', '2026-12-16'), '4 Years Remaining');
  assert.equal(remainingValidityLabel('2027-01-15', 'en', '2026-12-16'), '30 Days Remaining');
});

test('amountInWords uses Indian numbering', () => {
  assert.equal(amountInWords(800), 'Eight Hundred');
  assert.equal(amountInWords(125450), 'One Lakh Twenty Five Thousand Four Hundred Fifty');
  assert.equal(amountInWords(1000), 'One Thousand');
});

test('subscription receipt particulars split into their collection buckets', () => {
  const s = calculateFinancialSummary(
    [
      {
        id: 'x',
        receiptNumber: 'R',
        date: '2026-12-16',
        payerName: 'A',
        category: 'Annual Subscription',
        amount: 900,
        method: 'Cash',
        referenceNumber: '',
        status: 'Paid',
        type: 'renewal',
        recordedBy: 'Admin',
        particulars: { admissionFee: 500, annualSubscription: 300, welfareFund: 100 },
      },
    ],
    []
  );
  assert.equal(s.membershipCollections, 500);
  assert.equal(s.renewalCollections, 300);
  assert.equal(s.otherCollections, 100);
  assert.equal(s.totalIncome, 900);
});

test('generateReceiptNumber formats sequential receipt identifier', () => {
  const payments = [{ id: '1' }, { id: '2' }] as PaymentRecord[];
  assert.equal(generateReceiptNumber(payments, 'RCP', '2026-12-16'), 'RCP20261216003');
});

test('computeValidityEndDate adds validity months accurately', () => {
  assert.equal(computeValidityEndDate('2026-12-16', 12), '2027-12-16');
  assert.equal(computeValidityEndDate('2026-01-15', 6), '2026-07-15');
});

test('getRenewalStatus classifies Paid, Upcoming, Pending, and Expired', () => {
  assert.equal(getRenewalStatus('2027-10-01', '2026-10-01', '2026-12-16'), 'Paid');
  assert.equal(getRenewalStatus('2027-01-10', '2026-01-10', '2026-12-16'), 'Upcoming');
  assert.equal(getRenewalStatus('2026-12-01', '2025-12-01', '2026-12-16'), 'Pending');
  assert.equal(getRenewalStatus('2026-09-01', '2025-09-01', '2026-12-16'), 'Expired');
});

test('hasPermission grants super_admin all access and checks sub_admin matrix', () => {
  const partialMatrix = {
    expenseManagement: {
      view: true,
      add: true,
      edit: false,
      delete: false,
      export: true,
      print: true,
      manage: false,
    },
  } as unknown as PermissionMatrix;

  assert.equal(hasPermission('super_admin', partialMatrix, 'expenseManagement', 'delete'), true);
  assert.equal(hasPermission('sub_admin', partialMatrix, 'expenseManagement', 'view'), true);
  assert.equal(hasPermission('sub_admin', partialMatrix, 'expenseManagement', 'delete'), false);
});

test('filterMembers and paginateItems filter and slice deterministically', () => {
  const members = [
    {
      id: 'MPLU00001',
      fullName: 'Muthukumar S',
      fullNameTa: 'முத்துக்குமார்',
      mobileNumber: '9876543210',
      occupation: 'Mason',
      occupationTa: 'கொத்தனார்',
      district: 'Sivagangai',
      status: 'Active',
      paymentStatus: 'Paid',
      registrationDate: '2026-01-10',
    },
    {
      id: 'MPLU00002',
      fullName: 'Selvamani K',
      fullNameTa: 'செல்வமணி',
      mobileNumber: '9443211223',
      occupation: 'Carpenter',
      occupationTa: 'தச்சர்',
      district: 'Madurai',
      status: 'Inactive',
      paymentStatus: 'Pending',
      registrationDate: '2026-03-15',
    },
  ] as Member[];

  const filtered = filterMembers(members, {
    query: 'sivagangai',
    district: 'ALL',
    status: 'ALL',
    paymentStatus: 'ALL',
  });
  assert.equal(filtered.length, 1);
  assert.equal(filtered[0].id, 'MPLU00001');

  const pageRes = paginateItems([1, 2, 3, 4, 5], 2, 2);
  assert.deepEqual(pageRes.paged, [3, 4]);
  assert.equal(pageRes.totalPages, 3);
  assert.equal(formatDisplayDate('2026-12-16'), '16-12-2026');
});

test('formatFullAddress skips parts already in the street line', () => {
  const m = {
    address: '14, Kallar Street, Sakkanthi',
    village: 'Sakkanthi',
    panchayat: 'Sakkanthi',
    taluk: 'Sivagangai',
    district: 'Sivagangai',
    state: 'Tamil Nadu',
    postalCode: '630561',
  } as Member;
  assert.equal(formatFullAddress(m), '14, Kallar Street, Sakkanthi, Sivagangai, Tamil Nadu - 630561');
});

test('amountInWords in Tamil follows the selected language', () => {
  assert.equal(amountInWords(800, 'ta'), 'எண்ணூறு');
  assert.equal(amountInWords(300, 'ta'), 'முந்நூறு');
  assert.equal(amountInWords(1500, 'ta'), 'ஆயிரத்து ஐந்நூறு');
  assert.equal(amountInWords(2400, 'ta'), 'இரண்டு ஆயிரத்து நானூறு');
  assert.equal(amountInWords(21000, 'ta'), 'இருபத்து ஒரு ஆயிரம்');
  assert.equal(amountInWords(125450, 'ta'), 'ஒரு இலட்சத்து இருபத்து ஐந்து ஆயிரத்து நானூற்று ஐம்பது');
  assert.equal(amountInWords(800, 'en'), 'Eight Hundred');
});

test('amountInWords supports crores in both languages', () => {
  assert.equal(amountInWords(12345678), 'One Crore Twenty Three Lakh Forty Five Thousand Six Hundred Seventy Eight');
  assert.equal(
    amountInWords(12345678, 'ta'),
    'ஒரு கோடியே இருபத்து மூன்று இலட்சத்து நாற்பத்து ஐந்து ஆயிரத்து அறுநூற்று எழுபத்து எட்டு'
  );
  assert.equal(amountInWords(10000000, 'ta'), 'ஒரு கோடி');
});
