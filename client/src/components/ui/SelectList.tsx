import React from "react";

interface Option {
  label: string;
  value: string;
}
interface Props {
  label?: string;
  value: string;
  options: Option[];
  onChange: (e: React.ChangeEvent<HTMLSelectElement>) => void;
  leftIcon?: React.ReactNode;
}
const Select: React.FC<Props> = ({ label, value, options, onChange, leftIcon }) => {
  return (
    <div className="mb-4">
      {label && (
        <label className="text-[13px] text-gray-700 block mb-1">{label}</label>
      )}
      <div className="relative">
        {leftIcon && (
          <div className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 pointer-events-none z-10">
            {leftIcon}
          </div>
        )}
        <select
          value={value}
          onChange={onChange}
          className={`w-full border-[1.5px] border-gray-200 rounded-md py-2 text-sm focus:outline-none focus:border-blue-600 bg-white
                ${leftIcon ? "pl-10 pr-3" : "px-3"}`}
        >
          <option value="" disabled hidden>
            Enter your Department
          </option>
          {options.map((opt, index) => (
            <option key={index} value={opt.value}>
              {opt.label}
            </option>
          ))}
        </select>
      </div>
    </div>
  );
};

export default Select;
