import React, { useMemo, useState } from 'react';
import { CheckCircle2, ChevronRight, Home } from 'lucide-react';
import {
  ActivityLog,
  DonationRecord,
  ExpenseRecord,
  Language,
  Member,
  ModuleId,
  NotificationItem,
  OtherPaymentRecord,
  PaymentMethod,
  PaymentRecord,
  ReceiptModalData,
  RenewalRecord,
  RoleType,
  SubAdmin,
  UnionDocument,
  UnionSettings,
  WelfareBoardRecord,
} from './types/union';
import {
  INITIAL_ACTIVITY_LOGS,
  INITIAL_DOCUMENTS,
  INITIAL_DONATIONS,
  INITIAL_EXPENSES,
  INITIAL_MEMBERS,
  INITIAL_NOTIFICATIONS,
  INITIAL_OTHER_PAYMENTS,
  INITIAL_PAYMENTS,
  INITIAL_RENEWALS,
  INITIAL_SETTINGS,
  INITIAL_SUB_ADMINS,
  INITIAL_WELFARE_RECORDS,
} from './data/mockData';
import { getT } from './i18n/translations';
import {
  TODAY,
  computeValidityEndDate,
  generateReceiptNumber,
  getWelfareStatus,
  receiptTotal,
  welfareNextRenewalDate,
} from './utils/calculations';
import { Header } from './components/layout/Header';
import { Sidebar } from './components/layout/Sidebar';
import { Footer } from './components/layout/Footer';
import { ReceiptModal } from './components/common/ReceiptModal';
import { LoginScreen } from './components/pages/LoginScreen';
import { DashboardPage } from './components/pages/DashboardPage';
import { NewMemberPage } from './components/pages/NewMemberPage';
import { MemberListPage } from './components/pages/MemberListPage';
import { MemberProfilePage } from './components/pages/MemberProfilePage';
import { IdCardPage } from './components/pages/IdCardPage';
import { PaymentRenewalPage } from './components/pages/PaymentRenewalPage';
import { DonationPage } from './components/pages/DonationPage';
import { OtherPaymentPage } from './components/pages/OtherPaymentPage';
import { IncomeManagementPage } from './components/pages/IncomeManagementPage';
import { ExpenseManagementPage } from './components/pages/ExpenseManagementPage';
import { ReportsPage } from './components/pages/ReportsPage';
import { RemovedMembersPage } from './components/pages/RemovedMembersPage';
import { DocumentsPage } from './components/pages/DocumentsPage';
import { NotificationsPage } from './components/pages/NotificationsPage';
import { AdminManagementPage } from './components/pages/AdminManagementPage';
import { SettingsPage } from './components/pages/SettingsPage';
import { HelpSupportPage } from './components/pages/HelpSupportPage';
import { RegistrationPayment } from './components/pages/NewMemberPage';
import { SubscriptionEntry } from './components/pages/AnnualSubscriptionPanel';
import { WelfareBoardPage } from './components/pages/WelfareBoardPage';
import { SubscriptionReceiptsPage } from './components/pages/SubscriptionReceiptsPage';
import { SubscriptionReportPage } from './components/pages/SubscriptionReportPage';

export default function App() {
  const autostart =
    typeof window !== 'undefined' &&
    new URLSearchParams(window.location.search).get('autostart') === '1';

  const [isLoggedIn, setIsLoggedIn] = useState<boolean>(autostart);
  const [lang, setLang] = useState<Language>('en');
  const [roleType, setRoleType] = useState<RoleType>('super_admin');
  const [activeModule, setActiveModule] = useState<ModuleId>('dashboard');
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [mobileSidebarOpen, setMobileSidebarOpen] = useState(false);

  const [settings, setSettings] = useState<UnionSettings>(INITIAL_SETTINGS);
  const [members, setMembers] = useState<Member[]>(INITIAL_MEMBERS);
  const [payments, setPayments] = useState<PaymentRecord[]>(INITIAL_PAYMENTS);
  const [renewals, setRenewals] = useState<RenewalRecord[]>(INITIAL_RENEWALS);
  const [donations, setDonations] = useState<DonationRecord[]>(INITIAL_DONATIONS);
  const [otherPayments, setOtherPayments] = useState<OtherPaymentRecord[]>(
    INITIAL_OTHER_PAYMENTS
  );
  const [expenses, setExpenses] = useState<ExpenseRecord[]>(INITIAL_EXPENSES);
  const [documents, setDocuments] = useState<UnionDocument[]>(INITIAL_DOCUMENTS);
  const [notifications, setNotifications] = useState<NotificationItem[]>(
    INITIAL_NOTIFICATIONS
  );
  const [subAdmins, setSubAdmins] = useState<SubAdmin[]>(INITIAL_SUB_ADMINS);
  const [welfareRecords, setWelfareRecords] = useState<WelfareBoardRecord[]>(
    INITIAL_WELFARE_RECORDS
  );
  const [activityLogs, setActivityLogs] = useState<ActivityLog[]>(
    INITIAL_ACTIVITY_LOGS
  );

  const [selectedProfileId, setSelectedProfileId] = useState<string>(
    INITIAL_MEMBERS[0].id
  );
  const [selectedIdCardMemberId, setSelectedIdCardMemberId] = useState<string>(
    INITIAL_MEMBERS[0].id
  );
  const [activeReceipt, setActiveReceipt] = useState<ReceiptModalData | null>(null);
  const [toast, setToast] = useState<string | null>(null);

  const t = getT(lang);

  const activeAdmin = useMemo(() => {
    if (roleType === 'super_admin') {
      return subAdmins.find((a) => a.roleType === 'super_admin') || subAdmins[0];
    }
    return subAdmins.find((a) => a.roleType === 'sub_admin') || subAdmins[0];
  }, [subAdmins, roleType]);

  const showToast = (msg: string) => {
    setToast(msg);
    window.setTimeout(() => {
      setToast((prev) => (prev === msg ? null : prev));
    }, 3200);
  };

  const appendActivity = (actionEn: string, actionTa: string, module: string) => {
    const newLog: ActivityLog = {
      id: `act-${Date.now()}`,
      timestamp: '2026-12-16 10:45 AM',
      actor: activeAdmin.name,
      actorRole: roleType === 'super_admin' ? 'Super Admin' : 'Sub Admin',
      actionEn,
      actionTa,
      module,
    };
    setActivityLogs((prev) => [newLog, ...prev]);
  };

  const handleLogin = (role: RoleType) => {
    setRoleType(role);
    setIsLoggedIn(true);
    setActiveModule('dashboard');
    showToast(
      role === 'super_admin'
        ? 'Signed in as Super Admin'
        : 'Signed in as Sub Admin'
    );
  };

  const handleSwitchRole = (role: RoleType) => {
    setRoleType(role);
    setActiveModule('dashboard');
    showToast(
      lang === 'ta'
        ? `நிர்வாகப் பொறுப்பு மாற்றப்பட்டது: ${role === 'super_admin' ? t.common.superAdmin : t.common.subAdmin}`
        : `Switched demo role to ${role === 'super_admin' ? 'Super Admin' : 'Sub Admin'}`
    );
  };

  const handleRegisterMember = (
    member: Member,
    payment: RegistrationPayment | null,
    welfare: WelfareBoardRecord | null,
    newDocuments: Omit<UnionDocument, 'id' | 'uploadedBy'>[]
  ): ReceiptModalData | null => {
    setMembers((prev) => [...prev, member]);
    if (welfare) setWelfareRecords((prev) => [...prev, welfare]);
    if (newDocuments.length) {
      setDocuments((prev) => [
        ...newDocuments.map((d, i) => ({ ...d, id: `doc-${Date.now()}-${i}`, uploadedBy: activeAdmin.name })),
        ...prev,
      ]);
    }
    appendActivity(
      `Registered new member ${member.fullName} (${member.id})`,
      `புதிய உறுப்பினர் ${member.fullNameTa} (${member.id}) பதிவு செய்யப்பட்டார்`,
      'Member Registration'
    );

    setNotifications((prev) => [
      {
        id: `not-${Date.now()}`,
        type: 'registration',
        titleEn: `New Member Registered: ${member.id}`,
        titleTa: `புதிய உறுப்பினர் பதிவு: ${member.id}`,
        messageEn: `${member.fullName} (${member.occupation}) joined the union.`,
        messageTa: `${member.fullNameTa} (${member.occupationTa}) சங்கத்தில் இணைந்தார்.`,
        timestamp: 'Just now',
        read: false,
        targetModule: 'member-list',
      },
      ...prev,
    ]);

    if (!payment) {
      showToast(`${t.common.successTitle} · ${member.id}`);
      return null;
    }
    return recordReceipt(member, payment);
  };

  /** Creates the payment record behind a subscription receipt (all three particulars). */
  const recordReceipt = (
    member: Member,
    entry: RegistrationPayment
  ): ReceiptModalData => {
    const receiptNumber = generateReceiptNumber(
      payments,
      settings.receiptNumberPrefix,
      entry.date
    );
    const p = entry.particulars;
    const isSubscription = p.annualSubscription > 0;
    const newPay: PaymentRecord = {
      id: `pay-${Date.now()}`,
      receiptNumber,
      date: entry.date,
      memberId: member.id,
      payerName: member.fullName,
      payerNameTa: member.fullNameTa,
      category: isSubscription ? 'Annual Subscription' : 'Admission Fee',
      amount: receiptTotal(p),
      method: entry.method,
      referenceNumber: entry.referenceNumber,
      status: 'Paid',
      type: isSubscription ? 'renewal' : 'registration',
      remarks: isSubscription ? `Annual subscription ${p.periodFrom}-${p.periodTo}` : 'Admission fee',
      recordedBy: activeAdmin.name,
      particulars: p,
    };
    setPayments((prev) => [newPay, ...prev]);
    showToast(`${t.common.successTitle} · ${receiptNumber}`);
    return {
      receiptNumber,
      type: newPay.type,
      date: entry.date,
      memberId: member.id,
      payerName: member.fullName,
      categoryLabel: newPay.category,
      amount: newPay.amount,
      method: entry.method,
      referenceNumber: entry.referenceNumber,
      remarks: newPay.remarks,
      particulars: p,
    };
  };

  const handleRecordSubscription = (entry: SubscriptionEntry): ReceiptModalData => {
    const member = members.find((m) => m.id === entry.memberId)!;
    const receipt = recordReceipt(member, entry);
    const p = entry.particulars;
    // Only a payment for the latest period moves the member's renewal dates forward.
    if (p.annualSubscription > 0 && (p.periodFrom || 0) >= Number(member.lastRenewalDate.slice(0, 4))) {
      const newValidity = computeValidityEndDate(entry.date, settings.validityMonths);
      setRenewals((prev) => [
        {
          id: `ren-${Date.now()}`,
          memberId: member.id,
          memberName: member.fullName,
          previousRenewalDate: member.lastRenewalDate,
          renewalDueDate: member.renewalDueDate,
          paymentDate: entry.date,
          amount: p.annualSubscription,
          method: entry.method,
          referenceNumber: entry.referenceNumber,
          receiptNumber: receipt.receiptNumber,
          validityEndDate: newValidity,
        },
        ...prev,
      ]);
      setMembers((prev) =>
        prev.map((m) =>
          m.id === member.id
            ? { ...m, paymentStatus: 'Paid', lastRenewalDate: entry.date, renewalDueDate: newValidity, validityEndDate: newValidity }
            : m
        )
      );
    }
    appendActivity(
      `Issued subscription receipt ${receipt.receiptNumber} (₹${receipt.amount}) for ${member.id}`,
      `${member.id} உறுப்பினருக்கு சந்தா ரசீது ${receipt.receiptNumber} (₹${receipt.amount}) வழங்கப்பட்டது`,
      'Annual Subscription'
    );
    return receipt;
  };

  const handleSaveWelfareRecord = (record: WelfareBoardRecord) => {
    const exists = welfareRecords.some((r) => r.memberId === record.memberId);
    setWelfareRecords((prev) =>
      exists ? prev.map((r) => (r.memberId === record.memberId ? record : r)) : [...prev, record]
    );
    setMembers((prev) =>
      prev.map((m) => (m.id === record.memberId ? { ...m, hasWelfareBoardCard: true } : m))
    );
    appendActivity(
      `${exists ? 'Updated' : 'Registered'} Welfare Board details for ${record.memberId}`,
      `${record.memberId} நலவாரிய விவரங்கள் ${exists ? 'புதுப்பிக்கப்பட்டன' : 'பதிவு செய்யப்பட்டன'}`,
      'Welfare Board'
    );
    showToast(`${t.common.successTitle} · ${record.memberId}`);
  };

  const handleWelfareRenewal = (memberId: string, renewalDate: string) => {
    const next = welfareNextRenewalDate(renewalDate);
    setWelfareRecords((prev) =>
      prev.map((r) =>
        r.memberId === memberId
          ? {
              ...r,
              lastRenewalDate: renewalDate,
              nextRenewalDate: next,
              history: [
                ...r.history,
                { renewalDate, nextRenewalDate: next, recordedOn: TODAY, recordedBy: activeAdmin.name },
              ],
            }
          : r
      )
    );
    appendActivity(
      `Recorded Welfare Board renewal for ${memberId} (valid till ${next})`,
      `${memberId} நலவாரியப் புதுப்பித்தல் பதிவு செய்யப்பட்டது (${next} வரை)`,
      'Welfare Board'
    );
    showToast(`${t.common.successTitle} · ${memberId}`);
  };

  const handleRecordMembershipPayment = (params: {
    memberId: string;
    amount: number;
    date: string;
    method: PaymentMethod;
    referenceNumber: string;
    kind: 'registration' | 'renewal';
  }): ReceiptModalData => {
    const targetMember = members.find((m) => m.id === params.memberId)!;
    const receiptNumber = generateReceiptNumber(
      payments,
      settings.receiptNumberPrefix,
      params.date
    );
    const newValidity = computeValidityEndDate(params.date, settings.validityMonths);

    const newPay: PaymentRecord = {
      id: `pay-${Date.now()}`,
      receiptNumber,
      date: params.date,
      memberId: targetMember.id,
      payerName: targetMember.fullName,
      payerNameTa: targetMember.fullNameTa,
      category: params.kind === 'renewal' ? 'Annual Subscription' : 'Admission Fee',
      amount: params.amount,
      method: params.method,
      referenceNumber: params.referenceNumber,
      status: 'Paid',
      type: params.kind,
      remarks:
        params.kind === 'renewal'
          ? `Annual renewal valid until ${newValidity}`
          : 'Membership registration fee',
      recordedBy: activeAdmin.name,
    };

    setPayments((prev) => [newPay, ...prev]);

    if (params.kind === 'renewal') {
      setRenewals((prev) => [
        {
          id: `ren-${Date.now()}`,
          memberId: targetMember.id,
          memberName: targetMember.fullName,
          previousRenewalDate: targetMember.lastRenewalDate,
          renewalDueDate: targetMember.renewalDueDate,
          paymentDate: params.date,
          amount: params.amount,
          method: params.method,
          referenceNumber: params.referenceNumber,
          receiptNumber,
          validityEndDate: newValidity,
        },
        ...prev,
      ]);
    }

    setMembers((prev) =>
      prev.map((m) =>
        m.id === targetMember.id
          ? {
              ...m,
              paymentStatus: 'Paid',
              lastRenewalDate: params.date,
              renewalDueDate: newValidity,
              validityEndDate: newValidity,
            }
          : m
      )
    );

    appendActivity(
      `Recorded ${params.kind} payment (₹${params.amount}) for ${targetMember.id}`,
      `${targetMember.id} உறுப்பினருக்கு கட்டணம் (₹${params.amount}) பதிவு செய்யப்பட்டது`,
      params.kind === 'renewal' ? 'Membership Renewal' : 'Payment Collection'
    );

    showToast(`${t.common.successTitle} · ${receiptNumber}`);

    return {
      receiptNumber,
      type: params.kind,
      date: params.date,
      memberId: targetMember.id,
      payerName: targetMember.fullName,
      categoryLabel:
        params.kind === 'renewal'
          ? 'Annual Subscription'
          : 'Admission Fee',
      amount: params.amount,
      method: params.method,
      referenceNumber: params.referenceNumber,
      remarks: newPay.remarks,
    };
  };

  const handleAddDonation = (don: {
    donorName: string;
    donorMobile: string;
    memberId?: string;
    amount: number;
    date: string;
    method: PaymentMethod;
    referenceNumber: string;
    description: string;
    remarks: string;
  }): ReceiptModalData => {
    const receiptNumber = generateReceiptNumber(payments, 'DON', don.date);
    const newDonation: DonationRecord = {
      id: `don-${Date.now()}`,
      receiptNumber,
      ...don,
    };
    setDonations((prev) => [newDonation, ...prev]);

    const newPay: PaymentRecord = {
      id: `pay-${Date.now()}`,
      receiptNumber,
      date: don.date,
      memberId: don.memberId,
      payerName: don.donorName,
      category: 'Donation',
      amount: don.amount,
      method: don.method,
      referenceNumber: don.referenceNumber,
      status: 'Paid',
      type: 'donation',
      remarks: don.description,
      recordedBy: activeAdmin.name,
    };
    setPayments((prev) => [newPay, ...prev]);

    appendActivity(
      `Recorded ₹${don.amount} donation from ${don.donorName}`,
      `${don.donorName} நன்கொடை ₹${don.amount} பதிவு செய்யப்பட்டது`,
      'Donation Collection'
    );
    showToast(`${t.common.successTitle} · ${receiptNumber}`);

    return {
      receiptNumber,
      type: 'donation',
      date: don.date,
      memberId: don.memberId,
      payerName: don.donorName,
      categoryLabel: don.description,
      amount: don.amount,
      method: don.method,
      referenceNumber: don.referenceNumber,
      remarks: don.remarks,
    };
  };

  const handleAddOtherPayment = (rec: {
    category: string;
    description: string;
    amount: number;
    date: string;
    method: PaymentMethod;
    referenceNumber: string;
    remarks: string;
  }): ReceiptModalData => {
    const receiptNumber = generateReceiptNumber(payments, 'OTH', rec.date);
    const newRec: OtherPaymentRecord = {
      id: `oth-${Date.now()}`,
      receiptNumber,
      ...rec,
    };
    setOtherPayments((prev) => [newRec, ...prev]);

    const newPay: PaymentRecord = {
      id: `pay-${Date.now()}`,
      receiptNumber,
      date: rec.date,
      payerName: rec.description,
      category: 'Other Payment',
      subCategory: rec.category,
      amount: rec.amount,
      method: rec.method,
      referenceNumber: rec.referenceNumber,
      status: 'Paid',
      type: 'other',
      remarks: rec.remarks,
      recordedBy: activeAdmin.name,
    };
    setPayments((prev) => [newPay, ...prev]);

    appendActivity(
      `Recorded ${rec.category} (₹${rec.amount})`,
      `${rec.category} (₹${rec.amount}) பதிவு செய்யப்பட்டது`,
      'Other Payments'
    );
    showToast(`${t.common.successTitle} · ${receiptNumber}`);

    return {
      receiptNumber,
      type: 'other',
      date: rec.date,
      payerName: rec.description,
      categoryLabel: rec.category,
      amount: rec.amount,
      method: rec.method,
      referenceNumber: rec.referenceNumber,
      remarks: rec.remarks,
    };
  };

  const unreadNotifications = notifications.filter((n) => !n.read).length;
  const pendingRenewalsCount = members.filter(
    (m) =>
      m.status !== 'Removed' &&
      (m.paymentStatus === 'Pending' || m.paymentStatus === 'Expired')
  ).length;

  const welfareAlertCount = welfareRecords.filter((r) => {
    const m = members.find((x) => x.id === r.memberId);
    return m && m.status !== 'Removed' && getWelfareStatus(r.nextRenewalDate) !== 'Active';
  }).length;

  const openProfile = (id: string) => {
    setSelectedProfileId(id);
    setActiveModule('member-profile');
  };

  const moduleTitleMap: Record<ModuleId, string> = {
    dashboard: t.nav.dashboard,
    'new-member': t.nav.newMember,
    'member-list': t.nav.memberList,
    'member-profile': t.members.profileTitle,
    'id-cards': t.nav.idCards,
    'payment-receipt': t.nav.paymentReceipt,
    renewal: t.nav.renewal,
    'pending-renewals': t.nav.pendingRenewals,
    'subscription-receipts': t.nav.subscriptionReceipts,
    'welfare-board': t.nav.welfareBoard,
    'subscription-report': t.nav.subscriptionReport,
    donations: t.nav.donations,
    'other-payments': t.nav.otherPayments,
    income: t.nav.income,
    expenses: t.nav.expenses,
    reports: t.nav.reports,
    'removed-members': t.nav.removedMembers,
    documents: t.nav.documents,
    notifications: t.nav.notifications,
    'admin-management': t.nav.adminManagement,
    settings: t.nav.settings,
    help: t.nav.help,
  };

  if (!isLoggedIn) {
    return (
      <LoginScreen
        settings={settings}
        lang={lang}
        onToggleLang={setLang}
        onLogin={handleLogin}
      />
    );
  }

  const profileMember =
    members.find((m) => m.id === selectedProfileId) || members[0];

  return (
    <div className="flex min-h-screen flex-col bg-[#F4F7FB]">
      <Header
        settings={settings}
        lang={lang}
        onToggleLang={setLang}
        activeAdmin={activeAdmin}
        roleType={roleType}
        onSwitchRole={handleSwitchRole}
        notifications={notifications}
        onMarkNotificationRead={(id) =>
          setNotifications((prev) =>
            prev.map((n) => (n.id === id ? { ...n, read: true } : n))
          )
        }
        onMarkAllNotificationsRead={() =>
          setNotifications((prev) => prev.map((n) => ({ ...n, read: true })))
        }
        onNavigate={setActiveModule}
        onLogout={() => setIsLoggedIn(false)}
        onToggleMobileSidebar={() => setMobileSidebarOpen((v) => !v)}
      />

      <div className="flex flex-1">
        <Sidebar
          activeModule={activeModule}
          onSelectModule={setActiveModule}
          lang={lang}
          collapsed={sidebarCollapsed}
          onToggleCollapse={() => setSidebarCollapsed((c) => !c)}
          mobileOpen={mobileSidebarOpen}
          onCloseMobile={() => setMobileSidebarOpen(false)}
          unreadNotifications={unreadNotifications}
          pendingRenewalsCount={pendingRenewalsCount}
          welfareAlertCount={welfareAlertCount}
          roleType={roleType}
          permissions={activeAdmin.permissions}
        />

        <main className="min-w-0 flex-1 p-4 sm:p-6">
          {/* Breadcrumb */}
          <nav aria-label="Breadcrumb" className="no-print mb-4 flex items-center gap-2 text-xs text-[#64748B]">
            <button
              type="button"
              onClick={() => setActiveModule('dashboard')}
              className="inline-flex items-center gap-1 font-semibold text-[#0870E8] hover:underline"
            >
              <Home className="h-3.5 w-3.5" />
              <span>{t.nav.dashboard}</span>
            </button>
            {activeModule !== 'dashboard' && (
              <>
                <ChevronRight className="h-3.5 w-3.5" />
                <span className="font-bold text-[#172554]">
                  {moduleTitleMap[activeModule]}
                </span>
              </>
            )}
          </nav>

          {activeModule === 'dashboard' && (
            <DashboardPage
              lang={lang}
              members={members}
              payments={payments}
              donations={donations}
              expenses={expenses}
              activityLogs={activityLogs}
              onNavigate={setActiveModule}
              onSelectMemberProfile={(id) => {
                setSelectedProfileId(id);
                setActiveModule('member-profile');
              }}
            />
          )}

          {activeModule === 'new-member' && (
            <NewMemberPage
              lang={lang}
              members={members}
              payments={payments}
              settings={settings}
              onRegisterMember={handleRegisterMember}
              onAddOccupation={(occ) => {
                if (!settings.occupations.some((o) => o.en.toLowerCase() === occ.en.toLowerCase())) {
                  setSettings((prev) => ({ ...prev, occupations: [...prev.occupations, occ] }));
                }
              }}
              onOpenReceipt={setActiveReceipt}
              onViewProfile={(id) => {
                setSelectedProfileId(id);
                setActiveModule('member-profile');
              }}
            />
          )}

          {activeModule === 'member-list' && (
            <MemberListPage
              lang={lang}
              members={members}
              occupations={settings.occupations}
              roleType={roleType}
              permissions={activeAdmin.permissions}
              onViewProfile={(id) => {
                setSelectedProfileId(id);
                setActiveModule('member-profile');
              }}
              onOpenIdCard={(id) => {
                setSelectedIdCardMemberId(id);
                setActiveModule('id-cards');
              }}
              onUpdateMember={(updated) => {
                setMembers((prev) =>
                  prev.map((m) => (m.id === updated.id ? updated : m))
                );
                showToast(`${t.common.successTitle} · ${updated.id}`);
              }}
              onNavigateNewMember={() => setActiveModule('new-member')}
              onNotifyToast={showToast}
            />
          )}

          {activeModule === 'member-profile' && profileMember && (
            <MemberProfilePage
              lang={lang}
              member={profileMember}
              settings={settings}
              payments={payments}
              renewals={renewals}
              donations={donations}
              welfareRecord={welfareRecords.find((r) => r.memberId === profileMember.id)}
              documents={documents}
              activityLogs={activityLogs}
              onBack={() => setActiveModule('member-list')}
              onOpenIdCard={(id) => {
                setSelectedIdCardMemberId(id);
                setActiveModule('id-cards');
              }}
              onOpenReceipt={setActiveReceipt}
            />
          )}

          {activeModule === 'id-cards' && (
            <IdCardPage
              lang={lang}
              members={members}
              selectedMemberId={selectedIdCardMemberId}
              onSelectMember={setSelectedIdCardMemberId}
              settings={settings}
              onNotifyToast={showToast}
            />
          )}

          {(activeModule === 'payment-receipt' ||
            activeModule === 'renewal' ||
            activeModule === 'pending-renewals') && (
            <PaymentRenewalPage
              lang={lang}
              initialTab={
                activeModule === 'renewal'
                  ? 'renewal'
                  : activeModule === 'pending-renewals'
                  ? 'pending'
                  : 'new-payment'
              }
              members={members}
              payments={payments}
              settings={settings}
              roleType={roleType}
              onRecordSubscription={handleRecordSubscription}
              onRecordMembershipPayment={handleRecordMembershipPayment}
              onOpenReceipt={setActiveReceipt}
              onNotifyToast={showToast}
            />
          )}

          {activeModule === 'subscription-receipts' && (
            <SubscriptionReceiptsPage
              lang={lang}
              members={members}
              payments={payments}
              onOpenReceipt={setActiveReceipt}
              onNewReceipt={() => setActiveModule('renewal')}
            />
          )}

          {activeModule === 'welfare-board' && (
            <WelfareBoardPage
              lang={lang}
              members={members}
              records={welfareRecords}
              onSaveRecord={handleSaveWelfareRecord}
              onRenew={handleWelfareRenewal}
              onViewProfile={openProfile}
            />
          )}

          {activeModule === 'subscription-report' && (
            <SubscriptionReportPage
              lang={lang}
              members={members}
              payments={payments}
              settings={settings}
              onNotifyToast={showToast}
            />
          )}

          {activeModule === 'donations' && (
            <DonationPage
              lang={lang}
              members={members}
              donations={donations}
              onAddDonation={handleAddDonation}
              onOpenReceipt={setActiveReceipt}
            />
          )}

          {activeModule === 'other-payments' && (
            <OtherPaymentPage
              lang={lang}
              roleType={roleType}
              categories={settings.otherPaymentCategories}
              records={otherPayments}
              onAddCategory={(cat) => {
                if (!settings.otherPaymentCategories.includes(cat)) {
                  setSettings((prev) => ({
                    ...prev,
                    otherPaymentCategories: [...prev.otherPaymentCategories, cat],
                  }));
                  showToast(`${t.common.successTitle}: ${cat}`);
                }
              }}
              onAddOtherPayment={handleAddOtherPayment}
              onUpdateOtherPayment={(updated) => {
                setOtherPayments((prev) =>
                  prev.map((o) => (o.id === updated.id ? updated : o))
                );
                showToast(t.common.successTitle);
              }}
              onOpenReceipt={setActiveReceipt}
            />
          )}

          {activeModule === 'income' && (
            <IncomeManagementPage
              lang={lang}
              payments={payments}
              expenses={expenses}
              onOpenReceipt={setActiveReceipt}
            />
          )}

          {activeModule === 'expenses' && (
            <ExpenseManagementPage
              lang={lang}
              payments={payments}
              expenses={expenses}
              roleType={roleType}
              permissions={activeAdmin.permissions}
              onAddExpense={(exp) => {
                const newExp: ExpenseRecord = {
                  ...exp,
                  id: `exp-${Date.now()}`,
                  recordedBy: activeAdmin.name,
                };
                setExpenses((prev) => [newExp, ...prev]);
                appendActivity(
                  `Added expense ${exp.category} (₹${exp.amount})`,
                  `செலவு ${exp.category} (₹${exp.amount}) பதிவு செய்யப்பட்டது`,
                  'Expense Management'
                );
                showToast(t.common.successTitle);
              }}
              onUpdateExpense={(updated) => {
                setExpenses((prev) =>
                  prev.map((e) => (e.id === updated.id ? updated : e))
                );
                showToast(t.common.successTitle);
              }}
              onDeleteExpense={(id) => {
                setExpenses((prev) => prev.filter((e) => e.id !== id));
                showToast(lang === 'ta' ? 'செலவு நீக்கப்பட்டது' : 'Expense removed');
              }}
              onNotifyToast={showToast}
            />
          )}

          {activeModule === 'reports' && (
            <ReportsPage
              lang={lang}
              members={members}
              payments={payments}
              donations={donations}
              expenses={expenses}
              onNotifyToast={showToast}
              onOpenSubscriptionReport={() => setActiveModule('subscription-report')}
            />
          )}

          {activeModule === 'removed-members' && (
            <RemovedMembersPage
              lang={lang}
              members={members}
              roleType={roleType}
              permissions={activeAdmin.permissions}
              activeAdminName={activeAdmin.name}
              onRemoveMember={(memberId, reason, date, remarks) => {
                setMembers((prev) =>
                  prev.map((m) =>
                    m.id === memberId
                      ? {
                          ...m,
                          status: 'Removed',
                          removedDate: date,
                          removalReason: reason,
                          removedBy: activeAdmin.name,
                          remarks: remarks || m.remarks,
                        }
                      : m
                  )
                );
                appendActivity(
                  `Moved member ${memberId} to Removed Members`,
                  `${memberId} உறுப்பினர் நீக்கப்பட்ட பட்டியலுக்கு மாற்றப்பட்டார்`,
                  'Removed Members'
                );
                showToast(`${memberId} archived`);
              }}
              onRestoreMember={(memberId, note) => {
                setMembers((prev) =>
                  prev.map((m) =>
                    m.id === memberId
                      ? {
                          ...m,
                          status: 'Active',
                          restorationHistory: [
                            ...(m.restorationHistory || []),
                            {
                              restoredDate: '2026-12-16',
                              restoredBy: activeAdmin.name,
                              note,
                            },
                          ],
                        }
                      : m
                  )
                );
                appendActivity(
                  `Restored member ${memberId} back to Active`,
                  `${memberId} உறுப்பினர் மீண்டும் செயலில் உள்ளவராக மீட்டெடுக்கப்பட்டார்`,
                  'Member Restoration'
                );
                showToast(`${memberId} restored`);
              }}
            />
          )}

          {activeModule === 'documents' && (
            <DocumentsPage
              lang={lang}
              documents={documents}
              members={members}
              roleType={roleType}
              permissions={activeAdmin.permissions}
              activeAdminName={activeAdmin.name}
              onAddDocument={(doc) => {
                setDocuments((prev) => [{ ...doc, id: `doc-${Date.now()}` }, ...prev]);
                showToast(t.common.successTitle);
              }}
              onDeleteDocument={(id) => {
                setDocuments((prev) => prev.filter((d) => d.id !== id));
                showToast(lang === 'ta' ? 'ஆவணம் நீக்கப்பட்டது' : 'Document deleted');
              }}
              onNotifyToast={showToast}
            />
          )}

          {activeModule === 'notifications' && (
            <NotificationsPage
              lang={lang}
              notifications={notifications}
              onMarkRead={(id) =>
                setNotifications((prev) =>
                  prev.map((n) => (n.id === id ? { ...n, read: true } : n))
                )
              }
              onMarkAllRead={() =>
                setNotifications((prev) => prev.map((n) => ({ ...n, read: true })))
              }
              onAddAnnouncement={(titleEn, messageEn) => {
                setNotifications((prev) => [
                  {
                    id: `not-${Date.now()}`,
                    type: 'announcement',
                    titleEn,
                    titleTa: titleEn,
                    messageEn,
                    messageTa: messageEn,
                    timestamp: 'Just now',
                    read: false,
                    targetModule: 'notifications',
                  },
                  ...prev,
                ]);
                showToast(t.common.successTitle);
              }}
              onNavigate={setActiveModule}
            />
          )}

          {activeModule === 'admin-management' && (
            <AdminManagementPage
              lang={lang}
              roleType={roleType}
              onSwitchRole={handleSwitchRole}
              subAdmins={subAdmins}
              activityLogs={activityLogs}
              onCreateSubAdmin={(adm) => {
                setSubAdmins((prev) => [...prev, adm]);
                showToast(`${t.common.successTitle} · ${adm.username}`);
              }}
              onUpdateSubAdmin={(updated) => {
                setSubAdmins((prev) =>
                  prev.map((a) => (a.id === updated.id ? updated : a))
                );
                showToast(t.common.successTitle);
              }}
              onNotifyToast={showToast}
            />
          )}

          {activeModule === 'settings' && (
            <SettingsPage
              lang={lang}
              onToggleLang={setLang}
              settings={settings}
              onSaveSettings={(updated) => {
                setSettings(updated);
                showToast(t.common.successTitle);
              }}
              onLogout={() => setIsLoggedIn(false)}
            />
          )}

          {activeModule === 'help' && (
            <HelpSupportPage
              lang={lang}
              settings={settings}
              onNotifyToast={showToast}
            />
          )}
        </main>
      </div>

      <Footer settings={settings} lang={lang} />

      <ReceiptModal
        receipt={activeReceipt}
        settings={settings}
        lang={lang}
        onClose={() => setActiveReceipt(null)}
        onNotifyToast={showToast}
      />

      {toast && (
        <div
          role="status"
          aria-live="polite"
          className="no-print fixed right-5 bottom-5 z-50 flex items-center gap-2 rounded-xl border border-[#A7F3D0] bg-[#07377F] px-4 py-3 text-xs font-bold text-white shadow-xl"
        >
          <CheckCircle2 className="h-4 w-4 text-[#4ADE80]" />
          <span>{toast}</span>
        </div>
      )}
    </div>
  );
}
