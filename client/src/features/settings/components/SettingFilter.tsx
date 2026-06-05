import React from "react";
import GlobalFilter, {
  type FilterSection,
} from "../../../components/ui/GlobalFilter";
import { User, CheckCircle2 } from "lucide-react";

interface Props {
  isOpen: boolean;
  onClose: () => void;
  onApply: (filters: Record<string, string[]>) => void;
}

const SettingFilter = ({ isOpen, onClose, onApply }: Props) => {
  const sections: FilterSection[] = [
    {
      key: "employee",
      label: "Employee",
      icon: <User className="w-[18px] h-[18px]" />,
      searchPlaceholder: "Search developer...",
      type: "checkbox",
      options: [
        { label: "Rahul Chauhan", value: "rahul_chauhan" },
        { label: "Chirag Patel", value: "chirag_patel" },
        { label: "Kaushik Mistry", value: "kaushik_mistry" },
        { label: "Priya Sharma", value: "priya_sharma" },
      ],
    },
    {
      key: "status",
      label: "Status",
      icon: <CheckCircle2 className="w-[18px] h-[18px]" />,
      searchPlaceholder: "Search status...",
      type: "checkbox",
      options: [
        { label: "Approved", value: "approved" },
        { label: "Pending", value: "pending" },
        { label: "Rejected", value: "rejected" },
      ],
    },
  ];

  return (
    <GlobalFilter
      isOpen={isOpen}
      onClose={onClose}
      sections={sections}
      onApply={onApply}
    />
  );
};

export default SettingFilter;
