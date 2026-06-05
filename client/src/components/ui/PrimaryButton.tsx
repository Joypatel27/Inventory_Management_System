import React from "react";
interface PrimaryButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  text: string;
  className?: string;
}
export const PrimaryButton = ({
  text,
  onClick,
  type = "button",
  disabled = false,
  className = "",
  ...props
}: PrimaryButtonProps) => {
  return (
    <button
      type={type}
      className={`w-full h-[42px] bg-blue-600 hover:bg-blue-700 text-white font-medium rounded-lg text-sm px-5 py-2.5 text-center ${className}`}
      onClick={onClick}
      disabled={disabled}
      {...props}
    >
      {text}
    </button>
  );
};
