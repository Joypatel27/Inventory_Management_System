import { useState, useRef, useEffect } from "react";
import {
  Calendar as CalendarIcon,
  ChevronLeft,
  ChevronRight,
} from "lucide-react";

const days = ["Su", "Mo", "Tu", "We", "Th", "Fr", "Sa"];

export interface DatePickerProps {
  onChange?: (start: string, end: string) => void;
  initialStart?: string;
  initialEnd?: string;
}

const toISO = (date: Date) => {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
};

const parseISO = (dateStr: string) => {
  const [year, month, day] = dateStr.split("-").map(Number);
  return new Date(year, month - 1, day);
};

const DatePicker = ({
  onChange,
  initialStart,
  initialEnd,
}: DatePickerProps) => {
  const [open, setOpen] = useState(false);
  const [currentDate, setCurrentDate] = useState(
    initialStart ? parseISO(initialStart) : new Date(),
  );
  const [start, setStart] = useState<Date | null>(
    initialStart ? parseISO(initialStart) : new Date(),
  );
  const [end, setEnd] = useState<Date | null>(
    initialEnd ? parseISO(initialEnd) : new Date(),
  );
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) {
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

  const daysArray = getDaysInMonth(currentDate);

  const handleDateClick = (day: number) => {
    const selected = new Date(
      currentDate.getFullYear(),
      currentDate.getMonth(),
      day,
    );

    if (!start || (start && end)) {
      setStart(selected);
      setEnd(null);
      if (onChange) onChange(toISO(selected), "");
    } else if (selected < start) {
      setStart(selected);
      if (onChange) onChange(toISO(selected), "");
    } else {
      setEnd(selected);
      onChange?.(toISO(start), toISO(selected));
      setOpen(false);
    }
  };

  const isInRange = (day: number) => {
    if (!start || !end) return false;
    const date = new Date(
      currentDate.getFullYear(),
      currentDate.getMonth(),
      day,
    );
    return date > start && date < end;
  };

  const isSameDay = (d1: Date | null, d2: Date) => {
    if (!d1) return false;
    return (
      d1.getDate() === d2.getDate() &&
      d1.getMonth() === d2.getMonth() &&
      d1.getFullYear() === d2.getFullYear()
    );
  };

  const formatDate = (date: Date | null) => {
    if (!date) return "";
    return `${date.getDate()} ${date.toLocaleString("default", {
      month: "short",
    })} ${date.getFullYear()}`;
  };

  return (
    <div className="relative" ref={ref}>
      <div className="flex items-center gap-3">
        <div
          onClick={() => setOpen(!open)}
          className="flex items-center justify-between border border-gray-200 bg-white rounded-lg px-3 py-1.5 w-[140px] cursor-pointer hover:border-blue-400 transition-colors"
        >
          <span className="text-[13px] text-gray-600">
            {formatDate(start) || "Start Date"}
          </span>
          <CalendarIcon size={14} className="text-gray-400" />
        </div>
        <span className="text-[13px] text-gray-500 font-medium">and</span>
        <div
          onClick={() => setOpen(!open)}
          className="flex items-center justify-between border border-gray-200 bg-white rounded-lg px-3 py-1.5 w-[140px] cursor-pointer hover:border-blue-400 transition-colors"
        >
          <span className="text-[13px] text-gray-600">
            {formatDate(end) || "End Date"}
          </span>
          <CalendarIcon size={14} className="text-gray-400" />
        </div>
      </div>

      {open && (
        <div className="absolute left-0 top-full mt-2 w-[320px] bg-white border border-gray-200 rounded-2xl shadow-lg p-4 z-50">
          <div className="flex items-center justify-between mb-4">
            <ChevronLeft
              size={18}
              className="cursor-pointer"
              onClick={() =>
                setCurrentDate(
                  new Date(
                    currentDate.getFullYear(),
                    currentDate.getMonth() - 1,
                  ),
                )
              }
            />

            <h2 className="text-lg font-semibold">
              {currentDate.toLocaleString("default", {
                month: "long",
              })}{" "}
              {currentDate.getFullYear()}
            </h2>

            <ChevronRight
              size={18}
              className="cursor-pointer"
              onClick={() =>
                setCurrentDate(
                  new Date(
                    currentDate.getFullYear(),
                    currentDate.getMonth() + 1,
                  ),
                )
              }
            />
          </div>

          <div className="grid grid-cols-7 text-center text-gray-400 text-sm mb-2">
            {days.map((d) => (
              <div key={d}>{d}</div>
            ))}
          </div>

          <div className="grid grid-cols-7 gap-y-2 text-center text-sm">
            {daysArray.map((day, i) => {
              if (!day) return <div key={i}></div>;

              const current = new Date(
                currentDate.getFullYear(),
                currentDate.getMonth(),
                day,
              );

              const isStart = isSameDay(start, current);
              const isEnd = isSameDay(end, current);

              return (
                <div
                  key={i}
                  onClick={() => handleDateClick(day)}
                  className={`relative cursor-pointer py-2 text-center

                   ${isInRange(day) ? "bg-gray-100" : ""}

                   ${isStart ? "bg-blue-600 text-white rounded-l-md" : ""}
                   ${isEnd ? "bg-blue-600 text-white rounded-r-md" : ""}

                   ${isInRange(day) && !isStart && !isEnd ? "rounded-none" : ""}

                  hover:bg-gray-200 transition`}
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
