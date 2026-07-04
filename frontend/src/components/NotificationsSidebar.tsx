import React from "react";
import {
  Bell,
  CheckCircle,
  XCircle,
  Clock,
  Megaphone,
  BellOff,
  Check,
} from "lucide-react";
import {
  useNotifications,
  useMarkNotificationRead,
  useMarkAllNotificationsRead,
} from "@/hooks/useNotifications";
import { timeAgo } from "@/lib/utils";
import type { NotificationType } from "@/types";

const NOTIF_ICONS: Record<NotificationType, React.ReactNode> = {
  LOAN_APPROVED: <CheckCircle className="w-4 h-4 text-emerald-500" />,
  LOAN_REJECTED: <XCircle className="w-4 h-4 text-red-500" />,
  REMINDER: <Clock className="w-4 h-4 text-yellow-500" />,
  ANNOUNCEMENT: <Megaphone className="w-4 h-4 text-blue-500" />,
};

const NOTIF_COLORS: Record<NotificationType, string> = {
  LOAN_APPROVED: "bg-emerald-50 border-emerald-200",
  LOAN_REJECTED: "bg-red-50 border-red-200",
  REMINDER: "bg-yellow-50 border-yellow-200",
  ANNOUNCEMENT: "bg-blue-50 border-blue-200",
};

export default function NotificationsSidebar() {
  const { data: notifications, isLoading } = useNotifications();
  const markRead = useMarkNotificationRead();
  const markAll = useMarkAllNotificationsRead();

  const unreadCount = notifications?.filter((n) => !n.isRead).length ?? 0;

  return (
    <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
      {/* Header */}
      <div className="bg-navy-900 px-4 py-3 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <Bell className="w-4 h-4 text-yellow-400" />
          <h3 className="text-white font-semibold text-sm">Notifikasi</h3>
          {unreadCount > 0 && (
            <span className="bg-yellow-400 text-navy-900 text-xs font-bold px-1.5 py-0.5 rounded-full">
              {unreadCount}
            </span>
          )}
        </div>
        {unreadCount > 0 && (
          <button
            onClick={() => markAll.mutate()}
            className="flex items-center gap-1 text-blue-200 hover:text-white text-xs transition-colors"
          >
            <Check className="w-3 h-3" />
            Tandai Semua
          </button>
        )}
      </div>

      {/* Content */}
      <div className="divide-y divide-gray-50 max-h-96 overflow-y-auto">
        {isLoading ? (
          <div className="px-4 py-6 space-y-3">
            {[...Array(3)].map((_, i) => (
              <div key={i} className="animate-pulse flex gap-3">
                <div className="w-8 h-8 bg-gray-200 rounded-full flex-shrink-0" />
                <div className="flex-1 space-y-2">
                  <div className="h-3 bg-gray-200 rounded w-full" />
                  <div className="h-3 bg-gray-200 rounded w-2/3" />
                </div>
              </div>
            ))}
          </div>
        ) : !notifications || notifications.length === 0 ? (
          <div className="px-4 py-8 text-center">
            <BellOff className="w-8 h-8 text-gray-300 mx-auto mb-2" />
            <p className="text-gray-400 text-sm">Tidak ada notifikasi</p>
          </div>
        ) : (
          notifications.map((notif) => (
            <div
              key={notif.id}
              className={`px-4 py-3 hover:bg-gray-50 transition-colors cursor-pointer ${
                !notif.isRead ? "bg-yellow-50/50" : ""
              }`}
              onClick={() => {
                if (!notif.isRead) markRead.mutate(notif.id);
              }}
            >
              <div className="flex gap-3">
                <div
                  className={`w-8 h-8 rounded-full border flex items-center justify-center flex-shrink-0 ${
                    NOTIF_COLORS[notif.type as NotificationType] ??
                    "bg-gray-100 border-gray-200"
                  }`}
                >
                  {NOTIF_ICONS[notif.type as NotificationType] ?? (
                    <Bell className="w-4 h-4 text-gray-500" />
                  )}
                </div>
                <div className="flex-1 min-w-0">
                  <p
                    className={`text-xs leading-relaxed ${
                      !notif.isRead
                        ? "text-gray-900 font-medium"
                        : "text-gray-600"
                    }`}
                  >
                    {notif.message}
                  </p>
                  <p className="text-gray-400 text-xs mt-1">
                    {timeAgo(notif.createdAt)}
                  </p>
                </div>
                {!notif.isRead && (
                  <div className="w-2 h-2 rounded-full bg-yellow-400 flex-shrink-0 mt-1" />
                )}
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}
