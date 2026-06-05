import React from "react";
import type { Ticket } from "../types/ticket";
import { Flag, Calendar } from "lucide-react";
import { useDispatch } from "react-redux";
import type { AppDispatch } from "../../../app/store";
import { fetchAttachments, fetchTicketById } from "../ticketsSlice";
import { useDraggable } from "@dnd-kit/core";

interface Props {
  ticket: Ticket;
}

const priorityConfig = {
  low: "bg-green-50 border-green-200 text-green-600",
  medium: "bg-yellow-50 border-yellow-200 text-yellow-600",
  high: "bg-orange-50 border-orange-200 text-orange-600",
  critical: "bg-red-50 border-red-200 text-red-600",
};

const TicketCard: React.FC<Props> = ({ ticket }) => {
  const dispatch = useDispatch<AppDispatch>();
  const ticketId = ticket.id;
  const ticketDisplayId = ticket.displayId || ticket.id;
  const priorityStyle =
    priorityConfig[ticket.priority as keyof typeof priorityConfig] ||
    priorityConfig.low;
  const { attributes, listeners, setNodeRef, transform, isDragging } =
    useDraggable({
      id: ticketId as string,
    });

  return (
    <div
      ref={setNodeRef}
      {...listeners}
      {...attributes}
      style={{
        transform: transform
          ? `translate3d(${transform.x}px, ${transform.y}px, 0)`
          : undefined,
        opacity: isDragging ? 0.3 : 1,
      }}
      onClick={() => {
        const ticketId = ticket.id;
        if (ticketId) {
          dispatch(fetchTicketById(ticketId as string));
          dispatch(fetchAttachments(ticketId));
        }
      }}
      className={`w-full cursor-pointer rounded-xl border border-gray-200 bg-white p-2 shadow-sm transition-shadow hover:shadow-md ${
        isDragging ? "border-dashed border-gray-400" : ""
      }`}
    >
      <p className="text-xs text-gray-400 font-medium mb-1">#{ticketDisplayId}</p>

      <h3 className="text-[13px] font-semibold text-gray-800 mb-2 leading-snug">
        {ticket.title}
      </h3>

      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-2 shrink-0 overflow-hidden">
          <div className="w-5 h-5 rounded-full overflow-hidden bg-gray-200 shrink-0">
            <img
              src="https://ui-avatars.com/api/?name=User&background=random"
              alt="Avatar"
              className="w-full h-full object-cover"
            />
          </div>

          <div className="flex items-center gap-1 px-2 py-[3px] border border-gray-200 rounded-md bg-gray-50 text-gray-600 text-xs whitespace-nowrap">
            <Calendar className="w-3.5 h-3.5 text-gray-400 shrink-0" />
            <span className="truncate">{ticket.date}</span>
          </div>
        </div>

        <div
          className={`flex items-center gap-1 px-2 py-[3px] border rounded-md text-xs font-medium shrink-0 whitespace-nowrap ${priorityStyle}`}
        >
          <Flag className="w-3.5 h-3.5 fill-current shrink-0" />
          <span className="capitalize">{ticket.priority}</span>
        </div>
      </div>
    </div>
  );
};

export const TicketCardDragOverlay: React.FC<Props> = ({ ticket }) => {
  const ticketId = ticket.id;
  const priorityStyle =
    priorityConfig[ticket.priority as keyof typeof priorityConfig] ||
    priorityConfig.low;

  return (
    <div className="w-full cursor-grab active:cursor-grabbing rounded-lg border border-gray-200 bg-white p-3 shadow-2xl transition-shadow opacity-70 scale-105 ">
      <p className="text-xs text-gray-400 font-medium mb-1">#{ticket.displayId || ticket.id}</p>

      <h3 className="text-[13.5px] font-semibold text-gray-800 mb-2 leading-snug">
        {ticket.title}
      </h3>

      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-2 shrink-0 overflow-hidden">
          <div className="w-5 h-5 rounded-full overflow-hidden bg-gray-200 shrink-0">
            <img
              src="https://ui-avatars.com/api/?name=User&background=random"
              alt="Avatar"
              className="w-full h-full object-cover"
            />
          </div>

          <div className="flex items-center gap-1 px-2 py-[3px] border border-gray-200 rounded-md bg-gray-50 text-gray-600 text-xs whitespace-nowrap">
            <Calendar className="w-3.5 h-3.5 text-gray-400 shrink-0" />
            <span className="truncate">{ticket.date}</span>
          </div>
        </div>

        <div
          className={`flex items-center gap-1 px-2 py-[3px] border rounded-md text-xs font-medium shrink-0 whitespace-nowrap ${priorityStyle}`}
        >
          <Flag className="w-3.5 h-3.5 fill-current shrink-0" />
          <span className="capitalize">{ticket.priority}</span>
        </div>
      </div>
    </div>
  );
};

export default TicketCard;
