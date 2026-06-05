import type { ReactNode } from "react";
import { ArrowUp, ArrowDown } from "lucide-react";

interface Props {
  title: string;
  value: string | number;
  subtext?: string;
  trend?: "up" | "down";
  icon?: ReactNode;
  colorClass?: string;
  error?: boolean;
}

const ReportsDataCard = ({
  title,
  value,
  subtext,
  trend,
  icon,
  colorClass,
  error,
}: Props) => {
  return (
    <div className="bg-white border border-gray-200 rounded-xl px-4 pt-5 pb-4 flex flex-col gap-[3px] shadow-sm w-full">

      {/* TOP */}
      <div className="flex items-start justify-between">

        <div className="pt-[1.5px]">
          <p className="text-[12px] text-gray-500 leading-none">
            {title}
          </p>

          {error ? (
            <p className="text-[14px] font-medium text-red-500 mt-[10px]">
              Error loading data
            </p>
          ) : (
            <h2 className="text-[18px] font-semibold text-gray-800 leading-none mt-[8px]">
              {value}
            </h2>
          )}
        </div>

        {icon && (
          <div
            className={`w-[32px] h-[32px] rounded-md flex items-center justify-center border ${colorClass}`}
          >
            {icon}
          </div>
        )}
      </div>

      {/* SUBTEXT */}
      {!error && subtext && (
        <div className="flex items-center gap-1 mt-3 bg-gray-100 px-2 py-[2px] rounded-xl w-fit">

          {trend === "up" && (
            <ArrowUp size={12} className="text-green-500" />
          )}

          {trend === "down" && (
            <ArrowDown size={12} className="text-red-500" />
          )}

          <p className="text-[12px] text-gray-600 leading-tight">
            {subtext}
          </p>
        </div>
      )}
    </div>
  );
};

export default ReportsDataCard;