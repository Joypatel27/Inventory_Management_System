import { useEffect, useRef } from "react";
import { useDispatch } from "react-redux";
import type { AppDispatch } from "../app/store";
import { wsNotificationReceived, fetchUnreadCount } from "../features/notifications/notificationSlice";

const WS_BASE_URL =
  (import.meta.env.VITE_WS_URL as string) ||
  (import.meta.env.VITE_BASE_URL as string || "http://localhost:8000")
    .replace("http://", "ws://")
    .replace("https://", "wss://");

export const useNotificationSocket = () => {
  const dispatch = useDispatch<AppDispatch>();
  const wsRef = useRef<WebSocket | null>(null);
  const reconnectTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const isMounted = useRef(true);

  const connect = () => {
    if (!isMounted.current) return;

    const token = localStorage.getItem("access_token");
    const userId = localStorage.getItem("user_id");
    if (!token || !userId) return;

    const ws = new WebSocket(
      `${WS_BASE_URL}/api/ws/notifications_${userId}?token=${token}`
    );
    wsRef.current = ws;

    ws.onopen = () => {
    };

    ws.onmessage = (event) => {
      try {
        const data = JSON.parse(event.data);

        // Backend sends notification object directly (no event wrapper)
        if (data.id && data.title) {
          dispatch(wsNotificationReceived(data));
        }

        // Refresh unread count on any notification event
        dispatch(fetchUnreadCount());
      } catch (err) {
        console.error("Notification WS parse error:", err);
      }
    };

    ws.onerror = (err) => {
      console.error("Notification WebSocket error:", err);
    };

    ws.onclose = () => {
      if (isMounted.current) {
        reconnectTimer.current = setTimeout(connect, 3000);
      }
    };
  };

  useEffect(() => {
    isMounted.current = true;
    connect();

    return () => {
      isMounted.current = false;
      if (reconnectTimer.current) clearTimeout(reconnectTimer.current);
      if (wsRef.current) {
        wsRef.current.onclose = null;
        wsRef.current.close();
      }
    };
  }, []);
};