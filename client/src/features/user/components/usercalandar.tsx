import React from "react";
import { Calendar as CalendarIcon, ChevronDown } from "lucide-react";

const CalendarButton = () => {
  return (
    <button className="flex items-center gap-2 border border-gray-200 bg-white rounded-md px-3 py-1.5 text-[13px] text-gray-500 font-medium hover:bg-gray-50 transition">
      <CalendarIcon className="w-[15px] h-[15px] text-gray-400" strokeWidth={2} />
      <span>10 Feb 2026 - 26 Feb 2026</span>
      <ChevronDown className="w-4 h-4 text-gray-400" strokeWidth={2} />
    </button>
  );
};

export default CalendarButton;
