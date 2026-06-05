import React from 'react';
import { Dropdown, DropdownItem } from 'flowbite-react';
import { ChevronDown } from 'lucide-react';

interface DataDropdownButtonProps {
  value?: number;
  onChange?: (val: number) => void;
}

const DataDropdownButton = ({ value = 10, onChange }: DataDropdownButtonProps) => {
  return (
    <Dropdown
      arrowIcon={false}
      inline
      label={
        <div className="inline-flex items-center justify-between gap-3 px-3 py-1.5 border border-gray-200 rounded-lg text-sm font-medium text-gray-700 bg-white hover:bg-gray-50 transition-colors cursor-pointer">
          <span>{value}</span>
          <ChevronDown className="w-4 h-4 text-gray-500" />
        </div>
      }
      placement="top"
      className="rounded-xl shadow-lg border border-gray-200 p-0 bg-white min-w-[80px]"
    >
      {[5, 10, 20, 50].map((size) => (
        <DropdownItem
          key={size}
          onClick={() => onChange?.(size)}
          className={`px-4 py-2 text-sm text-gray-700 hover:bg-gray-100 cursor-pointer transition-colors ${
            value === size ? "bg-blue-50 text-blue-600 font-semibold" : ""
          }`}
        >
          {size}
        </DropdownItem>
      ))}
    </Dropdown>
  );
};

export default DataDropdownButton;
