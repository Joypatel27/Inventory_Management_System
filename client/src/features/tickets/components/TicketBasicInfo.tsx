import React from "react";
import { Flag, CircleUser } from "lucide-react";
import type { Ticket } from "../types/ticket";

interface Props {
  ticket: Ticket;
  prioStyle: { color: string; bg: string; border: string };
  statStyle: { color: string; bg: string; border: string };
  statusIcon: string;
  isExpanded?: boolean;
}

const TicketBasicInfo: React.FC<Props> = ({
  ticket,
  prioStyle,
  statStyle,
  statusIcon,
  isExpanded,
}) => {
  const ticketId = ticket.displayId || ticket.id;
  const attachmentGridClass = isExpanded
    ? "grid-cols-[repeat(auto-fill,minmax(160px,max-content))]"
    : "grid-cols-[repeat(3,1fr)]";
  const attachmentCardClass = isExpanded ? "max-w-[240px]" : "max-w-[145px]";
  const attachmentMetaClass = isExpanded ? "px-3 py-1.5" : "px-2.5 py-1";
  const attachmentTitleClass = isExpanded ? "text-[13px]" : "text-[11px]";
  const attachmentDateClass = isExpanded ? "text-[11px]" : "text-[10px]";

  return (
    <div className="border border-gray-200 rounded-lg shadow-sm flex flex-col bg-white overflow-hidden">
      <div className="px-2 pt-2 border-b border-gray-200">
        <div className="flex items-start justify-between">
          <h2 className="text-[13px] font-medium text-gray-900 leading-tight">
            {ticket.title}
          </h2>
          <div className="flex gap-2 shrink-0 ml-3">
            <div
              className={`flex items-center gap-1 px-2 py-0.5 rounded text-[10px] font-medium border ${prioStyle.bg} ${prioStyle.color} ${prioStyle.border}`}
            >
              <Flag className="w-2.5 h-2.5 fill-current" />
              <span className="capitalize">{ticket.priority}</span>
            </div>
            <div
              className={`flex items-center gap-1 px-2 py-0.7 rounded text-[10px] font-medium border ${statStyle.bg} ${statStyle.color} ${statStyle.border}`}
            >
              <img
                src={statusIcon}
                className="w-2.5 h-2.5"
                alt={ticket.status}
              />
              <span className="capitalize">
                {ticket.status.replace("_", " ")}
              </span>
            </div>
          </div>
        </div>
        <p className="text-[11px] text-gray-500 mb-1">
          #{ticketId} • {ticket.date}
        </p>
      </div>

      <div className="p-4 flex flex-col gap-4">
        {isExpanded && (
          <div>
            <h3 className="text-[13px] font-semibold text-gray-900 mb-1">
              Basic Information
            </h3>
          </div>
        )}

        <div className="grid grid-cols-3 gap-2">
          <div>
            <span className="text-[10px] text-gray-500 mb-1 block">
              Raised by
            </span>
            <div className="flex items-center pt-2 gap-1.5">
              <CircleUser className="w-4 h-4 text-gray-600" />
              <span className="text-[11px] font-medium text-gray-800">
                {ticket.raisedBy || "Unknown"}
              </span>
            </div>
          </div>

          {ticket.type === "new" ? (
            <>
              <div>
                <span className="text-[10px] text-gray-500 mb-1 block">
                  Category
                </span>
                <span className="text-[11px] font-medium text-gray-800">
                  {ticket.categoryName || "None"}
                </span>
              </div>
              <div>
                <span className="text-[10px] text-gray-500 mb-1 block">
                  Sub-Category
                </span>
                <span className="text-[11px] font-medium text-gray-800">
                  {ticket.subCategoryName || "None"}
                </span>
              </div>
            </>
          ) : (
            <>
              <div>
                <span className="text-[10px] text-gray-500 mb-1 block">
                  Issue Type
                </span>
                <span className="text-[11px] font-medium text-gray-800">
                  {ticket.issueType || "None"}
                </span>
              </div>
              <div>
                <span className="text-[10px] text-gray-500 mb-1 block">
                  Asset Id
                </span>
                <span className="text-[11px] font-medium text-gray-800">
                  {ticket.assetId || "None"}
                </span>
              </div>
            </>
          )}
        </div>

        <div>
          <h3 className="text-[10px] font-medium text-gray-500 mb-1.5">
            Description
          </h3>
          <p className="text-[12px] text-gray-800 font-medium leading-relaxed">
            {ticket.description || "No description provided."}
          </p>
        </div>

        {ticket.type !== "new" && (
          <div>
            <h3 className="text-[10px] font-medium text-gray-500 mb-1.5">
              Attachments
            </h3>
            {ticket.attachments && ticket.attachments.length > 0 ? (
              <div className={`grid gap-3 ${attachmentGridClass}`}>
                {ticket.attachments.map((file, index) => (
                  <div
                    key={file.id || index}
                    className={`${isExpanded ? "w-[160px] h-[140px]" : "w-full h-[110px]"} ${attachmentCardClass} min-w-0 border border-gray-200 rounded-xl overflow-hidden shadow-sm bg-white`}
                  >
                    <div className="aspect-video bg-gray-50 relative">
                      <img
                        src={`${import.meta.env.VITE_BASE_URL}${file.filePath.replace(/^\//, "")}`}
                        alt={file.fileName}
                        className="w-full h-full object-cover"
                        onError={(e) => {
                          console.error(
                            "Image failed:",
                            (e.target as HTMLImageElement).src,
                          );
                          (e.target as HTMLImageElement).style.display = "none";
                        }}
                      />
                    </div>
                    <div
                      className={`${attachmentMetaClass} border-t border-gray-100 bg-white`}
                    >
                      <p
                        className={`${attachmentTitleClass} font-semibold text-[#1e293b] truncate mb-0.5`}
                      >
                        {file.fileName || `Attachment ${index + 1}`}
                      </p>
                      <p className={`${attachmentDateClass} text-gray-500`}>
                        {file.createdAt || ticket.date}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-[12px] text-gray-800 font-medium leading-relaxed">
                No attachments provided.
              </p>
            )}
          </div>
        )}
      </div>
    </div>
  );
};

export default TicketBasicInfo;
