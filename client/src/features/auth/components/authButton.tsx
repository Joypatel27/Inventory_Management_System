import React from "react";

interface ButtonProps {
  text: string;
  onClick?: () => void;
  type?: "button" | "submit";
}

const Button: React.FC<ButtonProps> = ({
  text,
  onClick,
  type = "button",
}) => {
  return (
    <button
      type={type}
      onClick={onClick}
      className="
        w-full
        mt-3
        py-2
        rounded-md
        bg-blue-600
        text-white
        font-semibold
        hover:bg-blue-700
        transition
      "
    >
      {text}
    </button>
  );
};

export default Button;