import React from "react";
import { Ticket, RefreshCw, CircleDashed, CheckCircle2, Ticket as TicketIcon, AlertCircle } from "lucide-react";
import type { TicketItem } from "../../../services/userApi";

interface TicketsCreatedProps {
  tickets?: TicketItem[];
}

const getStatusConfig = (status: string) => {
  const s = status?.toLowerCase() || "";
  if (s === "in_progress" || s === "in progress") {
    return {
      statusText: "In Progress",
      statusIcon: RefreshCw,
      statusColor: "text-orange-500 bg-orange-50",
      borderColor: "border-l-orange-500",
    };
  }
  if (s === "open") {
    return {
      statusText: "Open",
      statusIcon: CircleDashed,
      statusColor: "text-blue-500 bg-blue-50",
      borderColor: "border-l-blue-500",
    };
  }
  if (s === "solved" || s === "resolved") {
    return {
      statusText: "Solved",
      statusIcon: CheckCircle2,
      statusColor: "text-green-500 bg-green-50",
      borderColor: "border-l-green-500",
    };
  }
  if (s === "closed") {
    return {
      statusText: "Closed",
      statusIcon: TicketIcon,
      statusColor: "text-gray-600 bg-gray-100",
      borderColor: "border-l-gray-400",
    };
  }
  if (s === "conflict") {
    return {
      statusText: "Conflict",
      statusIcon: AlertCircle,
      statusColor: "text-red-500 bg-red-50",
      borderColor: "border-l-red-500",
    };
  }
  return {
    statusText: status || "Unknown",
    statusIcon: CircleDashed,
    statusColor: "text-gray-500 bg-gray-100",
    borderColor: "border-l-gray-300",
  };
};

const formatDate = (dateStr: string) => {
  if (!dateStr) return "";
  try {
    const date = new Date(dateStr);
    return date.toLocaleDateString("en-GB", { day: "2-digit", month: "short", year: "numeric" });
  } catch {
    return dateStr;
  }
};

const TicketsCreated = ({ tickets = [] }: TicketsCreatedProps) => {
  return (
    <div className="bg-white border border-gray-200 rounded-xl shadow-sm p-0 w-full mb-6">
      <div className="flex items-center gap-2 p-2 border-b border-gray-100">
        <Ticket className="w-5 h-5 text-blue-500" strokeWidth={2} />
        <h2 className="text-[15px] font-medium text-gray-800">Tickets created</h2>
      </div>
      <style>{`
        .custom-scrollbar::-webkit-scrollbar {
          width: 6px;
        }
        .custom-scrollbar::-webkit-scrollbar-track {
          background: transparent;
        }
        .custom-scrollbar::-webkit-scrollbar-thumb {
          background: #cbd5e1;
          border-radius: 3px;
        }
        .custom-scrollbar::-webkit-scrollbar-thumb:hover {
          background: #94a3b8;
        }
      `}</style>
      
      <div className="p-4 flex flex-col gap-[14px] max-h-[530px] overflow-y-auto custom-scrollbar pr-2">
        {tickets.length === 0 ? (
          <div className="text-center text-gray-400 text-[13px] py-4">No tickets created</div>
        ) : (
          tickets.map((ticket, index) => {
            const config = getStatusConfig(ticket.status);
            const StatusIcon = config.statusIcon;
            return (
              <div key={ticket.ticket_id || index} className={`bg-white border border-gray-200 rounded-lg p-4 flex justify-between items-start border-l-[3px] shadow-sm ${config.borderColor}`}>
                <div className="flex flex-col gap-1">
                  <span className="text-[12px] text-gray-600 mb-1">{ticket.display_id || ticket.ticket_id}</span>
                  <h3 className="text-[14px] text-gray-800">{ticket.ticket_title }</h3>
                </div>
                <div className="flex flex-col items-end h-full gap-5">
                  <div className={`flex items-center px-1.5 py-0.5 rounded text-[11px] font-medium ${config.statusColor}`}>
                    <StatusIcon className="w-3 h-3 mr-1" strokeWidth={2.5} />
                    {config.statusText}
                  </div>
                  <div className="text-[11px] text-gray-400">
                    {formatDate(ticket.created_at)}
                  </div>
                </div>
              </div>
            );
          })
        )}
      </div>
    </div>
  );
};

export default TicketsCreated;
