import React, { useState } from 'react';
import {
  AlertTriangle,
  BarChart3,
  Bell,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  CreditCard,
  FileText,
  FolderOpen,
  HeartHandshake,
  HelpCircle,
  Home,
  IdCard,
  IndianRupee,
  ReceiptText,
  RefreshCw,
  Settings,
  ShieldCheck,
  ShieldPlus,
  FileBarChart,
  TrendingDown,
  TrendingUp,
  UserMinus,
  UserPlus,
  Users,
  X,
} from 'lucide-react';
import {
  Language,
  ModuleId,
  PermissionMatrix,
  PermissionModuleKey,
  RoleType,
} from '../../types/union';
import { getT } from '../../i18n/translations';
import { hasPermission } from '../../utils/calculations';

interface SidebarProps {
  activeModule: ModuleId;
  onSelectModule: (mod: ModuleId) => void;
  lang: Language;
  collapsed: boolean;
  onToggleCollapse: () => void;
  mobileOpen: boolean;
  onCloseMobile: () => void;
  unreadNotifications: number;
  pendingRenewalsCount: number;
  welfareAlertCount: number;
  roleType: RoleType;
  permissions: PermissionMatrix;
}

interface NavItem {
  id: ModuleId;
  label: string;
  secondaryLabel: string;
  icon: React.ElementType;
  permKey: PermissionModuleKey;
  badge?: number;
  badgeColor?: string;
}

export const Sidebar: React.FC<SidebarProps> = ({
  activeModule,
  onSelectModule,
  lang,
  collapsed,
  onToggleCollapse,
  mobileOpen,
  onCloseMobile,
  unreadNotifications,
  pendingRenewalsCount,
  welfareAlertCount,
  roleType,
  permissions,
}) => {
  const t = getT(lang);
  const tEn = getT('en');
  const tTa = getT('ta');

  const [openGroups, setOpenGroups] = useState<Record<string, boolean>>({
    membership: true,
    finance: true,
    administration: true,
  });

  const toggleGroup = (key: string) => {
    setOpenGroups((prev) => ({ ...prev, [key]: !prev[key] }));
  };

  const membershipItems: NavItem[] = [
    {
      id: 'new-member',
      label: t.nav.newMember,
      secondaryLabel: lang === 'ta' ? tEn.nav.newMember : tTa.nav.newMember,
      icon: UserPlus,
      permKey: 'memberRegistration',
    },
    {
      id: 'member-list',
      label: t.nav.memberList,
      secondaryLabel: lang === 'ta' ? tEn.nav.memberList : tTa.nav.memberList,
      icon: Users,
      permKey: 'memberList',
    },
    {
      id: 'id-cards',
      label: t.nav.idCards,
      secondaryLabel: lang === 'ta' ? tEn.nav.idCards : tTa.nav.idCards,
      icon: IdCard,
      permKey: 'idCardGeneration',
    },
    {
      id: 'welfare-board',
      label: t.nav.welfareBoard,
      secondaryLabel: lang === 'ta' ? tEn.nav.welfareBoard : tTa.nav.welfareBoard,
      icon: ShieldPlus,
      permKey: 'welfareBoard',
      badge: welfareAlertCount,
      badgeColor: 'bg-[#F97316]',
    },
    {
      id: 'removed-members',
      label: t.nav.removedMembers,
      secondaryLabel: lang === 'ta' ? tEn.nav.removedMembers : tTa.nav.removedMembers,
      icon: UserMinus,
      permKey: 'removedMembersList',
    },
  ];

  const financeItems: NavItem[] = [
    {
      id: 'payment-receipt',
      label: t.nav.paymentReceipt,
      secondaryLabel: lang === 'ta' ? tEn.nav.paymentReceipt : tTa.nav.paymentReceipt,
      icon: IndianRupee,
      permKey: 'paymentCollection',
    },
    {
      id: 'renewal',
      label: t.nav.renewal,
      secondaryLabel: lang === 'ta' ? tEn.nav.renewal : tTa.nav.renewal,
      icon: RefreshCw,
      permKey: 'membershipRenewal',
    },
    {
      id: 'subscription-receipts',
      label: t.nav.subscriptionReceipts,
      secondaryLabel: lang === 'ta' ? tEn.nav.subscriptionReceipts : tTa.nav.subscriptionReceipts,
      icon: ReceiptText,
      permKey: 'paymentCollection',
    },
    {
      id: 'pending-renewals',
      label: t.nav.pendingRenewals,
      secondaryLabel: lang === 'ta' ? tEn.nav.pendingRenewals : tTa.nav.pendingRenewals,
      icon: AlertTriangle,
      permKey: 'membershipRenewal',
      badge: pendingRenewalsCount,
      badgeColor: 'bg-[#F97316]',
    },
    {
      id: 'donations',
      label: t.nav.donations,
      secondaryLabel: lang === 'ta' ? tEn.nav.donations : tTa.nav.donations,
      icon: HeartHandshake,
      permKey: 'donationCollection',
    },
    {
      id: 'other-payments',
      label: t.nav.otherPayments,
      secondaryLabel: lang === 'ta' ? tEn.nav.otherPayments : tTa.nav.otherPayments,
      icon: CreditCard,
      permKey: 'paymentCollection',
    },
    {
      id: 'income',
      label: t.nav.income,
      secondaryLabel: lang === 'ta' ? tEn.nav.income : tTa.nav.income,
      icon: TrendingUp,
      permKey: 'incomeManagement',
    },
    {
      id: 'expenses',
      label: t.nav.expenses,
      secondaryLabel: lang === 'ta' ? tEn.nav.expenses : tTa.nav.expenses,
      icon: TrendingDown,
      permKey: 'expenseManagement',
    },
    {
      id: 'reports',
      label: t.nav.reports,
      secondaryLabel: lang === 'ta' ? tEn.nav.reports : tTa.nav.reports,
      icon: BarChart3,
      permKey: 'reportsAccess',
    },
    {
      id: 'subscription-report',
      label: t.nav.subscriptionReport,
      secondaryLabel: lang === 'ta' ? tEn.nav.subscriptionReport : tTa.nav.subscriptionReport,
      icon: FileBarChart,
      permKey: 'reportsAccess',
    },
  ];

  const adminItems: NavItem[] = [
    {
      id: 'documents',
      label: t.nav.documents,
      secondaryLabel: lang === 'ta' ? tEn.nav.documents : tTa.nav.documents,
      icon: FolderOpen,
      permKey: 'documentManagement',
    },
    {
      id: 'notifications',
      label: t.nav.notifications,
      secondaryLabel: lang === 'ta' ? tEn.nav.notifications : tTa.nav.notifications,
      icon: Bell,
      permKey: 'notificationAccess',
      badge: unreadNotifications,
      badgeColor: 'bg-[#E32636]',
    },
    {
      id: 'admin-management',
      label: t.nav.adminManagement,
      secondaryLabel: lang === 'ta' ? tEn.nav.adminManagement : tTa.nav.adminManagement,
      icon: ShieldCheck,
      permKey: 'applicationSettings',
    },
    {
      id: 'settings',
      label: t.nav.settings,
      secondaryLabel: lang === 'ta' ? tEn.nav.settings : tTa.nav.settings,
      icon: Settings,
      permKey: 'applicationSettings',
    },
    {
      id: 'help',
      label: t.nav.help,
      secondaryLabel: lang === 'ta' ? tEn.nav.help : tTa.nav.help,
      icon: HelpCircle,
      permKey: 'dashboard',
    },
  ];

  const renderNavItem = (item: NavItem) => {
    const allowed =
      item.id === 'help' ||
      hasPermission(roleType, permissions, item.permKey, 'view');

    if (!allowed) return null;

    const Icon = item.icon;
    const isActive =
      activeModule === item.id ||
      (item.id === 'member-list' && activeModule === 'member-profile');

    return (
      <button
        key={item.id}
        type="button"
        onClick={() => {
          onSelectModule(item.id);
          onCloseMobile();
        }}
        title={collapsed ? item.label : undefined}
        className={`group flex w-full items-center justify-between gap-2.5 rounded-lg px-3 py-2 text-left transition-colors ${
          isActive
            ? 'bg-[#0870E8] text-white shadow-sm'
            : 'text-blue-100/90 hover:bg-white/10 hover:text-white'
        }`}
      >
        <div className="flex min-w-0 items-center gap-2.5">
          <Icon
            className={`h-4 w-4 shrink-0 ${
              isActive ? 'text-white' : 'text-blue-200 group-hover:text-white'
            }`}
          />
          {!collapsed && (
            <div className="min-w-0">
              <p className="line-clamp-2 text-[13px] font-semibold leading-tight">{item.label}</p>
              <p className="truncate text-[10px] leading-tight text-blue-200/75">
                {item.secondaryLabel}
              </p>
            </div>
          )}
        </div>
        {!collapsed && item.badge !== undefined && item.badge > 0 && (
          <span
            className={`inline-flex h-5 min-w-[20px] shrink-0 items-center justify-center rounded-full px-1.5 font-mono text-[10px] font-bold text-white tabular-nums ${
              item.badgeColor || 'bg-[#E32636]'
            }`}
          >
            {item.badge}
          </span>
        )}
      </button>
    );
  };

  const renderGroup = (
    key: string,
    title: string,
    items: NavItem[]
  ) => {
    const visible = items.filter(
      (i) => i.id === 'help' || hasPermission(roleType, permissions, i.permKey, 'view')
    );
    if (visible.length === 0) return null;

    return (
      <div className="space-y-1">
        {!collapsed && (
          <button
            type="button"
            onClick={() => toggleGroup(key)}
            className="flex w-full items-center justify-between px-3 pt-2 pb-1 text-[11px] font-bold uppercase tracking-wider text-blue-300/80 hover:text-white"
          >
            <span>{title}</span>
            <ChevronDown
              className={`h-3.5 w-3.5 transition-transform ${
                openGroups[key] ? 'rotate-0' : '-rotate-90'
              }`}
            />
          </button>
        )}
        {(collapsed || openGroups[key]) && (
          <div className="space-y-0.5">{visible.map(renderNavItem)}</div>
        )}
      </div>
    );
  };

  const sidebarContent = (
    <div
      className="flex h-full flex-col justify-between text-white"
      style={{
        background: 'linear-gradient(180deg, #07377F 0%, #062963 60%, #041C47 100%)',
      }}
    >
      {/* Top Collapse Toggle / Mobile Close */}
      <div className="flex items-center justify-between border-b border-white/10 px-3 py-2.5">
        {!collapsed && (
          <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-blue-200">
            <FileText className="h-3.5 w-3.5 text-[#FDE047]" />
            <span>
              {roleType === 'super_admin' ? t.common.superAdmin : t.common.subAdmin}
            </span>
          </span>
        )}
        <button
          type="button"
          onClick={onToggleCollapse}
          aria-label={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
          className="hidden h-7 w-7 items-center justify-center rounded-md bg-white/10 text-blue-100 hover:bg-white/20 lg:inline-flex"
        >
          {collapsed ? <ChevronRight className="h-4 w-4" /> : <ChevronLeft className="h-4 w-4" />}
        </button>
        <button
          type="button"
          onClick={onCloseMobile}
          aria-label="Close navigation menu"
          className="inline-flex h-8 w-8 items-center justify-center rounded-md bg-white/10 text-white lg:hidden"
        >
          <X className="h-4 w-4" />
        </button>
      </div>

      {/* Navigation Links */}
      <nav
        aria-label="Primary Union Navigation"
        className="sidebar-scrollbar flex-1 space-y-2 overflow-y-auto px-2.5 py-3"
      >
        {/* Dashboard Primary Entry */}
        {renderNavItem({
          id: 'dashboard',
          label: t.nav.dashboard,
          secondaryLabel: lang === 'ta' ? tEn.nav.dashboard : tTa.nav.dashboard,
          icon: Home,
          permKey: 'dashboard',
        })}

        {renderGroup('membership', t.nav.groupMembership, membershipItems)}
        {renderGroup('finance', t.nav.groupFinance, financeItems)}
        {renderGroup('administration', t.nav.groupAdministration, adminItems)}
      </nav>

      {/* Bottom Union Motto */}
      {!collapsed && (
        <div className="border-t border-white/10 bg-[#041A40]/70 px-4 py-3">
          <p className="text-xs font-bold leading-snug text-[#4ADE80]">
            {tTa.nav.mottoLine1} · {tTa.nav.mottoLine2}
          </p>
          <p className="mt-0.5 text-[11px] font-semibold text-blue-200">
            {tEn.nav.mottoLine1} · {tEn.nav.mottoLine2}
          </p>
        </div>
      )}
    </div>
  );

  return (
    <>
      {/* Desktop Fixed/Collapsible Sidebar */}
      <aside
        className={`no-print hidden shrink-0 transition-[width] duration-200 lg:block ${
          collapsed ? 'w-[68px]' : 'w-[264px]'
        }`}
      >
        <div className="sticky top-[117px] h-[calc(100vh-117px)]">{sidebarContent}</div>
      </aside>

      {/* Mobile Drawer Sidebar */}
      {mobileOpen && (
        <div className="no-print fixed inset-0 z-50 flex lg:hidden">
          <div
            className="fixed inset-0 bg-slate-900/50 backdrop-blur-[1px]"
            onClick={onCloseMobile}
          />
          <aside className="relative z-10 h-full w-72 shadow-2xl">{sidebarContent}</aside>
        </div>
      )}
    </>
  );
};
