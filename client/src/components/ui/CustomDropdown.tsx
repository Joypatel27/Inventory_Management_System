import React, { useState, useRef, useEffect } from "react";

interface DropdownOption {
  label: string;
  value: string;
}

type DropdownItem = string | DropdownOption;

interface DropdownProps {
  label: string;
  placeholder: string;
  options: DropdownItem[];
  value: string;
  onChange: (value: string) => void;
  leftIcon?: React.ReactNode | string;
  dropdownIcon?: React.ReactNode | string;
  selectedIcon?: React.ReactNode | string;
  required?: boolean;
  error?: string;
}
const CustomDropdown: React.FC<DropdownProps> = ({
  label,
  placeholder,
  options,
  value,
  onChange,
  leftIcon,
  dropdownIcon,
  selectedIcon,
  required,
  error,
}) => {
  const selectedLabel = options.find((item) => {
    if (typeof item === "string") return item === value;
    return item.value === value;
  });

  const displayValue = selectedLabel
    ? typeof selectedLabel === "string"
      ? selectedLabel
      : selectedLabel.label
    : value || placeholder;
  const [isOpen, setIsOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (
        dropdownRef.current &&
        !dropdownRef.current.contains(event.target as Node)
      ) {
        setIsOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  return (
    <div className="mb-3" ref={dropdownRef}>
      <label className="block text-sm font-medium text-gray-900 mb-1 font-inter">
        {label}
        {required && <span className="text-red-500">*</span>}
      </label>
      <div className="relative">
        {leftIcon && (
          <div className="absolute inset-y-0 left-0 flex items-center pl-3">
            {typeof leftIcon === 'string' ? (
              <img src={leftIcon} className="w-5 h-5" alt="left icon" />
            ) : (
              leftIcon
            )}
          </div>
        )}
        <div
          className={`flex items-center justify-between w-full h-[36px] border rounded-lg  placeholder:text-[#737373]
          ${leftIcon ? "pl-10" : "pl-3"} pr-3 cursor-pointer font-inter text-sm
          ${value ? "text-gray-900" : "text-[#737373]"}
          ${isOpen ? "border-blue-500" : "border-gray-300"}`}
          onClick={() => setIsOpen((prev) => !prev)}
        >
          <span>{displayValue}</span>
          {typeof dropdownIcon === 'string' ? (
            <img
              src={dropdownIcon}
              className={`w-4 h-4 transition-transform ${isOpen ? "rotate-180" : ""
                }`}
              alt="dropdown icon"
            />
          ) : (
            <div className={`transition-transform ${isOpen ? "rotate-180" : ""}`}>
              {dropdownIcon}
            </div>
          )}
        </div>

        {isOpen && (
          <div className="absolute z-10 w-full mt-1 bg-white text-sm font-inter shadow-md rounded-md">
            {options.map((item) => {
              const optionLabel = typeof item === "string" ? item : item.label;
              const optionValue = typeof item === "string" ? item : item.value;
              return (
                <div
                  key={optionValue}
                  className="px-2 h-[30px] flex items-center justify-between cursor-pointer hover:bg-gray-50"
                  onClick={() => {
                    onChange(optionValue);
                    setIsOpen(false);
                  }}
                >
                  {optionLabel}
                  {value === optionValue && selectedIcon && (
                    typeof selectedIcon === 'string' ? (
                      <img src={selectedIcon} className="w-4 h-4 mr-1" alt="selected icon" />
                    ) : (
                      <div className="mr-1">{selectedIcon}</div>
                    )
                  )}
                </div>
              );
            })}
          </div>
        )}
      </div>
      {error && <p className="text-red-500 text-xs mt-1">{error}</p>}
    </div>
  );
};

export default CustomDropdown;
