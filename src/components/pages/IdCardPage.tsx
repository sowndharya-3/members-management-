import React, { useState } from 'react';
import { Download, Printer, QrCode, RefreshCw, ShieldCheck, X } from 'lucide-react';
import { Language, Member, UnionSettings } from '../../types/union';
import { getT } from '../../i18n/translations';
import { formatDisplayDate } from '../../utils/calculations';
import { QrCodeSvg } from '../common/QrCodeSvg';
import { StatusBadge } from '../common/StatusBadge';

interface IdCardPageProps {
  lang: Language;
  members: Member[];
  selectedMemberId: string;
  onSelectMember: (id: string) => void;
  settings: UnionSettings;
  onNotifyToast: (msg: string) => void;
}

export const IdCardPage: React.FC<IdCardPageProps> = ({
  lang,
  members,
  selectedMemberId,
  onSelectMember,
  settings,
  onNotifyToast,
}) => {
  const t = getT(lang);
  const activeMembers = members.filter((m) => m.status !== 'Removed');
  const member =
    activeMembers.find((m) => m.id === selectedMemberId) || activeMembers[0];
  const [qrPreviewOpen, setQrPreviewOpen] = useState(false);
  const [cardSerial, setCardSerial] = useState(1);

  if (!member) {
    return (
      <div className="rounded-xl border border-[#E2E8F0] bg-white p-10 text-center text-sm text-[#64748B]">
        {t.common.noRecords}
      </div>
    );
  }

  // Strictly non-sensitive QR payload
  const qrPayload = `MPLU-VERIFY|${member.id}|${member.status}|${member.validityEndDate}|v${cardSerial}`;

  return (
    <div className="space-y-6">
      {/* Header & Controls */}
      <div className="no-print flex flex-col justify-between gap-4 rounded-xl border border-[#E2E8F0] bg-white p-5 lg:flex-row lg:items-center">
        <div>
          <h2 className="text-xl font-extrabold text-[#07377F]">{t.idCard.title}</h2>
          <p className="mt-0.5 text-xs text-[#64748B] sm:text-sm">{t.idCard.subtitle}</p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <select
            aria-label={t.idCard.selectMember}
            value={member.id}
            onChange={(e) => onSelectMember(e.target.value)}
            className="rounded-lg border border-[#E2E8F0] bg-[#F4F7FB] px-3 py-2 text-xs font-bold text-[#172554]"
          >
            {activeMembers.map((m) => (
              <option key={m.id} value={m.id}>
                {m.id} — {lang === 'ta' ? m.fullNameTa : m.fullName}
              </option>
            ))}
          </select>

          <button
            type="button"
            onClick={() => setQrPreviewOpen(true)}
            className="inline-flex items-center gap-1.5 rounded-lg border border-[#0870E8] bg-[#EFF6FF] px-3 py-2 text-xs font-bold text-[#0870E8] hover:bg-[#0870E8] hover:text-white"
          >
            <QrCode className="h-3.5 w-3.5" />
            <span>{t.idCard.qrVerification}</span>
          </button>

          <button
            type="button"
            onClick={() => {
              setCardSerial((s) => s + 1);
              onNotifyToast(
                lang === 'ta'
                  ? `${member.id} அடையாள அட்டை புதுப்பிக்கப்பட்டது`
                  : `Regenerated ID Card for ${member.id}`
              );
            }}
            className="inline-flex items-center gap-1.5 rounded-lg border border-[#E2E8F0] bg-white px-3 py-2 text-xs font-bold text-[#172554] hover:bg-slate-50"
          >
            <RefreshCw className="h-3.5 w-3.5" />
            <span>{t.idCard.regenerateCard}</span>
          </button>

          <button
            type="button"
            onClick={() =>
              onNotifyToast(
                lang === 'ta'
                  ? `${member.id}_IDCard.pdf பதிவிறக்கம் செய்யப்பட்டது`
                  : `Downloaded ${member.id}_IDCard.pdf`
              )
            }
            className="inline-flex items-center gap-1.5 rounded-lg bg-[#E32636] px-3 py-2 text-xs font-bold text-white hover:bg-[#c51d2b]"
          >
            <Download className="h-3.5 w-3.5" />
            <span>{t.common.downloadPdf}</span>
          </button>

          <button
            type="button"
            onClick={() => window.print()}
            className="inline-flex items-center gap-1.5 rounded-lg bg-[#0870E8] px-3 py-2 text-xs font-bold text-white hover:bg-[#065cc2]"
          >
            <Printer className="h-3.5 w-3.5" />
            <span>{t.idCard.printCard}</span>
          </button>
        </div>
      </div>

      {/* Printable Front & Back ID Cards */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        {/* Front Side */}
        <div className="rounded-xl border border-[#E2E8F0] bg-white p-5">
          <h3 className="no-print mb-4 text-xs font-bold uppercase tracking-wider text-[#64748B]">
            {t.idCard.frontSide}
          </h3>

          <div className="id-card-face mx-auto flex aspect-[85.6/54] w-full max-w-[430px] flex-col overflow-hidden rounded-2xl border-2 border-[#07377F] bg-white shadow-lg">
            {/* Card Header */}
            <div
              className="flex items-center gap-3 px-4 py-3 text-white"
              style={{
                background: 'linear-gradient(90deg, #06255B 0%, #07377F 75%, #0870E8 100%)',
              }}
            >
              <img
                src={settings.logoUrl}
                alt="Union Logo"
                referrerPolicy="no-referrer"
                className="h-12 w-12 shrink-0 rounded-full border border-[#FDE047] bg-white object-contain"
              />
              <div className="min-w-0">
                <p className="truncate text-xs font-extrabold text-[#FDE047]">
                  {settings.unionNameTa}
                </p>
                <p className="truncate text-[10px] font-semibold text-white">
                  {settings.unionNameEn}
                </p>
                <p className="mt-0.5 inline-block rounded bg-[#E32636] px-1.5 py-0.5 font-mono text-[10px] font-bold text-white">
                  REG. NO: {settings.regNumber}
                </p>
              </div>
            </div>

            {/* Card Body */}
            <div className="flex flex-1 items-start gap-4 p-4">
              <div className="shrink-0 text-center">
                <img
                  src={member.photoUrl}
                  alt={member.fullName}
                  className="h-24 w-20 rounded-lg border-2 border-[#07377F]/25 object-cover"
                />
                <span className="mt-1.5 inline-block rounded bg-[#EFF6FF] px-2 py-0.5 font-mono text-[11px] font-extrabold text-[#07377F]">
                  {member.id}
                </span>
              </div>

              <div className="min-w-0 flex-1 space-y-1.5 text-xs">
                <div>
                  <p className="text-[10px] font-semibold text-[#64748B]">
                    {t.members.memberName}
                  </p>
                  <p className="truncate text-sm font-extrabold text-[#172554]">
                    {lang === 'ta' ? member.fullNameTa : member.fullName}
                  </p>
                </div>
                <div>
                  <p className="text-[10px] font-semibold text-[#64748B]">
                    {t.members.occupation}
                  </p>
                  <p className="font-bold text-[#0870E8]">
                    {lang === 'ta' ? member.occupationTa : member.occupation}
                  </p>
                </div>
                <div className="grid grid-cols-2 gap-2 pt-1">
                  <div>
                    <p className="text-[10px] text-[#64748B]">{t.members.joiningDate}</p>
                    <p className="font-mono text-[11px] font-bold text-[#172554]">
                      {formatDisplayDate(member.joiningDate)}
                    </p>
                  </div>
                  <div>
                    <p className="text-[10px] text-[#64748B]">{t.idCard.validity}</p>
                    <p className="font-mono text-[11px] font-bold text-[#078D51]">
                      {formatDisplayDate(member.validityEndDate)}
                    </p>
                  </div>
                </div>
              </div>
            </div>

            {/* Card Footer Strip */}
            <div className="flex items-center justify-between border-t border-[#E2E8F0] bg-[#F4F7FB] px-4 py-2 text-[10px]">
              <span className="font-semibold text-[#07377F]">{member.district} Unit</span>
              <div className="text-right">
                <span className="font-serif italic text-[#07377F]">
                  {settings.authorizedSignatoryName}
                </span>
                <span className="ml-2 text-[#64748B]">({t.idCard.authorizedSig})</span>
              </div>
            </div>
          </div>
        </div>

        {/* Back Side */}
        <div className="rounded-xl border border-[#E2E8F0] bg-white p-5">
          <h3 className="no-print mb-4 text-xs font-bold uppercase tracking-wider text-[#64748B]">
            {t.idCard.backSide}
          </h3>

          <div className="id-card-face mx-auto flex aspect-[85.6/54] w-full max-w-[430px] flex-col overflow-hidden rounded-2xl border-2 border-[#07377F] bg-white shadow-lg">
            <div className="bg-[#07377F] px-4 py-2 text-center text-[11px] font-bold text-[#FDE047]">
              {lang === 'ta' ? settings.sloganTa : settings.sloganEn}
            </div>

            <div className="flex flex-1 items-center justify-between gap-4 p-4 text-xs">
              <div className="space-y-1.5">
                <p className="font-bold text-[#07377F]">{lang === 'ta' ? 'சங்கத் தலைமை அலுவலகம்' : 'Union Head Office'}</p>
                <p className="text-[11px] leading-relaxed text-[#172554]">
                  {lang === 'ta' ? settings.addressTa : settings.addressEn}
                </p>
                <p className="font-mono text-[11px] font-semibold text-[#0870E8]">
                  {lang === 'ta' ? 'உதவி எண்' : 'Helpline'}: {settings.phoneNumbers}
                </p>
                <p className="text-[11px] text-[#64748B]">{settings.email}</p>
              </div>
              <div className="shrink-0 text-center">
                <QrCodeSvg value={qrPayload} size={88} label={`Verify ${member.id}`} />
                <p className="mt-1 font-mono text-[9px] font-bold text-[#64748B]">
                  SCAN TO VERIFY
                </p>
              </div>
            </div>

            <div className="border-t border-[#E2E8F0] bg-[#EFF6FF] px-4 py-2 text-center text-[10px] font-medium text-[#172554]">
              {t.idCard.qrPrivacyNote}
            </div>
          </div>
        </div>
      </div>

      {/* Public QR Verification Preview Modal */}
      {qrPreviewOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#07377F]/50 p-4 backdrop-blur-[2px]"
          role="dialog"
          aria-modal="true"
        >
          <div className="w-full max-w-sm rounded-xl border border-[#E2E8F0] bg-white p-6 shadow-2xl">
            <div className="flex items-center justify-between border-b border-[#E2E8F0] pb-3">
              <div className="flex items-center gap-2">
                <ShieldCheck className="h-5 w-5 text-[#078D51]" />
                <h3 className="text-sm font-bold text-[#07377F]">{t.idCard.qrPreviewTitle}</h3>
              </div>
              <button
                type="button"
                onClick={() => setQrPreviewOpen(false)}
                className="rounded-lg p-1 text-slate-400 hover:bg-slate-100"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="mt-4 flex flex-col items-center text-center">
              <QrCodeSvg value={qrPayload} size={110} />
              <div className="mt-4 w-full space-y-2.5 rounded-xl border border-[#E2E8F0] bg-[#F4F7FB] p-4 text-left text-xs">
                <div className="flex items-center justify-between">
                  <span className="text-[#64748B]">{t.members.memberName}</span>
                  <span className="font-bold text-[#172554]">
                    {lang === 'ta' ? member.fullNameTa : member.fullName}
                  </span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-[#64748B]">{t.members.memberId}</span>
                  <span className="font-mono font-bold text-[#0870E8]">{member.id}</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-[#64748B]">{t.common.status}</span>
                  <StatusBadge status={member.status} lang={lang} />
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-[#64748B]">{t.idCard.validity}</span>
                  <span className="font-mono font-bold text-[#078D51]">
                    {formatDisplayDate(member.validityEndDate)}
                  </span>
                </div>
              </div>
              <p className="mt-3 text-[11px] text-[#64748B]">{t.idCard.qrPrivacyNote}</p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
