import type { ReactNode } from "react";
import { ArrowUp, ArrowDown } from "lucide-react";

interface Props {
  title: string;
  value: string | number;
  subtext?: string;
  trend?: "up" | "down"; // NEW: control arrow direction
  icon?: ReactNode;
  colorClass?: string;
  onClick?: () => void;
}

const DataCard = ({
  title,
  value,
  subtext,
  trend,
  icon,
  colorClass,
  onClick,
}: Props) => {
  return (
    <div
      className={`bg-white border border-gray-200 rounded-xl pt-2 pb-3 px-3 flex flex-col gap-[3px] shadow-sm w-full${onClick ? " cursor-pointer hover:shadow-md transition-shadow" : ""}`}
      onClick={onClick}
    >
      {/* HEADER */}
      <div className="flex items-center justify-between">
        <p className="text-[12px] text-gray-500 leading-tight">{title}</p>

        {icon && (
          <div
            className={`w-[26px] h-[26px] rounded-md flex items-center justify-center border ${colorClass}`}
          >
            {icon}
          </div>
        )}
      </div>

      {/* VALUE */}
      <h2 className="text-[18px] font-semibold text-gray-800 leading-tight">
        {value}
      </h2>

      {/* SUBTEXT (GRAY BOX + COLORED ARROW) */}
      {subtext && (
        <div className="flex items-center gap-1 bg-gray-100 px-2 py-[2px] rounded-md w-fit">
          {trend === "up" && <ArrowUp size={11} className="text-green-500" />}
          {trend === "down" && <ArrowDown size={11} className="text-red-500" />}

          <p className="text-[10px] text-gray-600 leading-tight">{subtext}</p>
        </div>
      )}
    </div>
  );
};

export default DataCard;
