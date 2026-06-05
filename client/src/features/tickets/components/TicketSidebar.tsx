import React, { useState, useRef, useEffect } from "react";
import { ChevronDown } from "lucide-react";
import type { Ticket, TicketStatus } from "../types/ticket";
import { useDispatch } from "react-redux";
import type { AppDispatch } from "../../../app/store";
import { updateTicketStatus } from "../ticketsSlice";
import StatusOpen from "../../../assets/StatusOpen.svg";
import StatusProgress from "../../../assets/StatusProgress.svg";
import StatusSolved from "../../../assets/StatusSolved.svg";
import StatusClosed from "../../../assets/StatusClosed.svg";
import StatusConflict from "../../../assets/StatusConflict.svg";
import StatusReopen from "../../../assets/StatusReopen.svg";

interface Props {
  ticket: Ticket;
  statStyle: { color: string; bg: string; border: string };
  statusIcon: string;
}

const statusConfig: Record<
  TicketStatus,
  { label: string; icon: string; bg: string; text: string }
> = {
  open: {
    label: "Open",
    icon: StatusOpen,
    bg: "bg-blue-50",
    text: "text-blue-500",
  },
  in_progress: {
    label: "In Progress",
    icon: StatusProgress,
    bg: "bg-orange-50",
    text: "text-orange-500",
  },
  solved: {
    label: "Solved",
    icon: StatusSolved,
    bg: "bg-green-50",
    text: "text-green-500",
  },
  closed: {
    label: "Closed",
    icon: StatusClosed,
    bg: "bg-gray-100",
    text: "text-gray-500",
  },
  conflict: {
    label: "Conflict",
    icon: StatusConflict,
    bg: "bg-red-50",
    text: "text-red-500",
  },
  reopen: {
    label: "Reopen",
    icon: StatusReopen,
    bg: "bg-lime-500/10",
    text: "text-lime-500",
  },
};

const getInitials = (name?: string) => {
  if (!name) return "U";
  return name
    .split(" ")
    .map((n) => n[0])
    .join("")
    .toUpperCase()
    .substring(0, 2);
};

const TicketSidebar: React.FC<Props> = ({ ticket, statStyle }) => {
  const dispatch = useDispatch<AppDispatch>();
  const [open, setOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);

  const handleSelect = (status: TicketStatus) => {
    dispatch(updateTicketStatus({ id: ticket.id as string, status }));
    setOpen(false);
  };

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (!dropdownRef.current?.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const current = statusConfig[ticket.status];

  return (
    <>
      {/* Control Panel */}
      <div className="bg-white border border-gray-100 rounded-lg p-3 shadow-sm border-opacity-70">
        <h3 className="text-[11px] font-medium text-[#1e293b] mb-2.5">
          Control Panel
        </h3>

        <div className="relative" ref={dropdownRef}>
          {/* Selected */}
          <button
            onClick={() => setOpen(!open)}
            className={`w-full flex items-center justify-between border ${statStyle.border} ${statStyle.bg} ${statStyle.color} px-2.5 py-1.5 rounded-md text-[11px] font-medium`}
          >
            <div className="flex items-center gap-1.5">
              <img src={current.icon} className="w-3 h-3" />
              <span>{current.label}</span>
            </div>
            <ChevronDown className="w-3 h-3" />
          </button>

          {/* Dropdown */}
          {open && (
            <div className="absolute mt-1 w-full bg-white border border-gray-200 rounded-md shadow-lg z-50 overflow-hidden">
              {Object.entries(statusConfig).map(([key, item]) => (
                <button
                  key={key}
                  onClick={() => handleSelect(key as TicketStatus)}
                  className={`w-full flex items-center gap-2 px-3 py-2 text-[12px] font-medium hover:bg-gray-50 ${item.bg} ${item.text}`}
                >
                  <img src={item.icon} className="w-4 h-4" />
                  {item.label}
                </button>
              ))}
            </div>
          )}
        </div>
      </div>
      <div className="bg-white border border-gray-100 rounded-lg p-3 shadow-sm border-opacity-70">
        <h3 className="text-[11px] font-medium text-[#1e293b] mb-2.5">
          Case handler
        </h3>
        <div className="flex items-center gap-2.5">
          <div className="w-7 h-7 rounded-full bg-[#1e3a8a] text-white flex items-center justify-center text-xs font-semibold">
            {getInitials((ticket.assignedTo as string) || "Unassigned")}
          </div>
          <div>
            <p className="text-[12px] font-semibold text-[#1e293b]">
              {ticket.assignedTo || "Unassigned"}
            </p>
            <p className="text-[10px] text-gray-500">Support Engineer</p>
          </div>
        </div>
      </div>
    </>
  );
};

export default TicketSidebar;
