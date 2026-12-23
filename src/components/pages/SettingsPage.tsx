import React, { useState } from 'react';
import { Building2, CreditCard, IdCard, LogOut, Save, Sliders, UserCog } from 'lucide-react';
import { Language, UnionSettings } from '../../types/union';
import { getT } from '../../i18n/translations';

interface SettingsPageProps {
  lang: Language;
  onToggleLang: (lang: Language) => void;
  settings: UnionSettings;
  onSaveSettings: (updated: UnionSettings) => void;
  onLogout: () => void;
}

export const SettingsPage: React.FC<SettingsPageProps> = ({
  lang,
  onToggleLang,
  settings,
  onSaveSettings,
  onLogout,
}) => {
  const t = getT(lang);
  const [tab, setTab] = useState<'profile' | 'membership' | 'payment' | 'receipt' | 'general'>(
    'profile'
  );
  const [draft, setDraft] = useState<UnionSettings>(settings);
  const [currentPwd, setCurrentPwd] = useState('');
  const [newPwd, setNewPwd] = useState('');
  const [occEn, setOccEn] = useState('');
  const [occTa, setOccTa] = useState('');
  const L = (en: string, ta: string) => (lang === 'ta' ? ta : en);

  const addOccupation = () => {
    const en = occEn.trim();
    if (!en || draft.occupations.some((o) => o.en.toLowerCase() === en.toLowerCase())) return;
    setDraft({ ...draft, occupations: [...draft.occupations, { en, ta: occTa.trim() || en }] });
    setOccEn('');
    setOccTa('');
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    onSaveSettings(draft);
  };

  const tabs = [
    { id: 'profile', label: t.settings.tabProfile, icon: Building2 },
    { id: 'membership', label: t.settings.tabMembership, icon: Sliders },
    { id: 'payment', label: t.settings.tabPayment, icon: CreditCard },
    { id: 'receipt', label: t.settings.tabReceiptId, icon: IdCard },
    { id: 'general', label: t.settings.tabGeneral, icon: UserCog },
  ] as const;

  return (
    <div className="space-y-5">
      <div className="rounded-xl border border-[#E2E8F0] bg-white p-5">
        <h2 className="text-xl font-extrabold text-[#07377F]">{t.settings.title}</h2>
        <p className="mt-0.5 text-xs text-[#64748B] sm:text-sm">{t.settings.subtitle}</p>

        <div className="mt-4 flex flex-wrap gap-1.5 border-t border-[#E2E8F0] pt-4">
          {tabs.map((tb) => {
            const Icon = tb.icon;
            return (
              <button
                key={tb.id}
                type="button"
                onClick={() => setTab(tb.id)}
                className={`inline-flex items-center gap-1.5 rounded-lg px-3.5 py-2 text-xs font-bold ${
                  tab === tb.id
                    ? 'bg-[#07377F] text-white'
                    : 'bg-[#F4F7FB] text-[#64748B] hover:text-[#172554]'
                }`}
              >
                <Icon className="h-3.5 w-3.5" />
                <span>{tb.label}</span>
              </button>
            );
          })}
        </div>
      </div>

      <form
        onSubmit={handleSave}
        className="space-y-5 rounded-xl border border-[#E2E8F0] bg-white p-6"
      >
        {tab === 'profile' && (
          <div className="grid grid-cols-1 gap-4 text-xs sm:grid-cols-2">
            <div>
              <label className="mb-1 block font-bold text-[#172554]">{L('Union Name (Tamil)', 'சங்கப் பெயர் (தமிழ்)')}</label>
              <input
                type="text"
                value={draft.unionNameTa}
                onChange={(e) => setDraft({ ...draft, unionNameTa: e.target.value })}
                className="w-full rounded-lg border border-[#E2E8F0] px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label className="mb-1 block font-bold text-[#172554]">{L('Union Name (English)', 'சங்கப் பெயர் (ஆங்கிலம்)')}</label>
              <input
                type="text"
                value={draft.unionNameEn}
                onChange={(e) => setDraft({ ...draft, unionNameEn: e.target.value })}
                className="w-full rounded-lg border border-[#E2E8F0] px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label className="mb-1 block font-bold text-[#172554]">
                {L('Government Registration No.', 'அரசு பதிவு எண்')}
              </label>
              <input
                type="text"
                value={draft.regNumber}
                onChange={(e) => setDraft({ ...draft, regNumber: e.target.value })}
                className="w-full rounded-lg border border-[#E2E8F0] px-3 py-2 font-mono text-sm"
              />
            </div>
            <div>
              <label className="mb-1 block font-bold text-[#172554]">{L('Contact Phone Numbers', 'தொடர்பு தொலைபேசி எண்கள்')}</label>
              <input
                type="text"
                value={draft.phoneNumbers}
                onChange={(e) => setDraft({ ...draft, phoneNumbers: e.target.value })}
                className="w-full rounded-lg border border-[#E2E8F0] px-3 py-2 font-mono text-sm"
              />
            </div>
            <div>
              <label className="mb-1 block font-bold text-[#172554]">{L('Email Address', 'மின்னஞ்சல் முகவரி')}</label>
              <input
                type="email"
                value={draft.email}
                onChange={(e) => setDraft({ ...draft, email: e.target.value })}
                className="w-full rounded-lg border border-[#E2E8F0] px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label className="mb-1 block font-bold text-[#172554]">{L('Website', 'இணையதளம்')}</label>
              <input
                type="text"
                value={draft.website}
                onChange={(e) => setDraft({ ...draft, website: e.target.value })}
                className="w-full rounded-lg border border-[#E2E8F0] px-3 py-2 font-mono text-sm"
              />
            </div>
            <div className="sm:col-span-2">
              <label className="mb-1 block font-bold text-[#172554]">{L('Union Address (Tamil)', 'சங்க முகவரி (தமிழ்)')}</label>
              <input
                type="text"
                value={draft.addressTa}
                onChange={(e) => setDraft({ ...draft, addressTa: e.target.value })}
                className="w-full rounded-lg border border-[#E2E8F0] px-3 py-2 text-sm"
              />
            </div>
            <div className="sm:col-span-2">
              <label className="mb-1 block font-bold text-[#172554]">{L('Union Slogan (Tamil)', 'சங்க முழக்கம் (தமிழ்)')}</label>
              <input
                type="text"
                value={draft.sloganTa}
                onChange={(e) => setDraft({ ...draft, sloganTa: e.target.value })}
                className="w-full rounded-lg border border-[#E2E8F0] px-3 py-2 text-sm"
              />
            </div>
          </div>
        )}

        {tab === 'membership' && (
          <div className="grid grid-cols-1 gap-4 text-xs sm:grid-cols-2">
            <div>
              <label className="mb-1 block font-bold text-[#172554]">
                {L('Admission Fee (₹)', 'உறுப்பினர் சேர்க்கைக் கட்டணம் (₹)')}
              </label>
              <input
                type="number"
                value={draft.registrationFee}
                onChange={(e) =>
                  setDraft({ ...draft, registrationFee: Number(e.target.value) || 0 })
                }
                className="w-full rounded-lg border border-[#E2E8F0] px-3 py-2 font-mono text-sm font-bold"
              />
            </div>
            <div>
              <label className="mb-1 block font-bold text-[#172554]">
                {L('Annual Subscription Amount (₹)', 'ஆண்டு சந்தாத் தொகை (₹)')}
              </label>
              <input
                type="number"
                value={draft.annualRenewalFee}
                onChange={(e) =>
                  setDraft({ ...draft, annualRenewalFee: Number(e.target.value) || 0 })
                }
                className="w-full rounded-lg border border-[#E2E8F0] px-3 py-2 font-mono text-sm font-bold"
              />
            </div>
            <div>
              <label className="mb-1 block font-bold text-[#172554]">
                {L('Membership Validity (Months)', 'உறுப்பினர் செல்லுபடி காலம் (மாதங்கள்)')}
              </label>
              <input
                type="number"
                value={draft.validityMonths}
                onChange={(e) =>
                  setDraft({ ...draft, validityMonths: Number(e.target.value) || 12 })
                }
                className="w-full rounded-lg border border-[#E2E8F0] px-3 py-2 font-mono text-sm"
              />
            </div>
            <div>
              <label className="mb-1 block font-bold text-[#172554]">
                {L('Membership ID Format Prefix', 'உறுப்பினர் எண் முன்னொட்டு')}
              </label>
              <input
                type="text"
                value={draft.memberIdPrefix}
                onChange={(e) =>
                  setDraft({ ...draft, memberIdPrefix: e.target.value.toUpperCase() })
                }
                className="w-full rounded-lg border border-[#E2E8F0] px-3 py-2 font-mono text-sm"
              />
              <p className="mt-1 text-[11px] text-[#64748B]">
                {L('IDs are generated as prefix + 5 digits, e.g. MPLU00001.', 'எண்கள் முன்னொட்டு + 5 இலக்கங்களாக உருவாகும், எ.கா. MPLU00001.')}
              </p>
            </div>

            <div className="sm:col-span-2">
              <p className="mb-1 font-bold text-[#172554]">
                {L('Occupation Options (Registration Dropdown)', 'தொழில் விருப்பங்கள் (பதிவுப் பட்டியல்)')}
              </p>
              <div className="flex flex-wrap gap-1.5 rounded-lg border border-[#E2E8F0] p-2.5">
                {draft.occupations.map((o) => (
                  <span key={o.en} className="inline-flex items-center gap-1.5 rounded-md bg-[#EFF6FF] px-2 py-1 font-semibold text-[#07377F]">
                    {o.en} / {o.ta}
                    <button
                      type="button"
                      aria-label={`${L('Remove', 'நீக்கு')} ${o.en}`}
                      onClick={() => setDraft({ ...draft, occupations: draft.occupations.filter((x) => x.en !== o.en) })}
                      className="font-bold text-[#E32636]"
                    >
                      ×
                    </button>
                  </span>
                ))}
              </div>
              <div className="mt-2 flex flex-wrap gap-2">
                <input value={occEn} onChange={(e) => setOccEn(e.target.value)} placeholder={L('Occupation (English)', 'தொழில் (ஆங்கிலம்)')} className="flex-1 rounded-lg border border-[#E2E8F0] px-3 py-2 text-sm" />
                <input value={occTa} onChange={(e) => setOccTa(e.target.value)} placeholder={L('Occupation (Tamil)', 'தொழில் (தமிழ்)')} className="flex-1 rounded-lg border border-[#E2E8F0] px-3 py-2 text-sm" />
                <button type="button" onClick={addOccupation} className="rounded-lg bg-[#07377F] px-4 py-2 font-bold text-white">
                  + {L('Add', 'சேர்')}
                </button>
              </div>
            </div>
          </div>
        )}

        {tab === 'payment' && (
          <div className="grid grid-cols-1 gap-4 text-xs sm:grid-cols-2">
            <div>
              <label className="mb-1 block font-bold text-[#172554]">{L('Union UPI ID', 'சங்க UPI முகவரி')}</label>
              <input
                type="text"
                value={draft.upiId}
                onChange={(e) => setDraft({ ...draft, upiId: e.target.value })}
                className="w-full rounded-lg border border-[#E2E8F0] px-3 py-2 font-mono text-sm"
              />
            </div>
            <div>
              <label className="mb-1 block font-bold text-[#172554]">{L('Receipt Number Prefix', 'ரசீது எண் முன்னொட்டு')}</label>
              <input
                type="text"
                value={draft.receiptNumberPrefix}
                onChange={(e) =>
                  setDraft({ ...draft, receiptNumberPrefix: e.target.value.toUpperCase() })
                }
                className="w-full rounded-lg border border-[#E2E8F0] px-3 py-2 font-mono text-sm"
              />
            </div>
            <div>
              <label className="mb-1 block font-bold text-[#172554]">{L('Bank Name', 'வங்கியின் பெயர்')}</label>
              <input
                type="text"
                value={draft.bankName}
                onChange={(e) => setDraft({ ...draft, bankName: e.target.value })}
                className="w-full rounded-lg border border-[#E2E8F0] px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label className="mb-1 block font-bold text-[#172554]">{L('Account Number', 'கணக்கு எண்')}</label>
              <input
                type="text"
                value={draft.bankAccountNumber}
                onChange={(e) => setDraft({ ...draft, bankAccountNumber: e.target.value })}
                className="w-full rounded-lg border border-[#E2E8F0] px-3 py-2 font-mono text-sm"
              />
            </div>
            <div>
              <label className="mb-1 block font-bold text-[#172554]">{L('IFSC Code', 'IFSC குறியீடு')}</label>
              <input
                type="text"
                value={draft.bankIfsc}
                onChange={(e) => setDraft({ ...draft, bankIfsc: e.target.value })}
                className="w-full rounded-lg border border-[#E2E8F0] px-3 py-2 font-mono text-sm"
              />
            </div>
          </div>
        )}

        {tab === 'receipt' && (
          <div className="grid grid-cols-1 gap-4 text-xs sm:grid-cols-2">
            <div>
              <label className="mb-1 block font-bold text-[#172554]">
                {L('Authorized Signatory Name', 'அங்கீகரிக்கப்பட்ட கையொப்பதாரர் பெயர்')}
              </label>
              <input
                type="text"
                value={draft.authorizedSignatoryName}
                onChange={(e) =>
                  setDraft({ ...draft, authorizedSignatoryName: e.target.value })
                }
                className="w-full rounded-lg border border-[#E2E8F0] px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label className="mb-1 block font-bold text-[#172554]">
                {L('Authorized Signatory Title', 'அங்கீகரிக்கப்பட்ட கையொப்பதாரர் பதவி')}
              </label>
              <input
                type="text"
                value={draft.authorizedSignatoryTitle}
                onChange={(e) =>
                  setDraft({ ...draft, authorizedSignatoryTitle: e.target.value })
                }
                className="w-full rounded-lg border border-[#E2E8F0] px-3 py-2 text-sm"
              />
            </div>
            <div className="sm:col-span-2">
              <label className="mb-1 block font-bold text-[#172554]">{L('Receipt Header Note', 'ரசீது தலைப்புக் குறிப்பு')}</label>
              <input
                type="text"
                value={draft.receiptHeaderNote}
                readOnly
                className="w-full rounded-lg border border-[#E2E8F0] bg-[#F4F7FB] px-3 py-2 text-sm"
              />
              <p className="mt-1 text-[11px] text-[#64748B]">
                {L('Mandatory on every receipt; cannot be changed.', 'ஒவ்வொரு ரசீதிலும் கட்டாயம்; மாற்ற இயலாது.')}
              </p>
            </div>
            <div className="sm:col-span-2">
              <label className="mb-1 block font-bold text-[#172554]">{L('Receipt Footer Note', 'ரசீது அடிக்குறிப்பு')}</label>
              <input
                type="text"
                value={draft.receiptFooterNote}
                onChange={(e) => setDraft({ ...draft, receiptFooterNote: e.target.value })}
                className="w-full rounded-lg border border-[#E2E8F0] px-3 py-2 text-sm"
              />
            </div>
          </div>
        )}

        {tab === 'general' && (
          <div className="grid grid-cols-1 gap-4 text-xs sm:grid-cols-2">
            <div>
              <label className="mb-1 block font-bold text-[#172554]">{L('Default Language', 'இயல்பு மொழி')}</label>
              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={() => onToggleLang('en')}
                  className={`rounded-lg px-4 py-2 font-bold ${
                    lang === 'en'
                      ? 'bg-[#07377F] text-white'
                      : 'border border-[#E2E8F0] bg-[#F4F7FB]'
                  }`}
                >
                  English
                </button>
                <button
                  type="button"
                  onClick={() => onToggleLang('ta')}
                  className={`rounded-lg px-4 py-2 font-bold ${
                    lang === 'ta'
                      ? 'bg-[#07377F] text-white'
                      : 'border border-[#E2E8F0] bg-[#F4F7FB]'
                  }`}
                >
                  தமிழ்
                </button>
              </div>
            </div>

            <div className="flex items-end justify-start sm:justify-end">
              <button
                type="button"
                onClick={onLogout}
                className="inline-flex items-center gap-2 rounded-lg border border-[#FECACA] bg-[#FEF2F2] px-4 py-2 font-bold text-[#E32636]"
              >
                <LogOut className="h-4 w-4" />
                <span>{t.common.logout}</span>
              </button>
            </div>

            <div>
              <label className="mb-1 block font-bold text-[#172554]">{L('Current Password', 'தற்போதைய கடவுச்சொல்')}</label>
              <input
                type="password"
                value={currentPwd}
                onChange={(e) => setCurrentPwd(e.target.value)}
                placeholder="••••••••"
                className="w-full rounded-lg border border-[#E2E8F0] px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label className="mb-1 block font-bold text-[#172554]">{L('New Password', 'புதிய கடவுச்சொல்')}</label>
              <input
                type="password"
                value={newPwd}
                onChange={(e) => setNewPwd(e.target.value)}
                placeholder="••••••••"
                className="w-full rounded-lg border border-[#E2E8F0] px-3 py-2 text-sm"
              />
            </div>
          </div>
        )}

        <div className="flex justify-end border-t border-[#E2E8F0] pt-4">
          <button
            type="submit"
            className="inline-flex items-center gap-2 rounded-lg bg-[#0870E8] px-5 py-2.5 text-xs font-bold text-white hover:bg-[#065cc2]"
          >
            <Save className="h-4 w-4" />
            <span>{t.settings.saveSettings}</span>
          </button>
        </div>
      </form>
    </div>
  );
};
