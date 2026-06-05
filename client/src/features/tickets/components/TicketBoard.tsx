import React from "react";
import type { Ticket, TicketStatus } from "../types/ticket";
import TicketColumn from "./TicketColumn";
import { useDispatch } from "react-redux";
import type { AppDispatch } from "../../../app/store";
import {
  DndContext,
  closestCenter,
  useSensor,
  useSensors,
  PointerSensor,
  DragOverlay,
} from "@dnd-kit/core";
import type { DragEndEvent, DragStartEvent } from "@dnd-kit/core";
import { useSelector } from "react-redux";
import type { RootState } from "../../../app/store";
import { updateTicketStatus, setDraggingTicketId } from "../ticketsSlice";
import { TicketCardDragOverlay } from "./TicketCard";

interface Props {
  tickets: Ticket[];
}

const TicketBoard: React.FC<Props> = ({ tickets }) => {
  const dispatch = useDispatch<AppDispatch>();
  const draggingTicketId = useSelector(
    (state: RootState) => state.tickets.draggingTicketId,
  );

  const sensors = useSensors(
    useSensor(PointerSensor, {
      activationConstraint: { distance: 5 },
    }),
  );

  const columns: { title: string; status: TicketStatus }[] = [
    { title: "Open", status: "open" },
    { title: "In Progress", status: "in_progress" },
    { title: "Solved", status: "solved" },
    { title: "Closed", status: "closed" },
    { title: "Reopened", status: "reopen" },
    { title: "Conflict", status: "conflict" },
  ];

  const activeDraggedTicket =
    tickets.find((t) => t.id === draggingTicketId) || null;

  const handleDragStart = (event: DragStartEvent) => {
    dispatch(setDraggingTicketId(String(event.active.id)));
  };

  const handleDragCancel = () => {
    dispatch(setDraggingTicketId(null));
  };

  const handleDragEnd = (event: DragEndEvent) => {
    const { active, over } = event;
    if (over && active.id !== over.id) {
      const activeTicket = tickets.find((t) => t.id === active.id);
      const nextStatus = over.id as TicketStatus;
      if (activeTicket && activeTicket.status !== nextStatus) {
        dispatch(
          updateTicketStatus({
            id: active.id as string,
            status: nextStatus,
          }),
        );
      }
    }
    dispatch(setDraggingTicketId(null));
  };

  return (
    <DndContext
      sensors={sensors}
      collisionDetection={closestCenter}
      onDragStart={handleDragStart}
      onDragCancel={handleDragCancel}
      onDragEnd={handleDragEnd}
    >
      <div className="h-full min-h-0 min-w-0 w-full relative overflow-hidden">
        <div className="styled-scrollbar h-full min-w-0 w-full overflow-x-auto overflow-y-hidden pb-2 overscroll-x-contain relative z-10">
          <div className="flex h-full min-h-full w-max items-stretch gap-4 pr-1">
            {columns.map((column) => (
              <TicketColumn
                key={column.status}
                title={column.title}
                status={column.status}
                tickets={tickets}
              />
            ))}
          </div>
        </div>
        <DragOverlay wrapperElement="div" zIndex={1000}>
          {activeDraggedTicket ? (
            <div className="pointer-events-none scale-105">
              <TicketCardDragOverlay ticket={activeDraggedTicket} />
            </div>
          ) : null}
        </DragOverlay>
      </div>
    </DndContext>
  );
};

export default TicketBoard;
