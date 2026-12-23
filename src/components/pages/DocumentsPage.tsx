import React, { useState } from 'react';
import { Download, Eye, FileText, Trash2, Upload, X } from 'lucide-react';
import {
  Language,
  Member,
  PermissionMatrix,
  RoleType,
  UnionDocument,
} from '../../types/union';
import { getT, valueLabel } from '../../i18n/translations';
import { formatDisplayDate, hasPermission } from '../../utils/calculations';

interface DocumentsPageProps {
  lang: Language;
  documents: UnionDocument[];
  members: Member[];
  roleType: RoleType;
  permissions: PermissionMatrix;
  activeAdminName: string;
  onAddDocument: (doc: Omit<UnionDocument, 'id'>) => void;
  onDeleteDocument: (id: string) => void;
  onNotifyToast: (msg: string) => void;
}

export const DocumentsPage: React.FC<DocumentsPageProps> = ({
  lang,
  documents,
  members,
  roleType,
  permissions,
  activeAdminName,
  onAddDocument,
  onDeleteDocument,
  onNotifyToast,
}) => {
  const t = getT(lang);
  const canDelete = hasPermission(roleType, permissions, 'documentManagement', 'delete');
  const [scopeTab, setScopeTab] = useState<'union' | 'member'>('union');
  const [docName, setDocName] = useState('');
  const [docCategory, setDocCategory] = useState('Official Notices');
  const [memberId, setMemberId] = useState(members[0]?.id || '');
  const [description, setDescription] = useState('');
  const [fileType, setFileType] = useState<'PDF' | 'JPG' | 'PNG'>('PDF');
  const [previewDoc, setPreviewDoc] = useState<UnionDocument | null>(null);

  const visibleDocs = documents.filter((d) => d.scope === scopeTab);

  const handleUpload = (e: React.FormEvent) => {
    e.preventDefault();
    if (!docName.trim()) return;
    const m = members.find((x) => x.id === memberId);
    onAddDocument({
      scope: scopeTab,
      memberId: scopeTab === 'member' ? memberId : undefined,
      memberName: scopeTab === 'member' ? m?.fullName : undefined,
      name: docName.trim(),
      category: docCategory,
      description: description.trim() || 'Uploaded via Union Portal',
      uploadDate: '2026-12-16',
      uploadedBy: activeAdminName,
      fileType,
      fileSize: '480 KB',
    });
    setDocName('');
    setDescription('');
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-col justify-between gap-4 rounded-xl border border-[#E2E8F0] bg-white p-5 sm:flex-row sm:items-center">
        <div>
          <h2 className="text-xl font-extrabold text-[#07377F]">{t.documents.title}</h2>
          <p className="mt-0.5 text-xs text-[#64748B] sm:text-sm">{t.documents.subtitle}</p>
        </div>

        <div className="flex gap-1.5 rounded-lg bg-[#F4F7FB] p-1">
          <button
            type="button"
            onClick={() => {
              setScopeTab('union');
              setDocCategory('Union Registration Documents');
            }}
            className={`rounded-md px-3.5 py-2 text-xs font-bold ${
              scopeTab === 'union'
                ? 'bg-[#07377F] text-white'
                : 'text-[#64748B] hover:text-[#172554]'
            }`}
          >
            {t.documents.unionDocs}
          </button>
          <button
            type="button"
            onClick={() => {
              setScopeTab('member');
              setDocCategory('Identity & KYC');
            }}
            className={`rounded-md px-3.5 py-2 text-xs font-bold ${
              scopeTab === 'member'
                ? 'bg-[#07377F] text-white'
                : 'text-[#64748B] hover:text-[#172554]'
            }`}
          >
            {t.documents.memberDocs}
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-6 xl:grid-cols-12">
        {/* Upload Form */}
        <form
          onSubmit={handleUpload}
          className="space-y-3.5 rounded-xl border border-[#E2E8F0] bg-white p-5 xl:col-span-4"
        >
          <h3 className="flex items-center gap-2 border-b border-[#E2E8F0] pb-2.5 text-sm font-bold text-[#07377F]">
            <Upload className="h-4 w-4 text-[#0870E8]" />
            <span>{t.documents.uploadDoc}</span>
          </h3>

          {scopeTab === 'member' && (
            <div>
              <label className="mb-1 block text-xs font-bold text-[#172554]">
                {t.payments.selectMember}
              </label>
              <select
                value={memberId}
                onChange={(e) => setMemberId(e.target.value)}
                className="w-full rounded-lg border border-[#E2E8F0] bg-white px-3 py-2 text-xs font-semibold"
              >
                {members
                  .filter((m) => m.status !== 'Removed')
                  .map((m) => (
                    <option key={m.id} value={m.id}>
                      {m.id} — {m.fullName}
                    </option>
                  ))}
              </select>
            </div>
          )}

          <div>
            <label className="mb-1 block text-xs font-bold text-[#172554]">
              {t.documents.docName} <span className="text-[#E32636]">*</span>
            </label>
            <input
              type="text"
              value={docName}
              onChange={(e) => setDocName(e.target.value)}
              placeholder={lang === 'ta' ? 'ஆவணத் தலைப்பு' : 'Document title'}
              className="w-full rounded-lg border border-[#E2E8F0] px-3 py-2 text-xs"
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="mb-1 block text-xs font-bold text-[#172554]">
                {t.documents.docCategory}
              </label>
              <select
                value={docCategory}
                onChange={(e) => setDocCategory(e.target.value)}
                className="w-full rounded-lg border border-[#E2E8F0] bg-white px-2.5 py-2 text-xs"
              >
                {scopeTab === 'union' ? (
                  <>
                    {['Union Registration Documents', 'Official Notices', 'Administrative Documents', 'Membership-Related Documents'].map((c) => (
                      <option key={c} value={c}>
                        {valueLabel(c, lang)}
                      </option>
                    ))}
                  </>
                ) : (
                  <>
                    <option>Identity &amp; KYC</option>
                    <option>Bank Verification</option>
                    <option>Application Form</option>
                    <option>Welfare Claim Proof</option>
                  </>
                )}
              </select>
            </div>
            <div>
              <label className="mb-1 block text-xs font-bold text-[#172554]">
                {t.documents.fileType}
              </label>
              <select
                value={fileType}
                onChange={(e) => setFileType(e.target.value as 'PDF' | 'JPG' | 'PNG')}
                className="w-full rounded-lg border border-[#E2E8F0] bg-white px-2.5 py-2 text-xs font-mono"
              >
                <option value="PDF">PDF</option>
                <option value="JPG">JPG</option>
                <option value="PNG">PNG</option>
              </select>
            </div>
          </div>

          <div>
            <label className="mb-1 block text-xs font-bold text-[#172554]">
              {t.donations.description}
            </label>
            <textarea
              rows={2}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              className="w-full rounded-lg border border-[#E2E8F0] px-3 py-2 text-xs"
            />
          </div>

          <button
            type="submit"
            className="w-full rounded-lg bg-[#0870E8] px-4 py-2.5 text-xs font-bold text-white hover:bg-[#065cc2]"
          >
            {t.documents.uploadDoc}
          </button>
        </form>

        {/* Documents Table */}
        <div className="overflow-hidden rounded-xl border border-[#E2E8F0] bg-white xl:col-span-8">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="border-b border-[#E2E8F0] bg-[#F4F7FB] text-[#64748B]">
                <tr>
                  <th className="px-4 py-3 font-semibold">{t.documents.docName}</th>
                  <th className="px-4 py-3 font-semibold">{t.documents.docCategory}</th>
                  <th className="px-4 py-3 font-semibold">{t.common.date}</th>
                  <th className="px-4 py-3 font-semibold">{t.documents.uploadedBy}</th>
                  <th className="px-4 py-3 font-semibold">{t.documents.fileType}</th>
                  <th className="px-4 py-3 text-right font-semibold">{t.common.actions}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E2E8F0]">
                {visibleDocs.map((doc) => (
                  <tr key={doc.id} className="hover:bg-[#EFF6FF]/40">
                    <td className="px-4 py-3">
                      <p className="font-bold text-[#172554]">{doc.name}</p>
                      <p className="text-[11px] text-[#64748B]">
                        {doc.memberId ? `${doc.memberId} · ${doc.memberName} · ` : ''}
                        {doc.description}
                      </p>
                    </td>
                    <td className="px-4 py-3 text-[#64748B]">{valueLabel(doc.category, lang)}</td>
                    <td className="px-4 py-3 font-mono text-[#64748B]">
                      {formatDisplayDate(doc.uploadDate)}
                    </td>
                    <td className="px-4 py-3">{doc.uploadedBy}</td>
                    <td className="px-4 py-3 font-mono font-bold text-[#0870E8]">
                      {doc.fileType} ({doc.fileSize})
                    </td>
                    <td className="px-4 py-3 text-right">
                      <div className="inline-flex gap-1">
                        <button
                          type="button"
                          onClick={() => setPreviewDoc(doc)}
                          aria-label={`${t.documents.previewDoc} ${doc.name}`}
                          className="rounded border border-[#E2E8F0] p-1.5 text-[#0870E8] hover:bg-[#EFF6FF]"
                        >
                          <Eye className="h-3.5 w-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() =>
                            onNotifyToast(`Downloaded ${doc.name}.${doc.fileType.toLowerCase()}`)
                          }
                          aria-label={`Download ${doc.name}`}
                          className="rounded border border-[#E2E8F0] p-1.5 text-[#078D51] hover:bg-[#ECFDF5]"
                        >
                          <Download className="h-3.5 w-3.5" />
                        </button>
                        {canDelete && (
                          <button
                            type="button"
                            onClick={() => onDeleteDocument(doc.id)}
                            aria-label={`Remove ${doc.name}`}
                            className="rounded border border-[#FECACA] p-1.5 text-[#E32636] hover:bg-[#FEF2F2]"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      {previewDoc && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#07377F]/50 p-4">
          <div className="w-full max-w-lg rounded-xl border border-[#E2E8F0] bg-white p-6 shadow-2xl">
            <div className="flex items-center justify-between border-b border-[#E2E8F0] pb-3">
              <h3 className="text-sm font-bold text-[#07377F]">{previewDoc.name}</h3>
              <button
                type="button"
                onClick={() => setPreviewDoc(null)}
                className="rounded p-1 text-slate-400 hover:bg-slate-100"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <div className="mt-4 rounded-xl border border-dashed border-[#CBD5E1] bg-[#F4F7FB] p-8 text-center">
              <FileText className="mx-auto h-12 w-12 text-[#0870E8]" />
              <p className="mt-3 text-sm font-bold text-[#172554]">{valueLabel(previewDoc.category, lang)}</p>
              <p className="mt-1 text-xs text-[#64748B]">{previewDoc.description}</p>
              <p className="mt-2 font-mono text-xs text-[#0870E8]">
                {previewDoc.fileType} · {previewDoc.fileSize} · {previewDoc.uploadDate}
              </p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
