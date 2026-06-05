import React from "react";

interface InputFeildProps {
  label: string;
  type: string;
  placeholder: string;
  icon?: string | React.ReactNode;
  leftIcon?: React.ReactNode;
  value: string;
  onChange: React.ChangeEventHandler<HTMLInputElement>;
}

const InputFeild = ({
  label,
  type,
  placeholder,
  icon,
  leftIcon,
  value,
  onChange,
}: InputFeildProps) => {
  const iconContent = leftIcon ?? icon;
  const hasIcon = Boolean(iconContent);

  return (
    <div className="mb-3">
      <label
        className="block text-sm font-medium text-gray-900 mb-1"
        style={{ fontFamily: "Inter" }}
      >
        {label}
      </label>
      <div className="relative">
        {hasIcon && (
          <div className="absolute inset-y-0 left-0 flex items-center pl-3 pointer-events-none">
            {typeof iconContent === "string" ? (
              iconContent === "mail" ? (
                <div className="w-5 h-5 flex items-center justify-center">
                  <svg
                    width="16"
                    height="16"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    className="text-gray-500"
                  >
                    <rect width="20" height="16" x="2" y="4" rx="2" />
                    <path d="m22 7-8.97 5.7a1.94 1.94 0 0 1-2.06 0L2 7" />
                  </svg>
                </div>
              ) : iconContent.includes("fa-") ? (
                <i
                  className={`${iconContent} text-gray-400 text-lg w-5 h-5 flex items-center justify-center`}
                ></i>
              ) : (
                <img
                  src={iconContent}
                  alt="icon"
                  className="input-svg w-5 h-5 text-gray-400"
                />
              )
            ) : (
              <>{iconContent}</>
            )}
          </div>
        )}

        <input
          type={type}
          className={`block w-full h-[36px] border border-gray-300 text-gray-900 text-sm rounded-lg focus:ring-0 focus:border-gray-300 p-2.5 outline-none transition-colors placeholder:text-[#737373] ${hasIcon ? "pl-10" : "pl-3"}`}
          placeholder={placeholder}
          value={value}
          onChange={onChange}
        />
      </div>
    </div>
  );
};

export default InputFeild;
