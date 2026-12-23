import React, { useState } from 'react';
import { Globe, Lock, ShieldCheck, User, UserCheck } from 'lucide-react';
import { Language, RoleType, UnionSettings } from '../../types/union';
import { getT } from '../../i18n/translations';

interface LoginScreenProps {
  settings: UnionSettings;
  lang: Language;
  onToggleLang: (lang: Language) => void;
  onLogin: (role: RoleType) => void;
}

export const LoginScreen: React.FC<LoginScreenProps> = ({
  settings,
  lang,
  onToggleLang,
  onLogin,
}) => {
  const t = getT(lang);
  const [username, setUsername] = useState('superadmin');
  const [password, setPassword] = useState('union@2026');
  const [selectedRole, setSelectedRole] = useState<RoleType>('super_admin');
  const [error, setError] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!username.trim() || !password.trim()) {
      setError(
        lang === 'ta'
          ? 'பயனர் பெயர் மற்றும் கடவுச்சொல்லை உள்ளிடவும்.'
          : 'Please enter both username and password.'
      );
      return;
    }
    setError('');
    onLogin(selectedRole);
  };

  return (
    <div className="flex min-h-screen flex-col bg-[#F4F7FB]">
      {/* Top Language Bar */}
      <div className="flex items-center justify-between border-b border-[#E2E8F0] bg-white px-6 py-3">
        <div className="flex items-center gap-2 text-xs font-bold text-[#07377F]">
          <span>{t.common.regNoLabel}:</span>
          <span className="rounded bg-[#E32636] px-2 py-0.5 font-mono text-white">
            {settings.regNumber}
          </span>
        </div>

        <div className="inline-flex items-center rounded-lg border border-[#E2E8F0] bg-[#F4F7FB] p-0.5">
          <Globe className="mx-1.5 h-3.5 w-3.5 text-[#07377F]" />
          <button
            type="button"
            onClick={() => onToggleLang('en')}
            className={`rounded-md px-2.5 py-1 text-xs font-semibold ${
              lang === 'en' ? 'bg-[#07377F] text-white' : 'text-[#64748B]'
            }`}
          >
            English
          </button>
          <button
            type="button"
            onClick={() => onToggleLang('ta')}
            className={`rounded-md px-2.5 py-1 text-xs font-semibold ${
              lang === 'ta' ? 'bg-[#07377F] text-white' : 'text-[#64748B]'
            }`}
          >
            தமிழ்
          </button>
        </div>
      </div>

      {/* Main Centered Split Card */}
      <div className="flex flex-1 items-center justify-center p-4 sm:p-8">
        <div className="grid w-full max-w-5xl overflow-hidden rounded-2xl border border-[#E2E8F0] bg-white shadow-xl lg:grid-cols-12">
          {/* Left Branding Hero */}
          <div
            className="relative flex flex-col justify-between p-8 text-white lg:col-span-6"
            style={{
              background:
                'linear-gradient(155deg, #06255B 0%, #07377F 55%, #0870E8 100%)',
            }}
          >
            <div>
              <div className="flex items-center gap-4">
                <img
                  src={settings.logoUrl}
                  alt="Union Official Emblem"
                  referrerPolicy="no-referrer"
                  className="h-20 w-20 rounded-full border-2 border-[#FDE047] bg-white object-contain shadow-lg"
                />
                <div>
                  <span className="inline-block rounded bg-[#E32636] px-2.5 py-0.5 font-mono text-[11px] font-bold text-white">
                    {settings.regNumber}
                  </span>
                  <p className="mt-1.5 text-xs font-medium text-blue-100">
                    {settings.sloganEn}
                  </p>
                </div>
              </div>

              <h1 className="mt-6 text-xl font-extrabold leading-snug text-[#FDE047]">
                {settings.unionNameTa}
              </h1>
              <p className="mt-1.5 text-sm font-semibold text-white/95">
                {settings.unionNameEn}
              </p>

              <p className="mt-5 text-xs leading-relaxed text-blue-100/90">
                “{settings.sloganTa}” — {t.login.portalSubtitle}
              </p>
            </div>

            <div className="mt-8 border-t border-white/15 pt-4 text-xs text-blue-100">
              <p>{lang === 'ta' ? settings.addressTa : settings.addressEn}</p>
              <p className="mt-1 font-mono text-[11px] text-[#FDE047]">
                {settings.phoneNumbers} · {settings.website}
              </p>
            </div>
          </div>

          {/* Right Login Form */}
          <div className="flex flex-col justify-center p-7 sm:p-10 lg:col-span-6">
            <h2 className="text-2xl font-extrabold text-[#172554]">{t.login.portalTitle}</h2>
            <p className="mt-1 text-sm text-[#64748B]">{t.login.portalSubtitle}</p>

            <form onSubmit={handleSubmit} className="mt-6 space-y-4">
              <div>
                <label
                  htmlFor="login-username"
                  className="mb-1.5 block text-xs font-bold text-[#172554]"
                >
                  {t.login.usernameLabel}
                </label>
                <div className="relative">
                  <User className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-[#64748B]" />
                  <input
                    id="login-username"
                    type="text"
                    value={username}
                    onChange={(e) => setUsername(e.target.value)}
                    className="w-full rounded-lg border border-[#E2E8F0] bg-[#F4F7FB] py-2.5 pr-3 pl-9 text-sm text-[#172554] focus:border-[#0870E8] focus:bg-white focus:outline-none"
                  />
                </div>
              </div>

              <div>
                <label
                  htmlFor="login-password"
                  className="mb-1.5 block text-xs font-bold text-[#172554]"
                >
                  {t.login.passwordLabel}
                </label>
                <div className="relative">
                  <Lock className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-[#64748B]" />
                  <input
                    id="login-password"
                    type="password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    className="w-full rounded-lg border border-[#E2E8F0] bg-[#F4F7FB] py-2.5 pr-3 pl-9 text-sm text-[#172554] focus:border-[#0870E8] focus:bg-white focus:outline-none"
                  />
                </div>
              </div>

              <div>
                <span className="mb-1.5 block text-xs font-bold text-[#172554]">
                  {t.login.roleSelectLabel}
                </span>
                <div className="grid grid-cols-2 gap-2.5">
                  <button
                    type="button"
                    onClick={() => {
                      setSelectedRole('super_admin');
                      setUsername('superadmin');
                    }}
                    className={`flex items-center justify-center gap-2 rounded-lg border px-3 py-2.5 text-xs font-bold transition-colors ${
                      selectedRole === 'super_admin'
                        ? 'border-[#07377F] bg-[#EFF6FF] text-[#07377F]'
                        : 'border-[#E2E8F0] bg-white text-[#64748B] hover:bg-slate-50'
                    }`}
                  >
                    <ShieldCheck className="h-4 w-4" />
                    <span>{t.common.superAdmin}</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setSelectedRole('sub_admin');
                      setUsername('aravind_office');
                    }}
                    className={`flex items-center justify-center gap-2 rounded-lg border px-3 py-2.5 text-xs font-bold transition-colors ${
                      selectedRole === 'sub_admin'
                        ? 'border-[#0870E8] bg-[#EFF6FF] text-[#0870E8]'
                        : 'border-[#E2E8F0] bg-white text-[#64748B] hover:bg-slate-50'
                    }`}
                  >
                    <UserCheck className="h-4 w-4" />
                    <span>{t.common.subAdmin}</span>
                  </button>
                </div>
              </div>

              {error && (
                <p className="rounded-lg border border-[#FECACA] bg-[#FEF2F2] px-3 py-2 text-xs font-semibold text-[#E32636]">
                  {error}
                </p>
              )}

              <button
                type="submit"
                className="w-full rounded-lg bg-[#0870E8] px-4 py-3 text-sm font-bold text-white shadow-sm transition-colors hover:bg-[#065cc2]"
              >
                {t.login.signInBtn}
              </button>
            </form>

            <div className="mt-5 grid grid-cols-1 gap-2 border-t border-[#E2E8F0] pt-4 sm:grid-cols-2">
              <button
                type="button"
                onClick={() => onLogin('super_admin')}
                className="rounded-lg border border-[#07377F]/25 bg-[#F4F7FB] px-3 py-2 text-xs font-bold text-[#07377F] hover:bg-[#EFF6FF]"
              >
                {t.login.quickSuperAdmin}
              </button>
              <button
                type="button"
                onClick={() => onLogin('sub_admin')}
                className="rounded-lg border border-[#0870E8]/25 bg-[#F4F7FB] px-3 py-2 text-xs font-bold text-[#0870E8] hover:bg-[#EFF6FF]"
              >
                {t.login.quickSubAdmin}
              </button>
            </div>

            <p className="mt-4 text-center text-[11px] text-[#64748B]">{t.login.demoNote}</p>
          </div>
        </div>
      </div>
    </div>
  );
};
