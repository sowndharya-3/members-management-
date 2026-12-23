import React, { useState } from 'react';
import { Bell, CheckCheck, Megaphone } from 'lucide-react';
import { Language, ModuleId, NotificationItem } from '../../types/union';
import { getT } from '../../i18n/translations';

interface NotificationsPageProps {
  lang: Language;
  notifications: NotificationItem[];
  onMarkRead: (id: string) => void;
  onMarkAllRead: () => void;
  onAddAnnouncement: (titleEn: string, messageEn: string) => void;
  onNavigate: (mod: ModuleId) => void;
}

export const NotificationsPage: React.FC<NotificationsPageProps> = ({
  lang,
  notifications,
  onMarkRead,
  onMarkAllRead,
  onAddAnnouncement,
  onNavigate,
}) => {
  const t = getT(lang);
  const [filter, setFilter] = useState<'all' | 'unread'>('all');
  const [title, setTitle] = useState('');
  const [message, setMessage] = useState('');

  const list =
    filter === 'unread' ? notifications.filter((n) => !n.read) : notifications;

  const handlePost = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() || !message.trim()) return;
    onAddAnnouncement(title.trim(), message.trim());
    setTitle('');
    setMessage('');
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-col justify-between gap-4 rounded-xl border border-[#E2E8F0] bg-white p-5 sm:flex-row sm:items-center">
        <div>
          <h2 className="text-xl font-extrabold text-[#07377F]">{t.notifications.title}</h2>
          <p className="mt-0.5 text-xs text-[#64748B] sm:text-sm">{t.notifications.subtitle}</p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div className="flex rounded-lg bg-[#F4F7FB] p-1 text-xs font-bold">
            <button
              type="button"
              onClick={() => setFilter('all')}
              className={`rounded-md px-3 py-1.5 ${
                filter === 'all' ? 'bg-[#07377F] text-white' : 'text-[#64748B]'
              }`}
            >
              {t.notifications.all} ({notifications.length})
            </button>
            <button
              type="button"
              onClick={() => setFilter('unread')}
              className={`rounded-md px-3 py-1.5 ${
                filter === 'unread' ? 'bg-[#07377F] text-white' : 'text-[#64748B]'
              }`}
            >
              {t.notifications.unreadOnly} ({notifications.filter((n) => !n.read).length})
            </button>
          </div>

          <button
            type="button"
            onClick={onMarkAllRead}
            className="inline-flex items-center gap-1.5 rounded-lg border border-[#E2E8F0] bg-white px-3 py-2 text-xs font-bold text-[#0870E8] hover:bg-[#EFF6FF]"
          >
            <CheckCheck className="h-3.5 w-3.5" />
            <span>{t.common.markAllRead}</span>
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-6 xl:grid-cols-12">
        <div className="space-y-3 xl:col-span-8">
          {list.length === 0 ? (
            <div className="rounded-xl border border-[#E2E8F0] bg-white p-10 text-center text-xs text-[#64748B]">
              {t.common.noRecords}
            </div>
          ) : (
            list.map((n) => (
              <div
                key={n.id}
                className={`flex flex-col justify-between gap-3 rounded-xl border p-4 sm:flex-row sm:items-center ${
                  n.read
                    ? 'border-[#E2E8F0] bg-white'
                    : 'border-[#BFDBFE] bg-[#EFF6FF]/60'
                }`}
              >
                <div className="flex items-start gap-3">
                  <div
                    className={`mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-lg ${
                      n.read ? 'bg-slate-100 text-slate-500' : 'bg-[#0870E8] text-white'
                    }`}
                  >
                    <Bell className="h-4 w-4" />
                  </div>
                  <div>
                    <div className="flex items-center gap-2">
                      <h3 className="text-sm font-bold text-[#172554]">
                        {lang === 'ta' ? n.titleTa : n.titleEn}
                      </h3>
                      {!n.read && (
                        <span className="rounded bg-[#E32636] px-1.5 py-0.5 text-[10px] font-bold text-white">
                          {t.common.unread}
                        </span>
                      )}
                    </div>
                    <p className="mt-1 text-xs text-[#64748B]">
                      {lang === 'ta' ? n.messageTa : n.messageEn}
                    </p>
                    <p className="mt-1 font-mono text-[11px] text-[#64748B]">{n.timestamp}</p>
                  </div>
                </div>

                <div className="flex shrink-0 items-center gap-2">
                  {n.targetModule && (
                    <button
                      type="button"
                      onClick={() => {
                        onMarkRead(n.id);
                        onNavigate(n.targetModule!);
                      }}
                      className="rounded-lg border border-[#E2E8F0] bg-white px-3 py-1.5 text-xs font-bold text-[#0870E8]"
                    >
                      {t.common.view}
                    </button>
                  )}
                  {!n.read && (
                    <button
                      type="button"
                      onClick={() => onMarkRead(n.id)}
                      className="rounded-lg bg-[#078D51] px-3 py-1.5 text-xs font-bold text-white"
                    >
                      {lang === 'ta' ? 'படித்ததாகக் குறி' : 'Mark Read'}
                    </button>
                  )}
                </div>
              </div>
            ))
          )}
        </div>

        {/* Post Administrative Announcement */}
        <form
          onSubmit={handlePost}
          className="space-y-3.5 self-start rounded-xl border border-[#E2E8F0] bg-white p-5 xl:col-span-4"
        >
          <h3 className="flex items-center gap-2 border-b border-[#E2E8F0] pb-2.5 text-sm font-bold text-[#07377F]">
            <Megaphone className="h-4 w-4 text-[#0870E8]" />
            <span>{t.notifications.announcements}</span>
          </h3>
          <div>
            <label className="mb-1 block text-xs font-bold text-[#172554]">
              {t.help.subject}
            </label>
            <input
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder={lang === 'ta' ? 'அறிவிப்புத் தலைப்பு' : 'Announcement heading'}
              className="w-full rounded-lg border border-[#E2E8F0] px-3 py-2 text-xs"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-bold text-[#172554]">
              {t.help.message}
            </label>
            <textarea
              rows={3}
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              placeholder={lang === 'ta' ? 'நிர்வாக அறிவிப்பை உள்ளிடவும்...' : 'Enter administrative notice...'}
              className="w-full rounded-lg border border-[#E2E8F0] px-3 py-2 text-xs"
            />
          </div>
          <button
            type="submit"
            className="w-full rounded-lg bg-[#0870E8] px-4 py-2.5 text-xs font-bold text-white hover:bg-[#065cc2]"
          >
            {t.notifications.postAnnouncement}
          </button>
        </form>
      </div>
    </div>
  );
};
