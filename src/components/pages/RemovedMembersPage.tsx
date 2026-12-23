import React, { useMemo, useState } from 'react';
import { History, RotateCcw, UserMinus } from 'lucide-react';
import {
  Language,
  Member,
  PermissionMatrix,
  RoleType,
} from '../../types/union';
import { getT, valueLabel } from '../../i18n/translations';
import { formatDisplayDate, hasPermission } from '../../utils/calculations';
import { ConfirmModal } from '../common/ConfirmModal';
import { StatusBadge } from '../common/StatusBadge';

interface RemovedMembersPageProps {
  lang: Language;
  members: Member[];
  roleType: RoleType;
  permissions: PermissionMatrix;
  activeAdminName: string;
  onRemoveMember: (memberId: string, reason: string, date: string, remarks: string) => void;
  onRestoreMember: (memberId: string, note: string) => void;
}

export const RemovedMembersPage: React.FC<RemovedMembersPageProps> = ({
  lang,
  members,
  roleType,
  permissions,
  activeAdminName,
  onRemoveMember,
  onRestoreMember,
}) => {
  const t = getT(lang);
  const canRemove = hasPermission(roleType, permissions, 'memberRemoval', 'edit');
  const canRestore = hasPermission(roleType, permissions, 'memberRestoration', 'manage');

  const activePool = useMemo(
    () => members.filter((m) => m.status !== 'Removed'),
    [members]
  );
  const removedList = useMemo(
    () => members.filter((m) => m.status === 'Removed'),
    [members]
  );
  const restorationHistory = useMemo(
    () =>
      members.flatMap((m) =>
        (m.restorationHistory || []).map((h) => ({
          memberId: m.id,
          memberName: lang === 'ta' ? m.fullNameTa : m.fullName,
          ...h,
        }))
      ),
    [members, lang]
  );

  const [selectedId, setSelectedId] = useState(activePool[0]?.id || '');
  const [reason, setReason] = useState('Long-term non-renewal');
  const [removalDate, setRemovalDate] = useState('2026-12-16');
  const [remarks, setRemarks] = useState('');

  const [confirmRemoveOpen, setConfirmRemoveOpen] = useState(false);
  const [restoreTarget, setRestoreTarget] = useState<Member | null>(null);

  return (
    <div className="space-y-6">
      <div className="rounded-xl border border-[#E2E8F0] bg-white p-5">
        <h2 className="text-xl font-extrabold text-[#07377F]">{t.removed.title}</h2>
        <p className="mt-0.5 text-xs text-[#64748B] sm:text-sm">{t.removed.subtitle}</p>
      </div>

      <div className="grid grid-cols-1 gap-6 xl:grid-cols-12">
        {/* Removal Form */}
        <div className="rounded-xl border border-[#E2E8F0] bg-white p-5 xl:col-span-4">
          <h3 className="mb-4 flex items-center gap-2 border-b border-[#E2E8F0] pb-2.5 text-sm font-bold text-[#E32636]">
            <UserMinus className="h-4 w-4" />
            <span>{t.removed.removeMemberTitle}</span>
          </h3>

          <div className="space-y-3 text-xs">
            <div>
              <label className="mb-1 block font-bold text-[#172554]">
                {t.removed.selectMember}
              </label>
              <select
                value={selectedId}
                onChange={(e) => setSelectedId(e.target.value)}
                className="w-full rounded-lg border border-[#E2E8F0] bg-white px-3 py-2 text-xs font-semibold"
              >
                {activePool.map((m) => (
                  <option key={m.id} value={m.id}>
                    {m.id} — {lang === 'ta' ? m.fullNameTa : m.fullName}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="mb-1 block font-bold text-[#172554]">
                {t.removed.removalReason}
              </label>
              <select
                value={reason}
                onChange={(e) => setReason(e.target.value)}
                className="w-full rounded-lg border border-[#E2E8F0] bg-white px-3 py-2 text-xs"
              >
                {['Long-term non-renewal', 'Relocated to another district', 'Retirement / Voluntary Exit', 'Disciplinary action'].map((r) => (
                  <option key={r} value={r}>
                    {valueLabel(r, lang)}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="mb-1 block font-bold text-[#172554]">
                {t.removed.removalDate}
              </label>
              <input
                type="date"
                value={removalDate}
                onChange={(e) => setRemovalDate(e.target.value)}
                className="w-full rounded-lg border border-[#E2E8F0] px-3 py-2 font-mono text-xs"
              />
            </div>

            <div>
              <label className="mb-1 block font-bold text-[#172554]">
                {t.removed.removedBy}
              </label>
              <input
                type="text"
                readOnly
                value={activeAdminName}
                className="w-full rounded-lg border border-[#E2E8F0] bg-[#F4F7FB] px-3 py-2 text-xs text-[#64748B]"
              />
            </div>

            <div>
              <label className="mb-1 block font-bold text-[#172554]">
                {t.common.remarks}
              </label>
              <textarea
                rows={2}
                value={remarks}
                onChange={(e) => setRemarks(e.target.value)}
                className="w-full rounded-lg border border-[#E2E8F0] px-3 py-2 text-xs"
              />
            </div>

            <button
              type="button"
              disabled={!selectedId || !canRemove}
              onClick={() => setConfirmRemoveOpen(true)}
              className="w-full rounded-lg bg-[#E32636] px-4 py-2.5 text-xs font-bold text-white hover:bg-[#c51d2b] disabled:cursor-not-allowed disabled:opacity-50"
            >
              {t.removed.removeAction}
            </button>
          </div>
        </div>

        {/* Removed Members List & Restoration History */}
        <div className="space-y-6 xl:col-span-8">
          <div className="overflow-hidden rounded-xl border border-[#E2E8F0] bg-white">
            <div className="border-b border-[#E2E8F0] px-5 py-3.5">
              <h3 className="text-sm font-bold text-[#07377F]">
                {t.removed.removedListTitle} ({removedList.length})
              </h3>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="bg-[#F4F7FB] text-[#64748B]">
                  <tr>
                    <th className="px-4 py-3 font-semibold">{t.members.memberId}</th>
                    <th className="px-4 py-3 font-semibold">{t.members.memberName}</th>
                    <th className="px-4 py-3 font-semibold">{t.members.occupation}</th>
                    <th className="px-4 py-3 font-semibold">{t.removed.removalDate}</th>
                    <th className="px-4 py-3 font-semibold">{t.removed.removalReason}</th>
                    <th className="px-4 py-3 font-semibold">{t.common.status}</th>
                    <th className="px-4 py-3 text-right font-semibold">{t.common.actions}</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#E2E8F0]">
                  {removedList.length === 0 ? (
                    <tr>
                      <td colSpan={7} className="px-4 py-8 text-center text-[#64748B]">
                        {t.common.noRecords}
                      </td>
                    </tr>
                  ) : (
                    removedList.map((m) => (
                      <tr key={m.id} className="hover:bg-[#FEF2F2]/30">
                        <td className="px-4 py-3 font-mono font-bold text-[#E32636]">{m.id}</td>
                        <td className="px-4 py-3 font-bold text-[#172554]">
                          {lang === 'ta' ? m.fullNameTa : m.fullName}
                        </td>
                        <td className="px-4 py-3">
                          {lang === 'ta' ? m.occupationTa : m.occupation}
                        </td>
                        <td className="px-4 py-3 font-mono">
                          {formatDisplayDate(m.removedDate || '')}
                        </td>
                        <td className="px-4 py-3 text-[#64748B]">
                          <p>{valueLabel(m.removalReason || '', lang)}</p>
                          <p className="text-[10px]">{m.removedBy}</p>
                        </td>
                        <td className="px-4 py-3">
                          <StatusBadge status="Removed" lang={lang} />
                        </td>
                        <td className="px-4 py-3 text-right">
                          <button
                            type="button"
                            disabled={!canRestore}
                            onClick={() => setRestoreTarget(m)}
                            className="inline-flex items-center gap-1 rounded-lg bg-[#078D51] px-3 py-1.5 text-xs font-bold text-white hover:bg-[#067242] disabled:cursor-not-allowed disabled:opacity-50"
                          >
                            <RotateCcw className="h-3.5 w-3.5" />
                            <span>{t.removed.restoreMember}</span>
                          </button>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>

          <div className="rounded-xl border border-[#E2E8F0] bg-white p-5">
            <h3 className="mb-3 flex items-center gap-2 text-sm font-bold text-[#07377F]">
              <History className="h-4 w-4 text-[#0870E8]" />
              <span>{t.removed.restorationHistory}</span>
            </h3>
            {restorationHistory.length === 0 ? (
              <p className="text-xs text-[#64748B]">{t.common.noRecords}</p>
            ) : (
              <div className="divide-y divide-[#E2E8F0] text-xs">
                {restorationHistory.map((h, i) => (
                  <div key={i} className="flex items-center justify-between py-2">
                    <div>
                      <span className="font-mono font-bold text-[#0870E8]">{h.memberId}</span> ·{' '}
                      <span className="font-bold text-[#172554]">{h.memberName}</span>
                      <p className="text-[#64748B]">{h.note}</p>
                    </div>
                    <span className="font-mono text-[#64748B]">
                      {formatDisplayDate(h.restoredDate)} ({h.restoredBy})
                    </span>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>

      <ConfirmModal
        open={confirmRemoveOpen}
        title={t.removed.removeAction}
        message={`${t.removed.confirmRemove} (${selectedId})`}
        variant="danger"
        lang={lang}
        onConfirm={() => {
          onRemoveMember(selectedId, reason, removalDate, remarks);
          setConfirmRemoveOpen(false);
          setRemarks('');
        }}
        onCancel={() => setConfirmRemoveOpen(false)}
      />

      <ConfirmModal
        open={Boolean(restoreTarget)}
        title={t.removed.restoreMember}
        message={`${t.removed.confirmRestore} (${restoreTarget?.id} - ${restoreTarget?.fullName})`}
        variant="success"
        lang={lang}
        onConfirm={() => {
          if (restoreTarget) {
            onRestoreMember(restoreTarget.id, 'Restored upon member request');
          }
          setRestoreTarget(null);
        }}
        onCancel={() => setRestoreTarget(null)}
      />
    </div>
  );
};
