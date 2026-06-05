import React from "react";

interface EmptyStateProps {
  title: string;
  description?: string;
  icon: React.ReactNode;
  action?: React.ReactNode;
}

const EmptyState: React.FC<EmptyStateProps> = ({
  title,
  description,
  icon,
  action,
}) => {
  return (
    <div className="flex flex-col items-center justify-center text-center w-full h-full min-h-[430px]">
      <div className="mb-4 scale-[1.8] -mt-[50px]">{icon}</div>
      <h3 className="text-gray-800 font-meium text-sm -mt-[70px]">{title}</h3>
      {description && (
        <p className="text-gray-500 text-sm mt-1">{description}</p>
      )}
      {action && <div className="mt-4">{action}</div>}
    </div>
  );
};

export default EmptyState;
