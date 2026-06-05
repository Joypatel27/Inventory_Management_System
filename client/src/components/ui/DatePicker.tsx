import React, { useState, useRef, useEffect } from "react";
import { Calendar as CalendarIcon, ChevronLeft, ChevronRight } from "lucide-react";

interface DatePickerProps {
  label: string;
  value: string; // ISO string format "YYYY-MM-DD"
  onChange: (e: React.ChangeEvent<HTMLInputElement>) => void;
  required?: boolean;
  error?: string;
  placeholder?: string;
}

const toISO = (date: Date) => {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
};

const parseISO = (dateStr: string) => {
  if (!dateStr) return new Date();
  const [year, month, day] = dateStr.split("-").map(Number);
  return new Date(year, month - 1, day);
};

const DatePicker: React.FC<DatePickerProps> = ({
  label,
  value,
  onChange,
  required,
  error,
  placeholder = "Pick a date",
}) => {
  const [open, setOpen] = useState(false);
  const [currentMonth, setCurrentMonth] = useState(
    value ? parseISO(value) : new Date()
  );
  
  const containerRef = useRef<HTMLDivElement>(null);
  const days = ["Su", "Mo", "Tu", "We", "Th", "Fr", "Sa"];

  // Click outside to close calendar popover
  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (
        containerRef.current &&
        !containerRef.current.contains(e.target as Node)
      ) {
        setOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const getDaysInMonth = (date: Date) => {
    const year = date.getFullYear();
    const month = date.getMonth();
    const firstDay = new Date(year, month, 1).getDay();
    const totalDays = new Date(year, month + 1, 0).getDate();
    const daysArray: (number | null)[] = [];

    for (let i = 0; i < firstDay; i++) {
      daysArray.push(null);
    }
    for (let i = 1; i <= totalDays; i++) {
      daysArray.push(i);
    }
    return daysArray;
  };

  const daysArray = getDaysInMonth(currentMonth);

  const handleDayClick = (day: number) => {
    const selectedDate = new Date(
      currentMonth.getFullYear(),
      currentMonth.getMonth(),
      day
    );
    
    const formattedDate = toISO(selectedDate);

    // Create a mock ChangeEvent object
    const mockEvent = {
      target: {
        value: formattedDate,
        name: "",
      },
    } as React.ChangeEvent<HTMLInputElement>;

    onChange(mockEvent);
    setOpen(false);
  };

  const isSameDay = (d1Str: string, d2: Date) => {
    if (!d1Str) return false;
    const d1 = parseISO(d1Str);
    return (
      d1.getDate() === d2.getDate() &&
      d1.getMonth() === d2.getMonth() &&
      d1.getFullYear() === d2.getFullYear()
    );
  };

  const formatDateDisplay = (dateStr: string) => {
    if (!dateStr) return "";
    try {
      const date = parseISO(dateStr);
      const day = String(date.getDate()).padStart(2, "0");
      const months = [
        "Jan",
        "Feb",
        "Mar",
        "Apr",
        "May",
        "Jun",
        "Jul",
        "Aug",
        "Sep",
        "Oct",
        "Nov",
        "Dec",
      ];
      const month = months[date.getMonth()];
      const year = date.getFullYear();
      return `${day}-${month}-${year}`;
    } catch {
      return "";
    }
  };

  const displayValue = formatDateDisplay(value);

  return (
    <div className="mb-3 w-full relative" ref={containerRef}>
      <label
        className="block text-sm font-medium text-gray-900 mb-1"
        style={{ fontFamily: "Inter" }}
      >
        {label} {required && <span className="text-red-500">*</span>}
      </label>
      
      {/* Clickable Selector Container */}
      <div 
        onClick={() => setOpen(!open)}
        className="relative w-full h-[36px] border border-gray-300 rounded-lg flex items-center bg-white overflow-hidden transition-colors hover:border-gray-400 cursor-pointer"
      >
        {/* Calendar Icon on Left */}
        <div className="pl-3 pr-2 flex items-center justify-center">
          <CalendarIcon className="w-4 h-4 text-gray-400" />
        </div>

        {/* Display Text / Placeholder */}
        <div
          className={`text-sm select-none ${
            displayValue ? "text-gray-900" : "text-gray-400"
          }`}
          style={{ fontFamily: "Inter" }}
        >
          {displayValue || placeholder}
        </div>
      </div>
      
      {error && <p className="text-red-500 text-xs mt-1">{error}</p>}

      {/* CUSTOM CALENDAR POPUP OVERLAY */}
      {open && (
        <div className="absolute left-0 top-full mt-2 w-[320px] bg-white border border-gray-200 rounded-2xl shadow-lg p-4 z-[999]">
          
          {/* Calendar Navigation Month/Year */}
          <div className="flex items-center justify-between mb-4">
            <ChevronLeft
              size={18}
              className="cursor-pointer text-gray-600 hover:text-gray-900"
              onClick={() =>
                setCurrentMonth(
                  new Date(
                    currentMonth.getFullYear(),
                    currentMonth.getMonth() - 1,
                    1
                  )
                )
              }
            />

            <h2 className="text-sm font-semibold text-gray-800" style={{ fontFamily: "Inter" }}>
              {currentMonth.toLocaleString("default", {
                month: "long",
              })}{" "}
              {currentMonth.getFullYear()}
            </h2>

            <ChevronRight
              size={18}
              className="cursor-pointer text-gray-600 hover:text-gray-900"
              onClick={() =>
                setCurrentMonth(
                  new Date(
                    currentMonth.getFullYear(),
                    currentMonth.getMonth() + 1,
                    1
                  )
                )
              }
            />
          </div>

          {/* Days Grid Header */}
          <div className="grid grid-cols-7 text-center text-gray-400 text-xs mb-2 font-medium" style={{ fontFamily: "Inter" }}>
            {days.map((d) => (
              <div key={d}>{d}</div>
            ))}
          </div>

          {/* Days Grid Items */}
          <div className="grid grid-cols-7 gap-y-1 text-center text-sm font-inter">
            {daysArray.map((day, i) => {
              if (!day) return <div key={i}></div>;

              const current = new Date(
                currentMonth.getFullYear(),
                currentMonth.getMonth(),
                day
              );

              const isSelected = isSameDay(value, current);

              return (
                <div
                  key={i}
                  onClick={() => handleDayClick(day)}
                  className={`cursor-pointer py-1.5 text-center text-xs font-medium rounded-lg transition-colors
                    ${
                      isSelected
                        ? "bg-blue-600 text-white hover:bg-blue-700"
                        : "text-gray-700 hover:bg-gray-100"
                    }
                  `}
                  style={{ fontFamily: "Inter" }}
                >
                  {day}
                </div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
};

export default DatePicker;
