import React, { useEffect } from 'react';
import { AlertTriangle, CheckCircle2, X } from 'lucide-react';
import { Language } from '../../types/union';
import { getT } from '../../i18n/translations';

interface ConfirmModalProps {
  open: boolean;
  title: string;
  message: string;
  confirmLabel?: string;
  cancelLabel?: string;
  variant?: 'danger' | 'primary' | 'success';
  lang: Language;
  onConfirm: () => void;
  onCancel: () => void;
}

export const ConfirmModal: React.FC<ConfirmModalProps> = ({
  open,
  title,
  message,
  confirmLabel,
  cancelLabel,
  variant = 'primary',
  lang,
  onConfirm,
  onCancel,
}) => {
  const t = getT(lang);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onCancel();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, onCancel]);

  if (!open) return null;

  const btnStyle =
    variant === 'danger'
      ? 'bg-[#E32636] hover:bg-[#c51d2b] text-white'
      : variant === 'success'
      ? 'bg-[#078D51] hover:bg-[#067242] text-white'
      : 'bg-[#0870E8] hover:bg-[#065cc2] text-white';

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#07377F]/45 p-4 backdrop-blur-[2px]"
      role="dialog"
      aria-modal="true"
      aria-labelledby="confirm-modal-title"
    >
      <div className="w-full max-w-md rounded-xl border border-[#E2E8F0] bg-white p-6 shadow-xl">
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-center gap-3">
            <div
              className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-lg ${
                variant === 'danger'
                  ? 'bg-[#FEF2F2] text-[#E32636]'
                  : variant === 'success'
                  ? 'bg-[#ECFDF5] text-[#078D51]'
                  : 'bg-[#EFF6FF] text-[#0870E8]'
              }`}
            >
              {variant === 'danger' ? (
                <AlertTriangle className="h-5 w-5" />
              ) : (
                <CheckCircle2 className="h-5 w-5" />
              )}
            </div>
            <h3 id="confirm-modal-title" className="text-base font-bold text-[#172554]">
              {title}
            </h3>
          </div>
          <button
            type="button"
            onClick={onCancel}
            aria-label={t.common.close}
            className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-600"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <p className="mt-3 text-sm leading-relaxed text-[#64748B]">{message}</p>

        <div className="mt-6 flex items-center justify-end gap-3">
          <button
            type="button"
            onClick={onCancel}
            className="rounded-lg border border-[#E2E8F0] bg-white px-4 py-2 text-sm font-semibold text-[#172554] hover:bg-slate-50"
          >
            {cancelLabel || t.common.cancel}
          </button>
          <button
            type="button"
            onClick={onConfirm}
            className={`rounded-lg px-4 py-2 text-sm font-semibold transition-colors ${btnStyle}`}
          >
            {confirmLabel || t.common.confirm}
          </button>
        </div>
      </div>
    </div>
  );
};
