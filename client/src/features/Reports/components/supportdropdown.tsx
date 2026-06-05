import { useEffect, useRef, useState } from "react";
import { ChevronDown, UserRoundCog } from "lucide-react";
import { getSupportEngineers } from "../../../services/userApi";

interface SupportDropdownProps {
  dateRange?: { start_date?: string; end_date?: string };
  onSelect?: (id: string | undefined) => void;
}

const SupportDropdown = ({ dateRange, onSelect }: SupportDropdownProps) => {
  const [open, setOpen] = useState(false);
  const [selected, setSelected] = useState("All");

  const [engineers, setEngineers] = useState<
    { label: string; value: string }[]
  >([]);

  // Fetch support engineers — re-fetch when date range changes
  // Backend filters by SE active status during the selected period
  useEffect(() => {
    const params =
      dateRange?.start_date && dateRange?.end_date
        ? { start_date: dateRange.start_date, end_date: dateRange.end_date }
        : undefined;

    getSupportEngineers(params)
      .then((data) => {
        setEngineers(data);
        // Reset selection if currently selected engineer is no longer in the list
        if (selected !== "All") {
          const stillExists = data.some((e) => e.label === selected);
          if (!stillExists) {
            setSelected("All");
            onSelect?.(undefined);
          }
        }
      })
      .catch((err) => console.error("Failed to fetch support engineers:", err));
  }, [dateRange?.start_date, dateRange?.end_date]);

  const dropdownRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleOutsideClick = (e: MouseEvent) => {
      if (
        dropdownRef.current &&
        !dropdownRef.current.contains(e.target as Node)
      ) {
        setOpen(false);
      }
    };

    document.addEventListener("mousedown", handleOutsideClick);

    return () => {
      document.removeEventListener("mousedown", handleOutsideClick);
    };
  }, []);

  return (
    <div className="relative" ref={dropdownRef}>
      {/* BUTTON */}
      <button
        onClick={() => setOpen(!open)}
        className="bg-white border border-gray-200 rounded-lg px-4 py-2 flex items-center gap-2 text-sm text-gray-700 shadow-sm min-w-[93px]"
      >
        <UserRoundCog size={16} />
        <span className="flex-1 text-left">{selected}</span>
        <ChevronDown size={16} className="text-gray-400" />
      </button>

      {/* DROPDOWN */}
      {open && (
        <div className="absolute right-0 mt-2 w-[220px] bg-white border border-gray-200 rounded-xl shadow-xl py-2 z-50">
          {/* All option */}
          <button
            onClick={() => {
              setSelected("All");
              onSelect?.(undefined);
              setOpen(false);
            }}
            className={`w-full px-4 py-2.5 text-left text-sm transition hover:bg-gray-50 ${
              selected === "All" ? "text-blue-600 bg-blue-50" : "text-gray-700"
            }`}
          >
            All
          </button>

          {/* Support engineers active during selected period */}
          {engineers.map((engineer) => (
            <button
              key={engineer.value}
              onClick={() => {
                setSelected(engineer.label);
                onSelect?.(engineer.value);
                setOpen(false);
              }}
              className={`w-full px-4 py-2.5 text-left text-sm transition hover:bg-gray-50 ${
                selected === engineer.label
                  ? "text-blue-600 bg-blue-50"
                  : "text-gray-700"
              }`}
            >
              {engineer.label}
            </button>
          ))}
        </div>
      )}
    </div>
  );
};

export default SupportDropdown;
