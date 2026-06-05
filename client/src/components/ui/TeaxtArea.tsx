import React from "react";

interface TextAreaFieldProps {
  label?: string;
  placeholder?: string;
  value: string;
  onChange: (e: React.ChangeEvent<HTMLTextAreaElement>) => void;
  rows?: number;
  required?: boolean;
  className?: string;
  error?: string;
}

const TextArea: React.FC<TextAreaFieldProps> = ({
  label,
  placeholder,
  value,
  onChange,
  rows = 4,
  required = false,
  className = "",
  error,
}) => {
  return (
    <div className="flex flex-col gap-1 w-full mt-1">
      {label && (
        <label className="text-sm font-medium text-gray-800">
          {label} {required && <span className="text-red-500">*</span>}
        </label>
      )}

      <textarea
        placeholder={placeholder}
        value={value}
        onChange={onChange}
        rows={rows}
        className={`w-full border ${error ? 'border-red-500' : 'border-gray-300'} rounded-md p-2 text-sm outline-none focus:border-gray-400 resize-none ${className}`}
      />
      {error && <p className="text-red-500 text-xs mt-1">{error}</p>}
    </div>
  );
};

export default TextArea;
