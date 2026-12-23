import React from 'react';
import {
  AlertCircle,
  CheckCircle2,
  Clock,
  MinusCircle,
  XCircle,
} from 'lucide-react';
import { Language } from '../../types/union';
import { getT } from '../../i18n/translations';

interface StatusBadgeProps {
  status: 'Active' | 'Inactive' | 'Removed' | 'Paid' | 'Pending' | 'Expired' | 'Upcoming';
  lang: Language;
}

export const StatusBadge: React.FC<StatusBadgeProps> = ({ status, lang }) => {
  const t = getT(lang);

  const config: Record<
    StatusBadgeProps['status'],
    { label: string; bg: string; text: string; border: string; Icon: React.ElementType }
  > = {
    Active: {
      label: t.common.active,
      bg: 'bg-[#ECFDF5]',
      text: 'text-[#078D51]',
      border: 'border-[#A7F3D0]',
      Icon: CheckCircle2,
    },
    Inactive: {
      label: t.common.inactive,
      bg: 'bg-slate-100',
      text: 'text-slate-600',
      border: 'border-slate-200',
      Icon: MinusCircle,
    },
    Removed: {
      label: t.common.removed,
      bg: 'bg-[#FEF2F2]',
      text: 'text-[#E32636]',
      border: 'border-[#FECACA]',
      Icon: XCircle,
    },
    Paid: {
      label: t.common.paid,
      bg: 'bg-[#ECFDF5]',
      text: 'text-[#078D51]',
      border: 'border-[#A7F3D0]',
      Icon: CheckCircle2,
    },
    Pending: {
      label: t.common.pending,
      bg: 'bg-[#FFF7ED]',
      text: 'text-[#C2410C]',
      border: 'border-[#FED7AA]',
      Icon: AlertCircle,
    },
    Expired: {
      label: t.common.expired,
      bg: 'bg-[#FEF2F2]',
      text: 'text-[#E32636]',
      border: 'border-[#FECACA]',
      Icon: XCircle,
    },
    Upcoming: {
      label: t.common.upcoming,
      bg: 'bg-[#EFF6FF]',
      text: 'text-[#0870E8]',
      border: 'border-[#BFDBFE]',
      Icon: Clock,
    },
  };

  const c = config[status];
  const Icon = c.Icon;

  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-md border px-2 py-0.5 text-xs font-semibold whitespace-nowrap ${c.bg} ${c.text} ${c.border}`}
    >
      <Icon className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
      <span>{c.label}</span>
    </span>
  );
};
