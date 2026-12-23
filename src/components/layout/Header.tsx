import React, { useEffect, useRef, useState } from 'react';
import {
  Bell,
  Calendar,
  ChevronDown,
  Clock,
  Globe,
  LogOut,
  Menu,
  Settings,
  Shield,
  UserCheck,
} from 'lucide-react';
import {
  Language,
  ModuleId,
  NotificationItem,
  RoleType,
  SubAdmin,
  UnionSettings,
} from '../../types/union';
import { getT } from '../../i18n/translations';

interface HeaderProps {
  settings: UnionSettings;
  lang: Language;
  onToggleLang: (lang: Language) => void;
  activeAdmin: SubAdmin;
  roleType: RoleType;
  onSwitchRole: (role: RoleType) => void;
  notifications: NotificationItem[];
  onMarkNotificationRead: (id: string) => void;
  onMarkAllNotificationsRead: () => void;
  onNavigate: (module: ModuleId) => void;
  onLogout: () => void;
  onToggleMobileSidebar: () => void;
}

export const Header: React.FC<HeaderProps> = ({
  settings,
  lang,
  onToggleLang,
  activeAdmin,
  roleType,
  onSwitchRole,
  notifications,
  onMarkNotificationRead,
  onMarkAllNotificationsRead,
  onNavigate,
  onLogout,
  onToggleMobileSidebar,
}) => {
  const t = getT(lang);
  const [notifOpen, setNotifOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);
  const [now, setNow] = useState(() => new Date());
  const notifRef = useRef<HTMLDivElement>(null);
  const profileRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const timer = window.setInterval(() => setNow(new Date()), 60000);
    return () => window.clearInterval(timer);
  }, []);

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (notifRef.current && !notifRef.current.contains(e.target as Node)) {
        setNotifOpen(false);
      }
      if (profileRef.current && !profileRef.current.contains(e.target as Node)) {
        setProfileOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const unreadCount = notifications.filter((n) => !n.read).length;

  const dateStr = now.toLocaleDateString('en-GB', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
  }).replace(/\//g, '-');
  const timeStr = now.toLocaleTimeString('en-US', {
    hour: '2-digit',
    minute: '2-digit',
    hour12: true,
  });

  return (
    <header className="no-print z-30 border-b border-[#E2E8F0] bg-white shadow-sm lg:sticky lg:top-0">
      <div className="flex flex-col lg:h-[116px] lg:flex-row lg:items-stretch">
        {/* Left & Center Branded Construction Banner */}
        <div
          className="relative flex flex-1 items-center justify-between overflow-hidden px-3 py-3 sm:px-6"
          style={{
            background:
              'linear-gradient(90deg, #06255B 0%, #07377F 48%, #1D4ED8 68%, #F59E0B 90%, #FDE68A 100%)',
          }}
        >
          {/* Construction Cranes & Worker Silhouettes SVG Backdrop */}
          <svg
            aria-hidden="true"
            viewBox="0 0 600 110"
            className="pointer-events-none absolute right-0 bottom-0 hidden h-full w-[42%] opacity-40 md:block"
            preserveAspectRatio="xMaxYMax slice"
          >
            <g fill="#0A2351" opacity="0.65">
              <rect x="265" y="18" width="4" height="92" />
              <rect x="220" y="20" width="110" height="4" />
              <line x1="267" y1="12" x2="225" y2="20" stroke="#0A2351" strokeWidth="2" />
              <line x1="267" y1="12" x2="320" y2="20" stroke="#0A2351" strokeWidth="2" />
              <rect x="308" y="24" width="2" height="22" />
              <rect x="445" y="8" width="5" height="102" />
              <rect x="375" y="12" width="135" height="4" />
              <line x1="447" y1="4" x2="385" y2="12" stroke="#0A2351" strokeWidth="2" />
              <line x1="447" y1="4" x2="500" y2="12" stroke="#0A2351" strokeWidth="2" />
              <rect x="485" y="45" width="38" height="65" />
              <rect x="526" y="34" width="44" height="76" />
              <circle cx="350" cy="83" r="5" />
              <path d="M342 110 L345 90 L355 90 L358 110 Z" />
              <circle cx="372" cy="85" r="4.5" />
              <path d="M365 110 L368 92 L377 92 L380 110 Z" />
              <circle cx="412" cy="84" r="5" />
              <path d="M404 110 L407 90 L417 90 L420 110 Z" />
            </g>
          </svg>

          <div className="relative z-10 flex min-w-0 flex-1 items-center gap-4 pr-2">
            <button
              type="button"
              onClick={onToggleMobileSidebar}
              aria-label="Toggle Navigation Menu"
              className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-white/15 text-white hover:bg-white/25 lg:hidden"
            >
              <Menu className="h-5 w-5" />
            </button>

            <img
              src={settings.logoUrl}
              alt="Mahakavi Bharathiyar Union Logo"
              referrerPolicy="no-referrer"
              className="h-14 w-14 shrink-0 rounded-full border-2 border-[#FDE047] bg-white object-contain shadow-md sm:h-[84px] sm:w-[84px]"
            />

            <div className="min-w-0">
              <h1 className="text-xs font-extrabold leading-snug text-[#FDE047] drop-shadow-sm sm:text-base xl:text-lg">
                {settings.unionNameTa}
              </h1>
              <p className="truncate text-[11px] font-semibold text-white/95 sm:text-sm">
                {settings.unionNameEn}
              </p>
              <div className="mt-1.5 flex flex-wrap items-center gap-2">
                <span className="inline-flex items-center whitespace-nowrap rounded bg-[#E32636] px-2 py-0.5 font-mono text-[10px] font-bold tracking-wide text-white shadow-sm sm:text-[11px]">
                  {t.common.regNoLabel} : {settings.regNumber}
                </span>
                <span className="hidden text-xs font-medium text-blue-100 xl:inline">
                  {settings.sloganEn}
                </span>
              </div>
            </div>
          </div>

          {/* Right Motto inside Banner (matching reference image) */}
          <div className="relative z-10 hidden max-w-[195px] shrink-0 rounded-lg bg-[#FEF3C7]/75 px-2.5 py-1.5 text-right backdrop-blur-[1px] xl:block">
            <p className="text-[11px] font-extrabold leading-snug text-[#06255B]">
              “{settings.sloganTa}”
            </p>
            <p className="mt-0.5 text-[10px] font-bold text-[#172554]">
              {settings.sloganEn}
            </p>
          </div>
        </div>

        {/* Right Utility Panel */}
        <div className="flex flex-wrap items-center justify-between gap-2.5 border-t border-[#E2E8F0] bg-white px-3 py-2 sm:px-4 lg:w-[408px] lg:shrink-0 lg:flex-col lg:justify-center lg:gap-3 lg:border-t-0 lg:border-l">
          {/* Top Row: Notification, Language Toggle, Profile */}
          <div className="flex w-full items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              {/* Notification Bell */}
              <div className="relative" ref={notifRef}>
                <button
                  type="button"
                  onClick={() => {
                    setNotifOpen((prev) => !prev);
                    setProfileOpen(false);
                  }}
                  aria-label={`${t.common.notifications} (${unreadCount} ${t.common.unread})`}
                  className="relative inline-flex h-9 w-9 items-center justify-center rounded-lg border border-[#E2E8F0] bg-[#F4F7FB] text-[#07377F] hover:bg-[#EFF6FF]"
                >
                  <Bell className="h-4 w-4" />
                  {unreadCount > 0 && (
                    <span className="absolute -top-1 -right-1 flex h-4 min-w-[16px] items-center justify-center rounded-full bg-[#E32636] px-1 font-mono text-[10px] font-bold text-white tabular-nums">
                      {unreadCount}
                    </span>
                  )}
                </button>

                {notifOpen && (
                  <div className="absolute left-0 z-50 mt-2 w-80 rounded-xl border border-[#E2E8F0] bg-white shadow-xl sm:left-auto sm:right-0">
                    <div className="flex items-center justify-between border-b border-[#E2E8F0] px-4 py-2.5">
                      <span className="text-xs font-bold text-[#172554]">
                        {t.common.notifications} ({unreadCount})
                      </span>
                      <button
                        type="button"
                        onClick={onMarkAllNotificationsRead}
                        className="text-xs font-semibold text-[#0870E8] hover:underline"
                      >
                        {t.common.markAllRead}
                      </button>
                    </div>
                    <div className="max-h-72 divide-y divide-[#E2E8F0] overflow-y-auto">
                      {notifications.slice(0, 5).map((n) => (
                        <button
                          key={n.id}
                          type="button"
                          onClick={() => {
                            onMarkNotificationRead(n.id);
                            if (n.targetModule) onNavigate(n.targetModule);
                            setNotifOpen(false);
                          }}
                          className={`block w-full px-4 py-2.5 text-left transition-colors hover:bg-[#EFF6FF] ${
                            n.read ? 'bg-white' : 'bg-[#EFF6FF]/50'
                          }`}
                        >
                          <div className="flex items-center justify-between gap-2">
                            <span className="text-xs font-bold text-[#172554]">
                              {lang === 'ta' ? n.titleTa : n.titleEn}
                            </span>
                            {!n.read && (
                              <span className="rounded bg-[#0870E8] px-1.5 py-0.5 text-[10px] font-bold text-white">
                                {t.common.unread}
                              </span>
                            )}
                          </div>
                          <p className="mt-0.5 line-clamp-2 text-xs text-[#64748B]">
                            {lang === 'ta' ? n.messageTa : n.messageEn}
                          </p>
                          <p className="mt-1 font-mono text-[10px] text-[#64748B]">{n.timestamp}</p>
                        </button>
                      ))}
                    </div>
                    <div className="border-t border-[#E2E8F0] px-4 py-2 text-center">
                      <button
                        type="button"
                        onClick={() => {
                          onNavigate('notifications');
                          setNotifOpen(false);
                        }}
                        className="text-xs font-bold text-[#0870E8] hover:underline"
                      >
                        {t.common.viewAll}
                      </button>
                    </div>
                  </div>
                )}
              </div>

              {/* Language Switcher */}
              <div
                className="inline-flex items-center rounded-lg border border-[#E2E8F0] bg-[#F4F7FB] p-0.5"
                role="group"
                aria-label="Language Switcher"
              >
                <Globe className="mx-1.5 h-3.5 w-3.5 text-[#07377F]" aria-hidden="true" />
                <button
                  type="button"
                  onClick={() => onToggleLang('en')}
                  className={`rounded-md px-2 py-1 text-xs font-semibold whitespace-nowrap transition-colors ${
                    lang === 'en'
                      ? 'bg-[#07377F] text-white shadow-sm'
                      : 'text-[#64748B] hover:text-[#172554]'
                  }`}
                >
                  English
                </button>
                <button
                  type="button"
                  onClick={() => onToggleLang('ta')}
                  className={`rounded-md px-2 py-1 text-xs font-semibold whitespace-nowrap transition-colors ${
                    lang === 'ta'
                      ? 'bg-[#07377F] text-white shadow-sm'
                      : 'text-[#64748B] hover:text-[#172554]'
                  }`}
                >
                  தமிழ்
                </button>
              </div>
            </div>

            {/* Admin Profile Dropdown */}
            <div className="relative" ref={profileRef}>
              <button
                type="button"
                onClick={() => {
                  setProfileOpen((prev) => !prev);
                  setNotifOpen(false);
                }}
                className="flex items-center gap-2 rounded-lg border border-[#E2E8F0] bg-white px-2.5 py-1 text-left hover:bg-[#F4F7FB]"
              >
                <div className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-[#07377F] text-xs font-bold text-white">
                  {activeAdmin.name
                    .split(' ')
                    .map((s) => s[0])
                    .join('')
                    .slice(0, 2)}
                </div>
                <div className="hidden min-w-0 sm:block">
                  <p className="max-w-[110px] truncate text-xs font-bold text-[#172554]">
                    {activeAdmin.name}
                  </p>
                  <p className="max-w-[110px] truncate text-[10px] font-medium text-[#64748B]">
                    {roleType === 'super_admin' ? t.common.superAdmin : t.common.subAdmin}
                  </p>
                </div>
                <ChevronDown className="h-3.5 w-3.5 text-[#64748B]" />
              </button>

              {profileOpen && (
                <div className="absolute right-0 z-50 mt-2 w-60 rounded-xl border border-[#E2E8F0] bg-white p-2 shadow-xl">
                  <div className="border-b border-[#E2E8F0] px-3 py-2">
                    <p className="text-xs font-bold text-[#172554]">{activeAdmin.name}</p>
                    <p className="text-[11px] text-[#64748B]">{activeAdmin.roleLabel}</p>
                  </div>

                  <div className="my-1.5 border-b border-[#E2E8F0] px-2 pb-2">
                    <p className="mb-1 px-1 text-[11px] font-semibold text-[#64748B]">
                      {t.common.switchRole}
                    </p>
                    <div className="grid grid-cols-2 gap-1">
                      <button
                        type="button"
                        onClick={() => {
                          onSwitchRole('super_admin');
                          setProfileOpen(false);
                        }}
                        className={`inline-flex items-center justify-center gap-1 rounded-md px-2 py-1.5 text-[11px] font-semibold ${
                          roleType === 'super_admin'
                            ? 'bg-[#07377F] text-white'
                            : 'bg-[#F4F7FB] text-[#172554] hover:bg-[#EFF6FF]'
                        }`}
                      >
                        <Shield className="h-3 w-3" />
                        <span>Super</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          onSwitchRole('sub_admin');
                          setProfileOpen(false);
                        }}
                        className={`inline-flex items-center justify-center gap-1 rounded-md px-2 py-1.5 text-[11px] font-semibold ${
                          roleType === 'sub_admin'
                            ? 'bg-[#0870E8] text-white'
                            : 'bg-[#F4F7FB] text-[#172554] hover:bg-[#EFF6FF]'
                        }`}
                      >
                        <UserCheck className="h-3 w-3" />
                        <span>Sub Admin</span>
                      </button>
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={() => {
                      onNavigate('settings');
                      setProfileOpen(false);
                    }}
                    className="flex w-full items-center gap-2 rounded-lg px-3 py-2 text-xs font-semibold text-[#172554] hover:bg-[#EFF6FF]"
                  >
                    <Settings className="h-3.5 w-3.5 text-[#0870E8]" />
                    <span>{t.common.settings}</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setProfileOpen(false);
                      onLogout();
                    }}
                    className="flex w-full items-center gap-2 rounded-lg px-3 py-2 text-xs font-semibold text-[#E32636] hover:bg-[#FEF2F2]"
                  >
                    <LogOut className="h-3.5 w-3.5" />
                    <span>{t.common.logout}</span>
                  </button>
                </div>
              )}
            </div>
          </div>

          {/* Bottom Row: Date/Time + Settings/Logout shortcuts */}
          <div className="flex w-full items-center justify-between gap-2 text-xs text-[#64748B]">
            <div className="flex items-center gap-2.5 whitespace-nowrap font-mono text-[11px] tabular-nums">
              <span className="inline-flex items-center gap-1 whitespace-nowrap">
                <Calendar className="h-3.5 w-3.5 shrink-0 text-[#0870E8]" aria-hidden="true" />
                <span>{dateStr}</span>
              </span>
              <span className="inline-flex items-center gap-1 whitespace-nowrap">
                <Clock className="h-3.5 w-3.5 shrink-0 text-[#0870E8]" aria-hidden="true" />
                <span>{timeStr}</span>
              </span>
            </div>

            <div className="flex items-center gap-2 whitespace-nowrap">
              <button
                type="button"
                onClick={() => onNavigate('settings')}
                className="inline-flex items-center gap-1 whitespace-nowrap rounded px-1.5 py-0.5 text-[11px] font-semibold text-[#172554] hover:bg-[#EFF6FF] hover:text-[#0870E8]"
              >
                <Settings className="h-3 w-3 shrink-0" />
                <span>{t.common.settings}</span>
              </button>
              <button
                type="button"
                onClick={onLogout}
                className="inline-flex items-center gap-1 whitespace-nowrap rounded px-1.5 py-0.5 text-[11px] font-semibold text-[#E32636] hover:bg-[#FEF2F2]"
              >
                <LogOut className="h-3 w-3 shrink-0" />
                <span>{t.common.logout}</span>
              </button>
            </div>
          </div>
        </div>
      </div>
    </header>
  );
};
