import React from "react";
interface InputFeildProps {
  label: string;
  type: string;
  placeholder: string;
  value: string;
  onChange: React.ChangeEventHandler<HTMLInputElement>;
  required?: boolean;
  error?: string;
}
const InputFeild: React.FC<InputFeildProps> = ({
  label,
  type,
  placeholder,
  value,
  onChange,
  required,
  error,
}) => {
  return (
    <div className="mb-3">
      <label
        className="block text-sm font-medium text-gray-900 mb-1"
        style={{ fontFamily: "Inter" }}
      >
        {label} {required && <span className="text-red-500">*</span>}
      </label>
      <div className="relative">
        <input
          type={type}
          className={`block w-full h-[36px] border border-gray-300 text-gray-900 text-sm rounded-lg focus:ring-0 focus:border-gray-300 p-2.5 outline-none transition-colors placeholder:text-[#737373] `}
          placeholder={placeholder}
          value={value}
          onChange={onChange}
          required={required}
        />
      </div>
      {error && <p className="text-red-500 text-xs mt-1">{error}</p>}
    </div>
  );
};

export default InputFeild;
