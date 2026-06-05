import { useDispatch, useSelector } from "react-redux";
import { useEffect } from "react";
import type { RootState, AppDispatch } from "../../../app/store";
import {
  setSelectedTicket,
  setViewMode,
  deleteTicket,
  fetchAttachments,
} from "../ticketsSlice";
import TicketBasicInfo from "./TicketBasicInfo";
import Comment from "./Comment";
import TicketSidebar from "./TicketSidebar";
import DeleteTicketModal from "./DeleteTicketModal";
import StatusOpen from "../../../assets/StatusOpen.svg";
import StatusProgress from "../../../assets/StatusProgress.svg";
import StatusSolved from "../../../assets/StatusSolved.svg";
import StatusClosed from "../../../assets/StatusClosed.svg";
import StatusConflict from "../../../assets/StatusConflict.svg";
import StatusReopen from "../../../assets/StatusReopen.svg";
import { Maximize2, Trash2, X } from "lucide-react";
import { useState } from "react";

const statusConfig: Record<
  string,
  { color: string; bg: string; border: string }
> = {
  open: { color: "text-blue-500", bg: "bg-blue-50", border: "border-blue-200" },
  in_progress: {
    color: "text-orange-500",
    bg: "bg-orange-50",
    border: "border-orange-200",
  },
  solved: {
    color: "text-green-500",
    bg: "bg-green-50",
    border: "border-green-200",
  },
  closed: {
    color: "text-gray-500",
    bg: "bg-gray-100",
    border: "border-gray-200",
  },
  reopen: {
    color: "text-lime-500",
    bg: "bg-lime-50",
    border: "border-lime-200",
  },
  conflict: {
    color: "text-red-500",
    bg: "bg-red-50",
    border: "border-red-200",
  },
};

const priorityConfig: Record<
  string,
  { color: string; bg: string; border: string }
> = {
  low: {
    color: "text-green-600",
    bg: "bg-green-50",
    border: "border-green-200",
  },
  medium: {
    color: "text-yellow-600",
    bg: "bg-yellow-50",
    border: "border-yellow-200",
  },
  high: {
    color: "text-orange-600",
    bg: "bg-orange-50",
    border: "border-orange-200",
  },
  critical: {
    color: "text-red-600",
    bg: "bg-red-50",
    border: "border-red-200",
  },
};

const statusIcons: Record<string, string> = {
  open: StatusOpen,
  in_progress: StatusProgress,
  solved: StatusSolved,
  closed: StatusClosed,
  reopen: StatusReopen,
  conflict: StatusConflict,
};

const TicketDetailsModal = () => {
  const ticket = useSelector(
    (state: RootState) => state.tickets.selectedTicket,
  );
  const dispatch = useDispatch<AppDispatch>();
  const viewMode = useSelector((state: RootState) => state.tickets.viewMode);

  //  Read attachments from Redux state
  const attachments = useSelector(
    (state: RootState) => state.tickets.attachments,
  );
  const [isDeleteOpen, setIsDeleteOpen] = useState(false);
  useEffect(() => {
    if (ticket?.id) {
      dispatch(fetchAttachments(ticket.id));
    }
  }, [ticket?.id, dispatch]);

  if (!ticket || viewMode === "expanded") return null;

  const ticketWithAttachments = {
    ...ticket,
    attachments: attachments ?? null,
  };

  const prioStyle = priorityConfig[ticket.priority] || priorityConfig.low;
  const statStyle = statusConfig[ticket.status] || statusConfig.open;
  const statusIcon = statusIcons[ticket.status];
  const ticketId = ticket.id;

  const handleDeleteConfirm = () => {
    dispatch(deleteTicket(ticketId as string))
      .unwrap()
      .then(() => {
        setIsDeleteOpen(false);
        dispatch(setSelectedTicket(null));
      })
      .catch((err) => {
        console.error(" Delete failed:", err);
        setIsDeleteOpen(false);
      });
  };

  return (
    <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50 p-4">
      <div className="bg-white w-[640px] max-h-[80vh] rounded-lg flex flex-col overflow-hidden shadow-xl">
        <div className="flex items-center justify-between px-3 py-2 shrink-0">
          <span className="text-gray-500 text-[11px] font-medium">
            Ticket Info
          </span>
          <div className="flex items-center gap-3 text-gray-500">
            <button
              onClick={() => dispatch(setViewMode("expanded"))}
              className="hover:text-gray-800 transition-colors"
            >
              <Maximize2 className="w-3 h-3" />
            </button>

            <button
              className="hover:text-gray-800 transition-colors"
              onClick={() => setIsDeleteOpen(true)}
            >
              <Trash2 className="w-3 h-3" />
            </button>
            <button
              onClick={() => dispatch(setSelectedTicket(null))}
              className="hover:text-gray-800 transition-colors"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>

        <div className="flex flex-1 overflow-hidden w-full pb-3 min-h-0">
          <div className="flex-1 px-4 pt-2 flex flex-col gap-3 overflow-y-auto styled-scrollbar">
            <div className="shrink-0">
              <TicketBasicInfo
                ticket={ticketWithAttachments}
                prioStyle={prioStyle}
                statStyle={statStyle}
                statusIcon={statusIcon}
              />
            </div>
            <div className="flex flex-col">
              <Comment disableInternalScroll={true} />
            </div>
          </div>

          <div className="w-[220px] shrink-0 px-4 pt-2 flex flex-col gap-3 bg-white overflow-y-auto styled-scrollbar">
            <TicketSidebar
              ticket={ticket}
              statStyle={statStyle}
              statusIcon={statusIcon}
            />
          </div>
        </div>
      </div>
      <DeleteTicketModal
        isOpen={isDeleteOpen}
        onClose={() => setIsDeleteOpen(false)}
        onConfirm={handleDeleteConfirm}
      />
    </div>
  );
};

export default TicketDetailsModal;
