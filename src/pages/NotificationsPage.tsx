import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Bell, CheckCheck } from 'lucide-react';
import { PageShell } from '../components/PageShell';
import { useFoodwise } from '../context/FoodwiseContext';

export const NotificationsPage: React.FC = () => {
  const { allNotifications, unreadCount, t, markNotificationRead, markAllNotificationsRead } = useFoodwise();
  const [unreadOnly, setUnreadOnly] = useState(false);
  const navigate = useNavigate();

  const visible = unreadOnly ? allNotifications.filter((n) => !n.read) : allNotifications;

  return (
    <PageShell title={t.notifications.title} subtitle={t.notifications.subtitle}>
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setUnreadOnly(!unreadOnly)}
            className={`rounded-full px-4 py-2 text-xs font-extrabold border cursor-pointer ${
              unreadOnly ? 'bg-[#FCE7F3] text-[#9D174D] border-[#F9A8D4]' : 'bg-white text-[#475569] border-[#E2E8F0]'
            }`}
          >
            {t.notifications.unreadOnly} ({unreadCount})
          </button>
        </div>
        {unreadCount > 0 && (
          <button
            type="button"
            onClick={markAllNotificationsRead}
            className="inline-flex items-center gap-1.5 rounded-full bg-[#DCFCE7] px-4 py-2 text-xs font-extrabold text-[#166534] cursor-pointer"
          >
            <CheckCheck className="h-4 w-4" />
            <span>{t.notifications.markAllRead}</span>
          </button>
        )}
      </div>

      {visible.length === 0 ? (
        <div className="fw-card p-8 text-center text-sm text-[#64748B]">{t.notifications.noAlerts}</div>
      ) : (
        <div className="space-y-3">
          {visible.map((n) => (
            <div
              key={n.id}
              className={`fw-card p-4 flex flex-wrap items-center justify-between gap-3 transition ${
                n.read ? 'opacity-75' : 'border-[#FDE68A] bg-[#FEF3C7]/25'
              }`}
            >
              <div
                onClick={() => {
                  markNotificationRead(n.id);
                  navigate(n.route);
                }}
                className="flex items-start gap-3 cursor-pointer flex-1"
              >
                <div className={`mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-2xl ${n.read ? 'bg-[#F1F5F9]' : 'bg-[#FEF3C7]'}`}>
                  <Bell className={`h-4 w-4 ${n.read ? 'text-[#64748B]' : 'text-[#D97706]'}`} />
                </div>
                <div>
                  <h3 className="font-extrabold text-sm text-[#1E293B]">{n.title}</h3>
                  <p className="text-xs sm:text-sm text-[#475569]">{n.body}</p>
                </div>
              </div>
              <div className="flex items-center gap-2">
                <span className={`rounded-full px-2.5 py-0.5 text-[11px] font-bold ${n.read ? 'bg-[#F1F5F9] text-[#64748B]' : 'bg-[#FCE7F3] text-[#9D174D]'}`}>
                  {n.read ? t.notifications.read : t.notifications.unread}
                </span>
                {!n.read && (
                  <button
                    type="button"
                    onClick={() => markNotificationRead(n.id)}
                    className="rounded-xl bg-white px-3 py-1 text-xs font-bold text-[#166534] border border-[#E2E8F0] cursor-pointer"
                  >
                    {t.common.confirm}
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </PageShell>
  );
};
