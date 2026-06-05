import React from 'react';
import { ChevronDown } from 'lucide-react';
import { Dropdown, DropdownItem } from 'flowbite-react';

interface ItemsPerPageProps {
  options?: number[];
  value?: number;
  onChange?: (value: number) => void;
}

const ItemsPerPage = ({
  options = [10, 20, 50, 100],
  value = 10,
  onChange
}: ItemsPerPageProps) => {
  return (
    <Dropdown
      inline
      arrowIcon={false}
      label={
        <div className="inline-flex items-center justify-between gap-3 px-3 py-1.5 border border-gray-200 rounded-lg text-sm font-medium text-gray-700 bg-white hover:bg-gray-50 transition-colors cursor-pointer">
          <span>{value}</span>
          <ChevronDown className="w-4 h-4 text-gray-500" />
        </div>
      }
      className="w-24 rounded-xl shadow-lg border border-gray-200 p-0"
    >
      {options.map((opt, i) => (
        <DropdownItem
          key={opt}
          onClick={() => onChange && onChange(opt)}
          className={`px-4 py-2 text-gray-800 hover:bg-gray-100 ${i === 0 ? "rounded-t-lg" : ""} ${i === options.length - 1 ? "rounded-b-lg" : ""}`}
        >
          {opt}
        </DropdownItem>
      ))}
    </Dropdown>
  );
};

export default ItemsPerPage;
