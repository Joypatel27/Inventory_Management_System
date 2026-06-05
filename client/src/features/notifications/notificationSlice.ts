import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import type { PayloadAction } from "@reduxjs/toolkit";
import {
  getNotificationsApi,
  getUnreadCountApi,
  markAsReadApi,
  markAllAsReadApi,
  deleteNotificationApi,
} from "../../services/notificationApi";
import type { Notification } from "../../services/notificationApi";

// ================= STATE ================= //

interface NotificationState {
  notifications: Notification[];
  unreadCount: number;
  loading: boolean;
  error: string | null;
}

const initialState: NotificationState = {
  notifications: [],
  unreadCount: 0,
  loading: false,
  error: null,
};

// ================= THUNKS ================= //

export const fetchNotifications = createAsyncThunk(
  "notifications/fetchAll",
  async (
    params: { skip?: number; limit?: number; unread_only?: boolean } | undefined,
    { rejectWithValue }
  ) => {
    try {
      return await getNotificationsApi(params);
    } catch (error) {
      return rejectWithValue(error);
    }
  }
);

export const fetchUnreadCount = createAsyncThunk(
  "notifications/fetchUnreadCount",
  async (_, { rejectWithValue }) => {
    try {
      return await getUnreadCountApi();
    } catch (error) {
      return rejectWithValue(error);
    }
  }
);

export const markNotificationAsRead = createAsyncThunk(
  "notifications/markAsRead",
  async (notificationId: number, { rejectWithValue }) => {
    try {
      await markAsReadApi(notificationId);
      return notificationId;
    } catch (error) {
      return rejectWithValue(error);
    }
  }
);

export const markAllNotificationsAsRead = createAsyncThunk(
  "notifications/markAllAsRead",
  async (_, { rejectWithValue }) => {
    try {
      await markAllAsReadApi();
    } catch (error) {
      return rejectWithValue(error);
    }
  }
);

export const deleteNotification = createAsyncThunk(
  "notifications/delete",
  async (notificationId: number, { rejectWithValue }) => {
    try {
      // mark as read first, then delete
      await markAsReadApi(notificationId).catch(() => {});
      await deleteNotificationApi(notificationId);
      return notificationId;
    } catch (error) {
      return rejectWithValue(error);
    }
  }
);

// ================= SLICE ================= //

const notificationSlice = createSlice({
  name: "notifications",
  initialState,
  reducers: {
    // Called by WebSocket when a new notification arrives
    wsNotificationReceived: (state, action: PayloadAction<Notification>) => {
      // Add to top, avoid duplicates
      const exists = state.notifications.find((n) => n.id === action.payload.id);
      if (!exists) {
        state.notifications.unshift(action.payload);
        state.unreadCount += 1;
      }
    },
    resetNotifications: () => initialState,
  },
  extraReducers: (builder) => {
    // ---- Fetch All ----
    builder
      .addCase(fetchNotifications.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchNotifications.fulfilled, (state, action) => {
        state.loading = false;
        state.notifications = action.payload;
      })
      .addCase(fetchNotifications.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload as string;
      });

    // ---- Unread Count ----
    builder
      .addCase(fetchUnreadCount.fulfilled, (state, action) => {
        state.unreadCount = action.payload.unread_count;
      });

    // ---- Mark As Read ----
    builder
      .addCase(markNotificationAsRead.fulfilled, (state, action) => {
        const notification = state.notifications.find(
          (n) => n.id === action.payload
        );
        if (notification && !notification.is_read) {
          notification.is_read = true;
          state.unreadCount = Math.max(0, state.unreadCount - 1);
        }
      });

    // ---- Mark All As Read ----
    builder
      .addCase(markAllNotificationsAsRead.fulfilled, (state) => {
        state.notifications.forEach((n) => (n.is_read = true));
        state.unreadCount = 0;
      });

    // ---- Delete Notification ----
    builder
      .addCase(deleteNotification.fulfilled, (state, action) => {
        const notification = state.notifications.find((n) => n.id === action.payload);
        if (notification && !notification.is_read) {
          state.unreadCount = Math.max(0, state.unreadCount - 1);
        }
        state.notifications = state.notifications.filter((n) => n.id !== action.payload);
      });
  },
});

export const { wsNotificationReceived, resetNotifications } =
  notificationSlice.actions;
export default notificationSlice.reducer;