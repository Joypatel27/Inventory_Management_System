import React from "react";
import { useDroppable } from "@dnd-kit/core";
import StatusClosed from "../../../assets/StatusClosed.svg";
import StatusConflict from "../../../assets/StatusConflict.svg";
import StatusOpen from "../../../assets/StatusOpen.svg";
import StatusProgress from "../../../assets/StatusProgress.svg";
import StatusSolved from "../../../assets/StatusSolved.svg";
import StatusReopen from "../../../assets/StatusReopen.svg";
import TicketCard from "./TicketCard";
import type { Ticket, TicketStatus } from "../types/ticket";

interface Props {
  title: string;
  status: TicketStatus;
  tickets: Ticket[];
}

const statusIcons: Record<TicketStatus, React.ReactNode> = {
  open: <img src={StatusOpen} className="h-full w-full" alt="Open" />,
  in_progress: (
    <img src={StatusProgress} className="h-full w-full" alt="In Progress" />
  ),
  solved: <img src={StatusSolved} className="h-full w-full" alt="Solved" />,
  closed: <img src={StatusClosed} className="h-full w-full" alt="Closed" />,
  conflict: (
    <img src={StatusConflict} className="h-full w-full" alt="Conflict" />
  ),
  reopen: <img src={StatusReopen} className="h-full w-full" alt="Reopen" />,
};

const statusBadgeStyles: Record<TicketStatus, string> = {
  open: "bg-blue-50 text-blue-500",
  in_progress: "bg-orange-50 text-orange-500",
  solved: "bg-green-50 text-green-500",
  closed: "bg-gray-100 text-gray-500",
  conflict: "bg-red-50 text-red-500",
  reopen: "bg-lime-500/10 text-lime-500",
};

const TicketColumn: React.FC<Props> = ({ title, status, tickets }) => {
  const filteredTickets = tickets.filter((ticket) => ticket.status === status);
  const { setNodeRef, isOver } = useDroppable({ id: status });

  return (
    <section
      className={`flex h-full min-h-[380px] w-[280px] min-w-[280px] shrink-0 flex-col rounded-2xl border bg-white p-3 shadow-sm transition-all ${
        isOver ? "border-blue-200 bg-blue-50/40" : "border-slate-200"
      }`}
    >
      <div className="mb-3 flex-shrink-0">
        <div
          className={`inline-flex items-center gap-2 rounded-md px-3 py-1 text-sm font-medium ${statusBadgeStyles[status]}`}
        >
          <span className="h-4 w-4 p-[0.5px]">{statusIcons[status]}</span>
          {title}
        </div>
      </div>

      <div
        ref={setNodeRef}
        className={`styled-scrollbar flex min-h-0 flex-1 flex-col overflow-y-auto pr-1 ${
          filteredTickets.length === 0 ? "" : "gap-3"
        }`}
      >
        {filteredTickets.length === 0 ? (
          <div className="flex min-h-[140px] flex-1 items-center justify-center rounded-xl border border-dashed border-slate-200 bg-slate-50 px-4 py-6 text-center">
            <p className="text-xs font-medium text-slate-400">No tickets</p>
          </div>
        ) : (
          filteredTickets.map((ticket) => (
            <TicketCard key={ticket.id} ticket={ticket} />
          ))
        )}
      </div>
    </section>
  );
};

export default TicketColumn;
