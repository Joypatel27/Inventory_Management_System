import { useEffect, useRef } from "react";
import { useDispatch } from "react-redux";
import type { AppDispatch } from "../app/store";
import { fetchTickets } from "../features/tickets/ticketsSlice";
import type { TicketFetchParams } from "../services/ticketApi";

const WS_BASE_URL = import.meta.env.VITE_WS_URL as string || 
  (import.meta.env.VITE_BASE_URL as string || "http://localhost:8000")
    .replace("http://", "ws://")
    .replace("https://", "wss://");

export const useTicketSocket = (params?: TicketFetchParams) => {
  const dispatch = useDispatch<AppDispatch>();
  const wsRef = useRef<WebSocket | null>(null);
  const reconnectTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const isMounted = useRef(true);
  // Keep a ref to always have latest params in the WS onmessage closure
  const paramsRef = useRef(params);

  const connect = () => {
    if (!isMounted.current) return;

    const token = localStorage.getItem("access_token");
    if (!token) return;

    const ws = new WebSocket(`${WS_BASE_URL}/api/ws/tickets?token=${token}`);
    wsRef.current = ws;

    ws.onopen = () => {
    };

    ws.onmessage = (event) => {
      try {
        const data = JSON.parse(event.data);

        switch (data.event) {
          case "ticket_created":
          case "ticket_updated":
          case "ticket_status_updated":
          case "ticket_deleted":
            // Re-fetch tickets with current filters to stay in sync
            // Use paramsRef to get the latest params (avoids stale closure)
            dispatch(fetchTickets(paramsRef.current));
            break;
        }
      } catch (err) {
        console.error("WS parse error:", err);
      }
    };

    ws.onerror = (err) => {
      console.error("Ticket WebSocket error:", err);
    };

    ws.onclose = () => {
      if (isMounted.current) {
        reconnectTimer.current = setTimeout(connect, 3000);
      }
    };
  };

  // Update paramsRef whenever params change so onmessage always uses latest filters
  useEffect(() => {
    paramsRef.current = params;
  });

  useEffect(() => {
    isMounted.current = true;
    connect();

    return () => {
      isMounted.current = false;
      if (reconnectTimer.current) clearTimeout(reconnectTimer.current);
      if (wsRef.current) {
        wsRef.current.onclose = null; // prevent reconnect on unmount
        wsRef.current.close();
      }
    };
  }, []); // connect once on mount
};