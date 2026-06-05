import React from "react";
import { Search } from "lucide-react";

interface SearchComponentProps {
  value: string;
  onChange: (val: string) => void;
}

const SearchComponent = ({ value, onChange }: SearchComponentProps) => {
  return (
    <div className="relative">
      <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
        <Search className="w-4 h-4 text-gray-400" />
      </div>
      <input
        type="text"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="block w-[250px] pl-10 pr-3 py-2 border border-gray-200 rounded-lg text-sm placeholder-gray-400 focus:outline-none focus:ring-1 focus:ring-blue-500 focus:border-blue-500"
        placeholder="Search..."
      />
    </div>
  );
};

export default SearchComponent;
