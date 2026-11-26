import React from 'react';
import { Bell, CheckCheck, PackagePlus, RefreshCw, Truck, X } from 'lucide-react';
import type { AppNotification } from '../types.ts';
import { formatRelativeTime } from '../utils/formatters.ts';

interface NotificationDrawerProps {
  open: boolean;
  notifications: AppNotification[];
  currentUserId: string;
  onClose: () => void;
  onMarkAllRead: () => void;
  onSelectNotification: (notif: AppNotification) => void;
}

export const NotificationDrawer: React.FC<NotificationDrawerProps> = ({
  open,
  notifications,
  currentUserId,
  onClose,
  onMarkAllRead,
  onSelectNotification,
}) => {
  if (!open) return null;

  const unreadCount = notifications.filter((n) => !n.readBy.includes(currentUserId)).length;

  return (
    <div className="fixed inset-0 z-50 flex justify-end bg-[#061428]/50 backdrop-blur-xs">
      <div
        className="fixed inset-0"
        onClick={onClose}
        aria-hidden="true"
      />
      <aside
        role="dialog"
        aria-label="Notificações"
        className="relative z-10 w-full max-w-md bg-white h-full shadow-2xl flex flex-col border-l border-slate-200"
      >
        <div className="px-5 py-4 border-b border-slate-200 flex items-center justify-between gap-3">
          <div className="flex items-center gap-2.5 min-w-0">
            <div className="w-9 h-9 rounded-xl bg-[#E8F4FF] text-[#09449C] flex items-center justify-center shrink-0">
              <Bell className="w-5 h-5" />
            </div>
            <div className="min-w-0">
              <h2 className="text-base font-bold text-[#0B1B36] leading-tight">
                Notificações
              </h2>
              <p className="text-xs text-slate-500">
                {unreadCount > 0
                  ? `${unreadCount} não ${unreadCount === 1 ? 'lida' : 'lidas'}`
                  : 'Tudo atualizado'}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-1.5 shrink-0">
            {unreadCount > 0 && (
              <button
                type="button"
                onClick={onMarkAllRead}
                className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-semibold text-[#09449C] hover:bg-[#E8F4FF] rounded-lg transition-colors min-h-[40px]"
              >
                <CheckCheck className="w-4 h-4" />
                <span className="whitespace-nowrap">Marcar lidas</span>
              </button>
            )}
            <button
              type="button"
              onClick={onClose}
              aria-label="Fechar notificações"
              className="w-10 h-10 rounded-lg text-slate-500 hover:bg-slate-100 flex items-center justify-center"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        <div className="flex-1 overflow-y-auto divide-y divide-slate-100">
          {notifications.length === 0 ? (
            <div className="p-10 text-center text-sm text-slate-500">
              Nenhuma notificação registrada até o momento.
            </div>
          ) : (
            notifications.map((n) => {
              const isUnread = !n.readBy.includes(currentUserId);
              return (
                <button
                  key={n.id}
                  type="button"
                  onClick={() => onSelectNotification(n)}
                  className={`w-full text-left px-5 py-4 flex items-start gap-3.5 transition-colors hover:bg-slate-50 ${
                    isUnread ? 'bg-[#F5FAFF]' : 'bg-white'
                  }`}
                >
                  <div
                    className={`w-9 h-9 rounded-xl flex items-center justify-center shrink-0 mt-0.5 ${
                      n.type === 'new_order'
                        ? 'bg-[#E8F4FF] text-[#09449C]'
                        : n.type === 'assigned'
                        ? 'bg-[#FFF4E5] text-[#B45309]'
                        : 'bg-[#EAF8EE] text-[#15803D]'
                    }`}
                  >
                    {n.type === 'new_order' ? (
                      <PackagePlus className="w-4 h-4" />
                    ) : n.type === 'assigned' ? (
                      <Truck className="w-4 h-4" />
                    ) : (
                      <RefreshCw className="w-4 h-4" />
                    )}
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center justify-between gap-2">
                      <span
                        className={`text-sm truncate ${
                          isUnread ? 'font-bold text-[#0B1B36]' : 'font-semibold text-slate-700'
                        }`}
                      >
                        {n.title}
                      </span>
                      <span className="text-xs text-slate-400 whitespace-nowrap shrink-0 tabular-nums">
                        {formatRelativeTime(n.createdAt)}
                      </span>
                    </div>
                    <p className="text-xs text-slate-600 mt-1 leading-relaxed">
                      {n.message}
                    </p>
                  </div>
                </button>
              );
            })
          )}
        </div>
      </aside>
    </div>
  );
};
