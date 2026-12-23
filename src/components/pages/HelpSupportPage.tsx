import React, { useState } from 'react';
import { BookOpen, HelpCircle, Mail, Phone, Send } from 'lucide-react';
import { Language, UnionSettings } from '../../types/union';
import { getT } from '../../i18n/translations';

interface HelpSupportPageProps {
  lang: Language;
  settings: UnionSettings;
  onNotifyToast: (msg: string) => void;
}

export const HelpSupportPage: React.FC<HelpSupportPageProps> = ({
  lang,
  settings,
  onNotifyToast,
}) => {
  const t = getT(lang);
  const [subject, setSubject] = useState('');
  const [message, setMessage] = useState('');

  const faqs = [
    {
      qEn: 'How do I generate a Membership ID Card with QR verification?',
      qTa: 'QR சரிபார்ப்புடன் கூடிய உறுப்பினர் அடையாள அட்டையை எவ்வாறு உருவாக்குவது?',
      aEn: 'Navigate to Membership ID Cards, select the registered member, and click Print ID Card or QR Verification Preview.',
      aTa: 'உறுப்பினர் அடையாள அட்டை பகுதிக்குச் சென்று உறுப்பினரைத் தேர்ந்தெடுத்து அச்சிடு அல்லது QR சரிபார்ப்பு பொத்தானை அழுத்தவும்.',
    },
    {
      qEn: 'How are Pending Renewals tracked and updated?',
      qTa: 'நிலுவையில் உள்ள ஆண்டு புதுப்பிப்புகள் எவ்வாறு கண்காணிக்கப்படுகின்றன?',
      aEn: 'Open Pending Renewals to view members categorized by Paid, Pending, Expired, and Upcoming due dates. Click Renew Now to record payment.',
      aTa: 'நிலுவை புதுப்பிப்புகள் பகுதியில் செலுத்தப்பட்ட, நிலுவை, காலாவதியான மற்றும் வரவிருக்கும் உறுப்பினர்களைக் காணலாம்.',
    },
    {
      qEn: 'Can a removed member be restored later?',
      qTa: 'நீக்கப்பட்ட உறுப்பினரை மீண்டும் பட்டியலில் சேர்க்க முடியுமா?',
      aEn: 'Yes. Members moved to Removed Members are archived safely and can be restored anytime with a restoration audit note.',
      aTa: 'ஆம். நீக்கப்பட்ட உறுப்பினர்கள் பாதுகாப்பாக சேமிக்கப்படுவார்கள்; எப்போது வேண்டுமானாலும் மீட்டெடுக்கலாம்.',
    },
  ];

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!subject.trim() || !message.trim()) return;
    onNotifyToast(
      lang === 'ta'
        ? 'உங்கள் உதவி கோரிக்கை வெற்றிகரமாக அனுப்பப்பட்டது'
        : 'Support request submitted successfully'
    );
    setSubject('');
    setMessage('');
  };

  return (
    <div className="space-y-6">
      <div className="rounded-xl border border-[#E2E8F0] bg-white p-5">
        <h2 className="text-xl font-extrabold text-[#07377F]">{t.help.title}</h2>
        <p className="mt-0.5 text-xs text-[#64748B] sm:text-sm">{t.help.subtitle}</p>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <div className="space-y-5 lg:col-span-7">
          <div className="rounded-xl border border-[#E2E8F0] bg-white p-5">
            <h3 className="mb-3 flex items-center gap-2 text-sm font-bold text-[#07377F]">
              <BookOpen className="h-4 w-4 text-[#0870E8]" />
              <span>{t.help.usageGuide}</span>
            </h3>
            <ol className="list-inside list-decimal space-y-2 text-xs leading-relaxed text-[#172554]">
              {(lang === 'ta'
                ? [
                    ['', 'புதிய உறுப்பினர் பதிவு', ' மூலம் தொழிலாளர்களைச் சேர்த்து, சேர்க்கைக் கட்டணத்தை வசூலிக்கவும்.'],
                    ['நிலுவையில் உள்ள புதுப்பிப்புகளை ', 'நிலுவை புதுப்பிப்புகள்', ' பகுதியில் கண்காணித்து, உடனடி இருமொழி ரசீது வழங்கவும்.'],
                    ['நன்கொடைகள், மற்ற வரவுகள் மற்றும் சரிபார்க்கப்பட்ட செலவுகளை ', 'வரவு மற்றும் செலவு மேலாண்மை', ' பகுதியில் கண்காணிக்கவும்.'],
                    ['அணுகல் அனுமதிகளைச் சரிபார்க்க, தலைப்புப் பகுதியில் அல்லது பயனர் மேலாண்மையில் ', 'தலைமை / துணை நிர்வாகி', ' பாத்திரங்களுக்கு இடையே மாறவும்.'],
                  ]
                : [
                    ['Use ', 'New Member Registration', ' to onboard workers and collect admission fees.'],
                    ['Monitor due renewals under ', 'Pending Renewals', ' and issue instant bilingual receipts.'],
                    ['Track all donations, other union receipts, and verified expenses under ', 'Income & Expense Management', '.'],
                    ['Switch between ', 'Super Admin / Sub Admin', ' roles in the header or Admin Management to verify RBAC permissions.'],
                  ]
              ).map(([before, strong, after]) => (
                <li key={strong}>
                  {before}
                  <strong>{strong}</strong>
                  {after}
                </li>
              ))}
            </ol>
          </div>

          <div className="rounded-xl border border-[#E2E8F0] bg-white p-5">
            <h3 className="mb-3 flex items-center gap-2 text-sm font-bold text-[#07377F]">
              <HelpCircle className="h-4 w-4 text-[#0870E8]" />
              <span>{t.help.faqTitle}</span>
            </h3>
            <div className="space-y-3">
              {faqs.map((f, i) => (
                <div key={i} className="rounded-lg border border-[#E2E8F0] bg-[#F4F7FB] p-3.5 text-xs">
                  <p className="font-bold text-[#172554]">{lang === 'ta' ? f.qTa : f.qEn}</p>
                  <p className="mt-1 text-[#64748B]">{lang === 'ta' ? f.aTa : f.aEn}</p>
                </div>
              ))}
            </div>
          </div>
        </div>

        <div className="space-y-5 lg:col-span-5">
          <div className="rounded-xl border border-[#E2E8F0] bg-white p-5 text-xs">
            <h3 className="mb-3 text-sm font-bold text-[#07377F]">{t.help.supportContact}</h3>
            <div className="space-y-2.5 text-[#172554]">
              <p className="flex items-center gap-2 font-mono">
                <Phone className="h-4 w-4 text-[#0870E8]" />
                <span>{settings.phoneNumbers}</span>
              </p>
              <p className="flex items-center gap-2">
                <Mail className="h-4 w-4 text-[#0870E8]" />
                <span>{settings.email}</span>
              </p>
            </div>
          </div>

          <form
            onSubmit={handleSubmit}
            className="space-y-3.5 rounded-xl border border-[#E2E8F0] bg-white p-5"
          >
            <h3 className="text-sm font-bold text-[#07377F]">{t.help.submitTicket}</h3>
            <div>
              <label className="mb-1 block text-xs font-bold text-[#172554]">
                {t.help.subject}
              </label>
              <input
                type="text"
                required
                value={subject}
                onChange={(e) => setSubject(e.target.value)}
                className="w-full rounded-lg border border-[#E2E8F0] px-3 py-2 text-xs"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-bold text-[#172554]">
                {t.help.message}
              </label>
              <textarea
                rows={4}
                required
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                className="w-full rounded-lg border border-[#E2E8F0] px-3 py-2 text-xs"
              />
            </div>
            <button
              type="submit"
              className="inline-flex w-full items-center justify-center gap-2 rounded-lg bg-[#0870E8] px-4 py-2.5 text-xs font-bold text-white hover:bg-[#065cc2]"
            >
              <Send className="h-3.5 w-3.5" />
              <span>{t.help.sendRequest}</span>
            </button>
          </form>
        </div>
      </div>
    </div>
  );
};
