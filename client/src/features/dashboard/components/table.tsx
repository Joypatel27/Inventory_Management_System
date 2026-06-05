import React from "react";
import { Table } from "flowbite-react";
import { Flag } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { useDispatch } from "react-redux";
import { fetchTicketById } from "../../../features/tickets/ticketsSlice";
import type { AppDispatch } from "../../../app/store";

export interface Ticket {
  id: string;
  display_id?: string;
  raisedBy: string;
  issue: string;
  assignedTo: string;
  priority: "Critical" | "High" | "Medium" | "Low";
}

interface TableProps {
  data: Ticket[];
  loading?: boolean;
}

const getPriorityColor = (priority: Ticket["priority"]) => {
  switch (priority) {
    case "Critical":
      return "text-red-500";
    case "High":
      return "text-orange-500";
    case "Medium":
      return "text-amber-500";
    case "Low":
      return "text-green-500";
    default:
      return "text-gray-500";
  }
};

const TableComponent: React.FC<TableProps> = ({ data, loading }) => {
  const navigate = useNavigate();
  const dispatch = useDispatch<AppDispatch>();
  if (loading) {
    return (
      <div className="bg-white border border-gray-200 rounded-xl shadow-sm w-full h-[300px] animate-pulse" />
    );
  }
  return (
    <div className="bg-white border border-gray-200 rounded-xl shadow-sm w-full overflow-hidden">
      {/* HEADER */}
      <div className="px-5 pt-4 pb-2">
        <div className="flex items-center justify-between">
          <h3 className="text-sm font-semibold text-gray-800">
            Recent Tickets
          </h3>

          <button
            onClick={() => navigate("/tickets")}
            className="text-xs text-blue-600 hover:underline"
          >
            View all tickets
          </button>
        </div>
      </div>

      {/* DIVIDER LINE */}
      <div className="border-t border-gray-200"></div>

      {/* TABLE */}
      <div className="overflow-x-auto">
        <Table hoverable className="w-full">
          <thead className="bg-gray-50 text-xs text-gray-500 uppercase">
            <tr>
              <th className="px-5 py-3 text-left font-medium">Ticket ID</th>
              <th className="px-5 py-3 text-left font-medium">Raised By</th>
              <th className="px-5 py-3 text-left font-medium">Issue Type</th>
              <th className="px-5 py-3 text-left font-medium">Assigned To</th>
              <th className="px-5 py-3 text-left font-medium">Priority</th>
            </tr>
          </thead>

          <tbody className="divide-y divide-gray-200">
            {data.map((ticket, index) => (
              <tr
                key={index}
                className="bg-white hover:bg-gray-50 transition cursor-pointer"
                onClick={() => {
                  dispatch(fetchTicketById(ticket.id));
                  navigate("/tickets");
                }}
              >
                <td className="px-5 py-4 text-sm font-medium">{ticket.display_id || ticket.id}</td>

                <td className="px-5 py-3 text-sm text-gray-600">
                  {ticket.raisedBy}
                </td>

                <td className="px-5 py-3 text-sm text-gray-600">
                  {ticket.issue}
                </td>

                <td className="px-5 py-3 text-sm text-gray-600">
                  {ticket.assignedTo}
                </td>

                <td className="px-5 py-3">
                  <span
                    className={`inline-flex items-center gap-1.5 px-2.5 py-1 text-xs font-medium rounded-md border border-gray-200 bg-white ${getPriorityColor(
                      ticket.priority,
                    )}`}
                  >
                    <Flag className="w-3 h-3" fill="currentColor" />
                    {ticket.priority}
                  </span>
                </td>
              </tr>
            ))}
          </tbody>
        </Table>
      </div>
    </div>
  );
};

export default TableComponent;
