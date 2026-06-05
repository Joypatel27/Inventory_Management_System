import { ListFilter } from "lucide-react";

interface FilterButtonProps {
  onClick: () => void;
  activeFilterCount?: number;
}
const FilterButton = ({
  onClick,
  activeFilterCount = 0,
}: FilterButtonProps) => {
  return (
    <button
      onClick={onClick}
      className={`inline-flex items-center gap-2 px-4 py-2 border rounded-lg text-sm font-medium transition-all ${
        activeFilterCount > 0
          ? "bg-blue-50 text-blue-600 border-blue-200 hover:bg-blue-100/70"
          : "border-gray-200 text-gray-700 bg-white hover:bg-gray-50"
      }`}
    >
      <ListFilter className="w-4 h-4" />
      <span>Filter</span>
      {activeFilterCount > 0 && (
        <span className="bg-blue-600 text-white rounded-full w-5 h-5 text-[11px] flex items-center justify-center font-bold font-inter shrink-0">
          {activeFilterCount}
        </span>
      )}
    </button>
  );
};

export default FilterButton;
