import { useEffect } from "react";
import { X } from "lucide-react";
import { useDispatch, useSelector } from "react-redux";
import type { AppDispatch, RootState } from "../../app/store";
import {
  fetchNotifications,
  markNotificationAsRead,
  markAllNotificationsAsRead,
  deleteNotification,
} from "../../features/notifications/notificationSlice";

interface Props {
  onClose: () => void;
}

const timeAgo = (dateStr: string) => {
  const diff = Math.floor((Date.now() - new Date(dateStr).getTime()) / 1000);
  if (diff < 60) return "Just now";
  if (diff < 3600) return `${Math.floor(diff / 60)} min ago`;
  if (diff < 86400) return `${Math.floor(diff / 3600)} hours ago`;
  if (diff < 172800) return "Yesterday";
  return new Date(dateStr).toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
  });
};

const getInitials = (title: string) => {
  return title
    .split(" ")
    .slice(0, 2)
    .map((w) => w[0])
    .join("")
    .toUpperCase();
};

export default function NotificationPanel({ onClose }: Props) {
  const dispatch = useDispatch<AppDispatch>();
  const { notifications, loading } = useSelector(
    (state: RootState) => state.notifications
  );

  useEffect(() => {
    dispatch(fetchNotifications({ limit: 20 }));
  }, [dispatch]);

  const handleMarkAsRead = (id: number) => {
    dispatch(markNotificationAsRead(id));
  };

  const handleMarkAllAsRead = () => {
    dispatch(markAllNotificationsAsRead());
  };

  const handleRemove = (id: number) => {
    dispatch(deleteNotification(id));
  };

  return (
    <div className="w-[528px] bg-white rounded-2xl shadow-2xl overflow-hidden border border-gray-200">
      {/* HEADER */}
      <div className="flex items-center justify-between px-4 py-4 border-b border-gray-200">
        <h2 className="text-[18px] font-semibold text-gray-800">
          Notifications
        </h2>
        <div className="flex items-center gap-3">
          <button
            onClick={handleMarkAllAsRead}
            className="text-xs text-blue-500 hover:underline"
          >
            Mark all as read
          </button>
          <button
            onClick={onClose}
            className="text-gray-400 hover:text-gray-600 transition-colors"
          >
            <X size={18} />
          </button>
        </div>
      </div>

      {/* LIST */}
      <div className="p-4 flex flex-col gap-[10px] max-h-[400px] overflow-y-auto">
        {loading ? (
          <div className="flex flex-col gap-3">
            {[...Array(3)].map((_, i) => (
              <div key={i} className="h-16 bg-gray-100 rounded-xl animate-pulse" />
            ))}
          </div>
        ) : notifications.length === 0 ? (
          <p className="text-sm text-gray-400 text-center py-8">
            No notifications yet
          </p>
        ) : (
          notifications.map((notification) => (
            <div
              key={notification.id}
              className={`flex items-start gap-3 px-3 py-3 rounded-xl relative ${
                !notification.is_read ? "bg-blue-50" : "bg-white"
              }`}
            >
              {/* AVATAR */}
              <div className="w-9 h-9 rounded-full flex items-center justify-center text-white text-sm shrink-0 mt-0.5 bg-blue-900">
                {getInitials(notification.title)}
              </div>

              {/* CONTENT */}
              <div
                className="flex-1 min-w-0 cursor-pointer"
                onClick={() =>
                  !notification.is_read && handleMarkAsRead(notification.id)
                }
              >
                <p className="text-sm font-medium text-gray-800">
                  {notification.title}
                </p>
                <p className="text-sm text-gray-600 leading-snug">
                  {notification.message}
                </p>
                <p className="text-xs text-gray-400 mt-1">
                  {timeAgo(notification.created_at)}
                </p>
              </div>

              {/* UNREAD DOT */}
              {!notification.is_read && (
                <span className="w-2 h-2 rounded-full bg-blue-500 shrink-0 mt-2" />
              )}

              {/* CLOSE / MARK READ */}
              <button
                onClick={() => handleRemove(notification.id)}
                className="text-gray-300 hover:text-gray-500 transition-colors mt-0.5 shrink-0"
              >
                <X size={15} />
              </button>
            </div>
          ))
        )}
      </div>
    </div>
  );
}
