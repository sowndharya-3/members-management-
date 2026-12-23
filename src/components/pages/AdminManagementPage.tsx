import React, { useState } from 'react';
import {
  Activity,
  KeyRound,
  ShieldCheck,
  UserCheck,
  UserPlus,
  X,
} from 'lucide-react';
import {
  ActivityLog,
  Language,
  PermissionAction,
  PermissionModuleKey,
  RoleType,
  SubAdmin,
} from '../../types/union';
import { getT, valueLabel } from '../../i18n/translations';
import { buildDefaultPermissions } from '../../data/mockData';
import { StatusBadge } from '../common/StatusBadge';

interface AdminManagementPageProps {
  lang: Language;
  roleType: RoleType;
  onSwitchRole: (role: RoleType) => void;
  subAdmins: SubAdmin[];
  activityLogs: ActivityLog[];
  onCreateSubAdmin: (admin: SubAdmin) => void;
  onUpdateSubAdmin: (admin: SubAdmin) => void;
  onNotifyToast: (msg: string) => void;
}

const MODULE_LABELS: { key: PermissionModuleKey; en: string; ta: string }[] = [
  { key: 'dashboard', en: 'Dashboard Access', ta: 'முகப்பு அணுகல்' },
  { key: 'memberRegistration', en: 'Member Registration', ta: 'உறுப்பினர் பதிவு' },
  { key: 'memberList', en: 'Member List Access', ta: 'உறுப்பினர் பட்டியல்' },
  { key: 'memberProfileEdit', en: 'Member Profile Editing', ta: 'சுயவிவரம் திருத்தம்' },
  { key: 'idCardGeneration', en: 'ID Card Generation', ta: 'அடையாள அட்டை' },
  { key: 'membershipRenewal', en: 'Membership Renewal', ta: 'உறுப்பினர் புதுப்பிப்பு' },
  { key: 'paymentCollection', en: 'Payment Collection', ta: 'கட்டண வசூல்' },
  { key: 'donationCollection', en: 'Donation Collection', ta: 'நன்கொடை வசூல்' },
  { key: 'incomeManagement', en: 'Income Management', ta: 'வரவு மேலாண்மை' },
  { key: 'expenseManagement', en: 'Expense Management', ta: 'செலவு மேலாண்மை' },
  { key: 'reportsAccess', en: 'Reports Access', ta: 'அறிக்கைகள்' },
  { key: 'pdfExcelExport', en: 'PDF / Excel Export', ta: 'PDF / Excel பதிவிறக்கம்' },
  { key: 'documentManagement', en: 'Document Management', ta: 'ஆவண மேலாண்மை' },
  { key: 'memberRemoval', en: 'Member Removal', ta: 'உறுப்பினர் நீக்கம்' },
  { key: 'removedMembersList', en: 'Removed Members List', ta: 'நீக்கப்பட்டோர் பட்டியல்' },
  { key: 'memberRestoration', en: 'Member Restoration', ta: 'உறுப்பினர் மீட்டமைப்பு' },
  { key: 'notificationAccess', en: 'Notification Access', ta: 'அறிவிப்பு அணுகல்' },
  { key: 'applicationSettings', en: 'Application Settings', ta: 'பயன்பாட்டு அமைப்புகள்' },
  { key: 'welfareBoard', en: 'Welfare Board Management', ta: 'நலவாரியம் மேலாண்மை' },
];

const ACTIONS: PermissionAction[] = [
  'view',
  'add',
  'edit',
  'delete',
  'export',
  'print',
  'manage',
];

export const AdminManagementPage: React.FC<AdminManagementPageProps> = ({
  lang,
  roleType,
  onSwitchRole,
  subAdmins,
  activityLogs,
  onCreateSubAdmin,
  onUpdateSubAdmin,
  onNotifyToast,
}) => {
  const t = getT(lang);
  const [selectedAdminId, setSelectedAdminId] = useState(
    subAdmins.find((a) => a.roleType === 'sub_admin')?.id || subAdmins[0]?.id
  );
  const [createOpen, setCreateOpen] = useState(false);

  const [newName, setNewName] = useState('');
  const [newUsername, setNewUsername] = useState('');
  const [newMobile, setNewMobile] = useState('');
  const [newEmail, setNewEmail] = useState('');
  const [newPassword, setNewPassword] = useState('union@123');
  const [newRoleLabel, setNewRoleLabel] = useState('District Coordinator (Sub Admin)');

  const selectedAdmin =
    subAdmins.find((a) => a.id === selectedAdminId) || subAdmins[0];

  const handleTogglePermission = (
    modKey: PermissionModuleKey,
    action: PermissionAction
  ) => {
    if (!selectedAdmin) return;
    const updated: SubAdmin = {
      ...selectedAdmin,
      permissions: {
        ...selectedAdmin.permissions,
        [modKey]: {
          ...selectedAdmin.permissions[modKey],
          [action]: !selectedAdmin.permissions[modKey][action],
        },
      },
    };
    onUpdateSubAdmin(updated);
  };

  const handleCreateSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newName.trim() || !newUsername.trim()) return;
    const created: SubAdmin = {
      id: `adm-${Date.now().toString().slice(-4)}`,
      name: newName.trim(),
      username: newUsername.trim(),
      mobile: newMobile.trim() || '9842001122',
      email: newEmail.trim() || `${newUsername.trim()}@mbtworkersunion.in`,
      roleLabel: newRoleLabel,
      roleType: 'sub_admin',
      status: 'Active',
      lastLogin: 'Just created',
      permissions: buildDefaultPermissions(false),
    };
    created.permissions.dashboard.view = true;
    created.permissions.memberList.view = true;
    created.permissions.paymentCollection.view = true;
    created.permissions.paymentCollection.add = true;
    onCreateSubAdmin(created);
    setSelectedAdminId(created.id);
    setCreateOpen(false);
    setNewName('');
    setNewUsername('');
    setNewMobile('');
    setNewEmail('');
  };

  return (
    <div className="space-y-6">
      {/* Header & Demo Role Switcher */}
      <div className="flex flex-col justify-between gap-4 rounded-xl border border-[#E2E8F0] bg-white p-5 lg:flex-row lg:items-center">
        <div>
          <h2 className="text-xl font-extrabold text-[#07377F]">{t.admin.title}</h2>
          <p className="mt-0.5 text-xs text-[#64748B] sm:text-sm">{t.admin.subtitle}</p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <div className="flex items-center gap-1 rounded-lg border border-[#E2E8F0] bg-[#F4F7FB] p-1">
            <span className="px-2 text-[11px] font-bold text-[#64748B]">
              {t.admin.activeSessionRole}:
            </span>
            <button
              type="button"
              onClick={() => onSwitchRole('super_admin')}
              className={`inline-flex items-center gap-1 rounded-md px-3 py-1.5 text-xs font-bold ${
                roleType === 'super_admin'
                  ? 'bg-[#07377F] text-white'
                  : 'text-[#64748B] hover:text-[#172554]'
              }`}
            >
              <ShieldCheck className="h-3.5 w-3.5" />
              <span>{t.common.superAdmin}</span>
            </button>
            <button
              type="button"
              onClick={() => onSwitchRole('sub_admin')}
              className={`inline-flex items-center gap-1 rounded-md px-3 py-1.5 text-xs font-bold ${
                roleType === 'sub_admin'
                  ? 'bg-[#0870E8] text-white'
                  : 'text-[#64748B] hover:text-[#172554]'
              }`}
            >
              <UserCheck className="h-3.5 w-3.5" />
              <span>{t.common.subAdmin}</span>
            </button>
          </div>

          <button
            type="button"
            onClick={() => setCreateOpen(true)}
            className="inline-flex items-center gap-1.5 rounded-lg bg-[#0870E8] px-4 py-2 text-xs font-bold text-white hover:bg-[#065cc2]"
          >
            <UserPlus className="h-4 w-4" />
            <span>{t.admin.createSubAdmin}</span>
          </button>
        </div>
      </div>

      {/* Sub Admin Directory Table */}
      <div className="overflow-hidden rounded-xl border border-[#E2E8F0] bg-white">
        <div className="border-b border-[#E2E8F0] px-5 py-3.5">
          <h3 className="text-sm font-bold text-[#07377F]">{t.admin.subAdminList}</h3>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-[#F4F7FB] text-[#64748B]">
              <tr>
                <th className="px-4 py-3 font-semibold">{t.admin.adminName}</th>
                <th className="px-4 py-3 font-semibold">{t.admin.username}</th>
                <th className="px-4 py-3 font-semibold">{t.members.mobile}</th>
                <th className="px-4 py-3 font-semibold">{t.admin.assignedRole}</th>
                <th className="px-4 py-3 font-semibold">{t.common.status}</th>
                <th className="px-4 py-3 text-right font-semibold">{t.common.actions}</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E2E8F0]">
              {subAdmins.map((adm) => (
                <tr
                  key={adm.id}
                  onClick={() => setSelectedAdminId(adm.id)}
                  className={`cursor-pointer ${
                    selectedAdmin?.id === adm.id ? 'bg-[#EFF6FF]/65' : 'hover:bg-[#F4F7FB]'
                  }`}
                >
                  <td className="px-4 py-3">
                    <p className="font-bold text-[#172554]">{adm.name}</p>
                    <p className="text-[11px] text-[#64748B]">{adm.email}</p>
                  </td>
                  <td className="px-4 py-3 font-mono font-semibold text-[#0870E8]">
                    {adm.username}
                  </td>
                  <td className="px-4 py-3 font-mono">{adm.mobile}</td>
                  <td className="px-4 py-3">{adm.roleLabel}</td>
                  <td className="px-4 py-3">
                    <StatusBadge status={adm.status} lang={lang} />
                  </td>
                  <td className="px-4 py-3 text-right">
                    <div
                      className="inline-flex items-center gap-1.5"
                      onClick={(e) => e.stopPropagation()}
                    >
                      <button
                        type="button"
                        onClick={() => setSelectedAdminId(adm.id)}
                        className="rounded-md bg-[#EFF6FF] px-2.5 py-1 font-bold text-[#0870E8]"
                      >
                        Permissions
                      </button>
                      {adm.roleType === 'sub_admin' && (
                        <>
                          <button
                            type="button"
                            onClick={() =>
                              onUpdateSubAdmin({
                                ...adm,
                                status: adm.status === 'Active' ? 'Inactive' : 'Active',
                              })
                            }
                            className="rounded-md border border-[#E2E8F0] px-2.5 py-1 font-semibold text-[#172554]"
                          >
                            {adm.status === 'Active'
                              ? t.admin.deactivate
                              : t.admin.activate}
                          </button>
                          <button
                            type="button"
                            onClick={() =>
                              onNotifyToast(
                                `Password reset link sent for ${adm.username}`
                              )
                            }
                            title={t.admin.resetPassword}
                            aria-label={`${t.admin.resetPassword} ${adm.username}`}
                            className="rounded-md border border-[#E2E8F0] p-1.5 text-[#64748B]"
                          >
                            <KeyRound className="h-3.5 w-3.5" />
                          </button>
                        </>
                      )}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Role & Module Permission Matrix */}
      {selectedAdmin && (
        <div className="overflow-hidden rounded-xl border border-[#E2E8F0] bg-white">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#E2E8F0] px-5 py-3.5">
            <div>
              <h3 className="text-sm font-bold text-[#07377F]">
                {t.admin.permissionMatrix} — {selectedAdmin.name} ({selectedAdmin.roleLabel})
              </h3>
              <p className="text-xs text-[#64748B]">
                {lang === 'ta'
                  ? 'கீழே உள்ள தேர்வுப் பெட்டிகளைக் கொண்டு அணுகல் அனுமதிகளை மாற்றவும் (துணை நிர்வாகி பக்கப்பட்டி உடனே மாறும்).'
                  : 'Toggle checkboxes below to customize module permissions (live preview updates Sub Admin sidebar).'}
              </p>
            </div>
            <span className="rounded bg-[#EFF6FF] px-2.5 py-1 font-mono text-xs font-bold text-[#0870E8]">
              {selectedAdmin.username}
            </span>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-[#F4F7FB] text-[#64748B]">
                <tr>
                  <th className="px-4 py-2.5 font-semibold">{t.admin.moduleName}</th>
                  {ACTIONS.map((a) => (
                    <th key={a} className="px-3 py-2.5 text-center font-semibold capitalize">
                      {a}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E2E8F0]">
                {MODULE_LABELS.map((mod) => (
                  <tr key={mod.key} className="hover:bg-[#F4F7FB]">
                    <td className="px-4 py-2.5 font-semibold text-[#172554]">
                      {lang === 'ta' ? mod.ta : mod.en}
                    </td>
                    {ACTIONS.map((act) => {
                      const checked = selectedAdmin.permissions[mod.key]?.[act] ?? false;
                      return (
                        <td key={act} className="px-3 py-2.5 text-center">
                          <input
                            type="checkbox"
                            aria-label={`${mod.en} ${act}`}
                            checked={checked}
                            disabled={selectedAdmin.roleType === 'super_admin'}
                            onChange={() => handleTogglePermission(mod.key, act)}
                            className="h-4 w-4 rounded accent-[#0870E8]"
                          />
                        </td>
                      );
                    })}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Administrative Activity Monitor */}
      <div className="rounded-xl border border-[#E2E8F0] bg-white p-5">
        <h3 className="mb-3 flex items-center gap-2 text-sm font-bold text-[#07377F]">
          <Activity className="h-4 w-4 text-[#0870E8]" />
          <span>{t.admin.activityMonitor}</span>
        </h3>
        <div className="divide-y divide-[#E2E8F0] text-xs">
          {activityLogs.map((log) => (
            <div key={log.id} className="flex flex-col justify-between gap-1 py-2.5 sm:flex-row">
              <div>
                <p className="font-semibold text-[#172554]">
                  {lang === 'ta' ? log.actionTa : log.actionEn}
                </p>
                <p className="text-[11px] text-[#64748B]">
                  {log.actor} · {valueLabel(log.actorRole, lang)} · {valueLabel(log.module, lang)}
                </p>
              </div>
              <span className="font-mono text-[#64748B]">{log.timestamp}</span>
            </div>
          ))}
        </div>
      </div>

      {/* Create Sub Admin Modal */}
      {createOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#07377F]/45 p-4">
          <div className="w-full max-w-md rounded-xl border border-[#E2E8F0] bg-white p-6 shadow-2xl">
            <div className="flex items-center justify-between border-b border-[#E2E8F0] pb-3">
              <h3 className="text-sm font-bold text-[#07377F]">{t.admin.createSubAdmin}</h3>
              <button
                type="button"
                onClick={() => setCreateOpen(false)}
                className="rounded p-1 text-slate-400"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <form onSubmit={handleCreateSubmit} className="mt-4 space-y-3 text-xs">
              <div>
                <label className="mb-1 block font-bold">{t.admin.adminName} *</label>
                <input
                  type="text"
                  required
                  value={newName}
                  onChange={(e) => setNewName(e.target.value)}
                  className="w-full rounded-lg border border-[#E2E8F0] px-3 py-2"
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="mb-1 block font-bold">{t.admin.username} *</label>
                  <input
                    type="text"
                    required
                    value={newUsername}
                    onChange={(e) => setNewUsername(e.target.value)}
                    className="w-full rounded-lg border border-[#E2E8F0] px-3 py-2 font-mono"
                  />
                </div>
                <div>
                  <label className="mb-1 block font-bold">{t.members.mobile}</label>
                  <input
                    type="tel"
                    value={newMobile}
                    onChange={(e) => setNewMobile(e.target.value)}
                    className="w-full rounded-lg border border-[#E2E8F0] px-3 py-2 font-mono"
                  />
                </div>
              </div>
              <div>
                <label className="mb-1 block font-bold">{t.admin.email}</label>
                <input
                  type="email"
                  value={newEmail}
                  onChange={(e) => setNewEmail(e.target.value)}
                  className="w-full rounded-lg border border-[#E2E8F0] px-3 py-2"
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="mb-1 block font-bold">{t.admin.password}</label>
                  <input
                    type="password"
                    value={newPassword}
                    onChange={(e) => setNewPassword(e.target.value)}
                    className="w-full rounded-lg border border-[#E2E8F0] px-3 py-2"
                  />
                </div>
                <div>
                  <label className="mb-1 block font-bold">{t.admin.assignedRole}</label>
                  <input
                    type="text"
                    value={newRoleLabel}
                    onChange={(e) => setNewRoleLabel(e.target.value)}
                    className="w-full rounded-lg border border-[#E2E8F0] px-3 py-2"
                  />
                </div>
              </div>
              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setCreateOpen(false)}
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
    </div>
  );
};
