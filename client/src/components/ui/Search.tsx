import { Search as SearchIcon } from "lucide-react";

interface Props {
  value?: string;
  onChange?: (e: React.ChangeEvent<HTMLInputElement>) => void;
  placeholder?: string;
  variant?: "navbar" | "page";
  className?: string;
}
const Search = ({
  value,
  onChange,
  placeholder = "Search...",
  variant = "navbar",
  className,
}: Props) => {
  if (variant === "navbar") {
    return (
      <div className="relative w-[280px]">
        <SearchIcon
          size={16}
          className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
        />
        <input
          type="text"
          value={value}
          onChange={onChange}
          placeholder={placeholder}
          className="w-full pl-9 pr-3 py-2 text-sm rounded-full border border-gray-200 bg-gray-50 focus:outline-none focus:border-gray-300"
        />
      </div>
    );
  }
  return (
    <div
      className={`flex items-center border border-gray-300 rounded-md px-3 py-2 bg-white ${className ?? "w-[250px]"
        }`}
    >
      <SearchIcon size={16} className="text-gray-400 mr-2 shrink-0" />

      <input
        type="text"
        value={value}
        onChange={onChange}
        placeholder={placeholder}
        className="w-full text-sm bg-transparent focus:outline-none"
      />
    </div>
  );
};

export default Search;
