import { useState, useEffect } from "react";
import { useDispatch, useSelector } from "react-redux";
import type { RootState, AppDispatch } from "../../../app/store";
import {
  deleteTicket,
  setSelectedTicket,
  fetchAttachments,
} from "../ticketsSlice";
import TicketBasicInfo from "./TicketBasicInfo";
import Comment from "./Comment";
import TicketSidebar from "./TicketSidebar";
import DeleteTicketModal from "./DeleteTicketModal";
import EditTicketModal from "./EditTicketModal";
import StatusOpen from "../../../assets/StatusOpen.svg";
import StatusProgress from "../../../assets/StatusProgress.svg";
import StatusSolved from "../../../assets/StatusSolved.svg";
import StatusClosed from "../../../assets/StatusClosed.svg";
import StatusConflict from "../../../assets/StatusConflict.svg";
import StatusReopen from "../../../assets/StatusReopen.svg";
import { Trash2, Edit2, ChevronRight } from "lucide-react";
import Button from "../../../components/ui/Button";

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

const TicketExpandedView = () => {
  const dispatch = useDispatch<AppDispatch>();
  const ticket = useSelector(
    (state: RootState) => state.tickets.selectedTicket,
  );

  //  Read attachments from Redux state
  const attachments = useSelector(
    (state: RootState) => state.tickets.attachments,
  );

  const [isDeleteOpen, setIsDeleteOpen] = useState(false);
  const [isEditOpen, setIsEditOpen] = useState(false);

  //  Fetch attachments when expanded view opens
  useEffect(() => {
    if (ticket?.id) {
      dispatch(fetchAttachments(ticket.id));
    }
  }, [ticket?.id, dispatch]);

  if (!ticket) return null;

  //  Merge fetched attachments into ticket object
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
        console.error("Delete failed:", err);
        setIsDeleteOpen(false);
      });
  };

  return (
    <div className="flex flex-col h-full w-full bg-white rounded-lg overflow-hidden expanded-view">
      <div className="flex items-center justify-between px-3 py-1 shrink-0">
        <nav aria-label="Breadcrumb" className="flex">
          <ol className="flex items-center space-x-2 text-sm text-gray-500">
            <li>
              <button
                onClick={() => dispatch(setSelectedTicket(null))}
                className="cursor-pointer hover:text-blue-600 font-medium transition-colors"
              >
                Tickets
              </button>
            </li>
            <li>
              <div className="flex items-center">
                <ChevronRight className="w-4 h-4 mx-1 text-gray-400" />
                <span className="font-semibold text-gray-900 px-2 py-0.5">
                  {ticketId}
                </span>
              </div>
            </li>
          </ol>
        </nav>

        <div className="flex items-center gap-3">
          <Button
            className="h-[30px] px-3 rounded-md text-sm flex items-center justify-center gap-2"
            variant="outline"
            onClick={() => setIsDeleteOpen(true)}
            text="Delete"
            icon={<Trash2 className="w-3 h-3" />}
          />
          <Button
            className="h-[30px] px-3 rounded-md text-sm flex items-center justify-center gap-2"
            variant="primary"
            onClick={() => setIsEditOpen(true)}
            text="Edit"
            icon={<Edit2 className="w-3 h-3" />}
          />
        </div>
      </div>

      <div className="flex flex-1 overflow-hidden w-full">
        <div className="flex-1 p-4 flex flex-col gap-4 bg-white overflow-y-auto styled-scrollbar">
          <div className="shrink-0">
            {/* Pass ticketWithAttachments instead of ticket */}
            <TicketBasicInfo
              ticket={ticketWithAttachments}
              prioStyle={prioStyle}
              statStyle={statStyle}
              statusIcon={statusIcon}
              isExpanded={true}
            />
          </div>
          <div className="flex flex-col">
            <Comment isExpanded={true} disableInternalScroll={true} />
          </div>
        </div>

        <div className="w-[240px] shrink-0 p-4 flex flex-col gap-8 bg-white overflow-y-auto styled-scrollbar">
          <TicketSidebar
            ticket={ticket}
            statStyle={statStyle}
            statusIcon={statusIcon}
          />
        </div>
      </div>

      <DeleteTicketModal
        isOpen={isDeleteOpen}
        onClose={() => setIsDeleteOpen(false)}
        onConfirm={handleDeleteConfirm}
      />
      <EditTicketModal
        isOpen={isEditOpen}
        onClose={() => setIsEditOpen(false)}
        ticket={ticket}
      />
    </div>
  );
};

export default TicketExpandedView;
