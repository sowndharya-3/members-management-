import React from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { Language } from '../../types/union';
import { getT } from '../../i18n/translations';

interface PaginationProps {
  currentPage: number;
  totalPages: number;
  totalRecords: number;
  pageSize: number;
  lang: Language;
  onPageChange: (page: number) => void;
}

export const Pagination: React.FC<PaginationProps> = ({
  currentPage,
  totalPages,
  totalRecords,
  pageSize,
  lang,
  onPageChange,
}) => {
  const t = getT(lang);
  const start = totalRecords === 0 ? 0 : (currentPage - 1) * pageSize + 1;
  const end = Math.min(currentPage * pageSize, totalRecords);

  return (
    <div className="flex flex-col gap-3 border-t border-[#E2E8F0] px-4 py-3 sm:flex-row sm:items-center sm:justify-between">
      <p className="text-xs text-[#64748B] tabular-nums">
        {t.common.showing} <span className="font-semibold text-[#172554]">{start}</span>–
        <span className="font-semibold text-[#172554]">{end}</span> {t.common.of}{' '}
        <span className="font-semibold text-[#172554]">{totalRecords}</span> {t.common.records}
      </p>

      <div className="flex items-center gap-1.5">
        <button
          type="button"
          onClick={() => onPageChange(currentPage - 1)}
          disabled={currentPage <= 1}
          className="inline-flex items-center gap-1 rounded-lg border border-[#E2E8F0] bg-white px-2.5 py-1.5 text-xs font-medium text-[#172554] hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-45"
        >
          <ChevronLeft className="h-3.5 w-3.5" />
          <span>{t.common.previous}</span>
        </button>

        {Array.from({ length: totalPages }, (_, idx) => idx + 1).map((p) => (
          <button
            key={p}
            type="button"
            onClick={() => onPageChange(p)}
            className={`min-w-[30px] rounded-lg px-2.5 py-1.5 text-xs font-semibold tabular-nums transition-colors ${
              p === currentPage
                ? 'bg-[#0870E8] text-white'
                : 'border border-[#E2E8F0] bg-white text-[#172554] hover:bg-slate-50'
            }`}
          >
            {p}
          </button>
        ))}

        <button
          type="button"
          onClick={() => onPageChange(currentPage + 1)}
          disabled={currentPage >= totalPages}
          className="inline-flex items-center gap-1 rounded-lg border border-[#E2E8F0] bg-white px-2.5 py-1.5 text-xs font-medium text-[#172554] hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-45"
        >
          <span>{t.common.next}</span>
          <ChevronRight className="h-3.5 w-3.5" />
        </button>
      </div>
    </div>
  );
};
