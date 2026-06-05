import { useEffect, useRef } from "react";
import { useDispatch } from "react-redux";
import type { AppDispatch } from "../app/store";
import { fetchComments } from "../features/tickets/ticketsSlice";

const WS_BASE_URL = (import.meta.env.VITE_WS_URL as string) ||
  (import.meta.env.VITE_BASE_URL as string || "http://localhost:8000")
    .replace("http://", "ws://")
    .replace("https://", "wss://");

export const useCommentSocket = (
  ticketId: string | undefined,
  onReactionUpdate?: (commentId: string) => void
) => {
  const dispatch = useDispatch<AppDispatch>();
  const wsRef = useRef<WebSocket | null>(null);
  const reconnectTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const isMounted = useRef(true);

  const connect = () => {
    if (!isMounted.current || !ticketId) return;

    const token = localStorage.getItem("access_token");
    if (!token) return;

    // Each ticket gets its own channel: ticket_{id}
    const ws = new WebSocket(
      `${WS_BASE_URL}/api/ws/ticket_${ticketId}?token=${token}`
    );
    wsRef.current = ws;

    ws.onopen = () => {
    };

    ws.onmessage = (event) => {
      try {
        const data = JSON.parse(event.data);
        const currentUserId = localStorage.getItem("user_id");

        switch (data.event) {
          case "comment_created":
          case "comment_updated":
          case "comment_deleted":
            // Skip if current user triggered this event
            // (their Redux state is already updated optimistically)
            if (data.data?.user_id && data.data.user_id === currentUserId) break;
            dispatch(fetchComments(ticketId));
            break;
          case "reaction_added":
          case "reaction_removed":
            // notify the reactions hook to re-fetch this specific comment
            if (data.data?.comment_id) {
              onReactionUpdate?.(data.data.comment_id);
            }
            break;
        }
      } catch (err) {
        console.error("Comment WS parse error:", err);
      }
    };

    ws.onerror = (err) => {
      console.error("Comment WebSocket error:", err);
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
  }, [ticketId]); // reconnect if ticketId changes
};