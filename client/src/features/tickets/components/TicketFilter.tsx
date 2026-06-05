import React from "react";
import GlobalFilter, {
  type FilterSection,
} from "../../../components/ui/GlobalFilter";
import { CheckCircle2, LayoutGrid, User, Ticket } from "lucide-react";

interface Props {
  isOpen: boolean;
  onClose: () => void;
  onApply: (filters: any) => void;
  supportEngineers: { label: string; value: string }[];
  initialFilters?: Record<string, string[]>;
}

const TicketFilter = ({ isOpen, onClose, onApply, supportEngineers, initialFilters }: Props) => {
  const sections: FilterSection[] = [
    {
      key: "status",
      label: "Status",
      icon: <CheckCircle2 className="w-[18px] h-[18px]" />,
      searchPlaceholder: "Search status...",
      type: "checkbox",
      options: [
        { label: "Open", value: "open" },
        { label: "In progress", value: "in_progress" },
        { label: "Solved", value: "solved" },
        { label: "Closed", value: "closed" },
        { label: "Conflict", value: "conflict" },
      ],
    },
    {
      key: "priority",
      label: "Priority",
      icon: <LayoutGrid className="w-[18px] h-[18px]" />,
      searchPlaceholder: "Search priority...",
      type: "checkbox",
      options: [
        { label: "Low", value: "low" },
        { label: "Medium", value: "medium" },
        { label: "High", value: "high" },
        { label: "Critical", value: "critical" },
      ],
    },
    {
      key: "assignedTo",
      label: "Assigned To",
      icon: <User className="w-[18px] h-[18px]" />,
      searchPlaceholder: "Search Assigned To ...",
      type: "checkbox",
      options: supportEngineers.map((se) => ({
        label: se.label,
        value: se.value,
      })),
    },
    {
      key: "ticketType",
      label: "Ticket Type",
      icon: <Ticket className="w-[18px] h-[18px]" />,
      searchPlaceholder: "Search category...",
      type: "checkbox",
      options: [
        { label: "Hardware", value: "hardware" },
        { label: "Software", value: "software" },
        { label: "Sever", value: "server" }, 
        { label: "Website", value: "website" },
        { label: "Others", value: "others" },
      ],
    },
  ];

  return (
    <GlobalFilter
      isOpen={isOpen}
      onClose={onClose}
      sections={sections}
      onApply={onApply}
      initialFilters={initialFilters}
    />
  );
};

export default TicketFilter;
