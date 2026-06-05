import api from "./authApi";

// ================= TYPES ================= //

export interface Notification {
  id: number;
  title: string;
  message: string;
  action_type: string;
  entity_type: string;
  entity_id: string;
  is_read: boolean;
  created_at: string;
}

// ================= GET NOTIFICATIONS ================= //

export const getNotificationsApi = async (params?: {
  skip?: number;
  limit?: number;
  unread_only?: boolean;
}): Promise<Notification[]> => {
  try {
    const res = await api.get("/api/notifications", { params });
    return res.data;
  } catch (error) {
    const err = error as { response?: { data?: string } };
    throw err.response?.data || "Failed to fetch notifications";
  }
};

// ================= GET UNREAD COUNT ================= //

export const getUnreadCountApi = async (): Promise<{ unread_count: number }> => {
  try {
    const res = await api.get("/api/notifications/unread-count");
    return res.data;
  } catch (error) {
    const err = error as { response?: { data?: string } };
    throw err.response?.data || "Failed to fetch unread count";
  }
};

// ================= MARK AS READ ================= //

export const markAsReadApi = async (notificationId: number): Promise<void> => {
  try {
    await api.patch(`/api/notifications/${notificationId}/read`);
  } catch (error) {
    const err = error as { response?: { data?: string } };
    throw err.response?.data || "Failed to mark notification as read";
  }
};

// ================= MARK ALL AS READ ================= //

export const markAllAsReadApi = async (): Promise<void> => {
  try {
    await api.patch("/api/notifications/read-all");
  } catch (error) {
    const err = error as { response?: { data?: string } };
    throw err.response?.data || "Failed to mark all notifications as read";
  }
};

// ================= DELETE NOTIFICATION ================= //

export const deleteNotificationApi = async (notificationId: number): Promise<void> => {
  try {
    await api.delete(`/api/notifications/${notificationId}`);
  } catch (error) {
    const err = error as { response?: { data?: string } };
    throw err.response?.data || "Failed to delete notification";
  }
};