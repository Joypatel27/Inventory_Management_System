import React from "react";

interface PagesHeaderProps {
  title: string;
  children?: React.ReactNode;
}
const PagesHeader = ({ title, children }: PagesHeaderProps) => {
  return (
    <div className="flex items-center justify-between font-sans mb-4 h-[33px]">
      <h1 className="text-xl font-semibold text-gray-800">{title}</h1>
      <div className="flex gap-2">{children}</div>
    </div>
  );
};

export default PagesHeader;
