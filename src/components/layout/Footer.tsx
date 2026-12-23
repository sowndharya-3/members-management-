import React from 'react';
import { Globe, Mail, MapPin, Phone } from 'lucide-react';
import { Language, UnionSettings } from '../../types/union';

interface FooterProps {
  settings: UnionSettings;
  lang: Language;
}

export const Footer: React.FC<FooterProps> = ({ settings, lang }) => {
  return (
    <footer className="no-print bg-[#06255B] px-4 py-3 text-xs text-blue-100">
      <div className="mx-auto flex max-w-[1600px] flex-wrap items-center justify-between gap-3">
        <span className="inline-flex items-center gap-1.5 font-mono">
          <Phone className="h-3.5 w-3.5 text-[#FDE047]" aria-hidden="true" />
          <span>{settings.phoneNumbers}</span>
        </span>
        <span className="inline-flex items-center gap-1.5">
          <Mail className="h-3.5 w-3.5 text-[#FDE047]" aria-hidden="true" />
          <span>{settings.email}</span>
        </span>
        <span className="inline-flex items-center gap-1.5">
          <MapPin className="h-3.5 w-3.5 shrink-0 text-[#FDE047]" aria-hidden="true" />
          <span>{lang === 'ta' ? settings.addressTa : settings.addressEn}</span>
        </span>
        <span className="inline-flex items-center gap-1.5 font-mono">
          <Globe className="h-3.5 w-3.5 text-[#FDE047]" aria-hidden="true" />
          <span>{settings.website}</span>
        </span>
      </div>
    </footer>
  );
};
