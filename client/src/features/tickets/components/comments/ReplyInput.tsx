import React from "react";

interface ReplyInputProps {
  value: string;
  onChange: (value: string) => void;
  onSubmit: () => void;
  onCancel: () => void;
  displayName: string;
  currentUserInitials: string;
}

const ReplyInput: React.FC<ReplyInputProps> = ({
  value,
  onChange,
  onSubmit,
  onCancel,
  displayName,
  currentUserInitials,
}) => {
  return (
    <div className="flex gap-3 relative z-10 ml-10 mt-4">
      <div className="absolute left-[-25px] top-4 w-[25px] h-[1px] bg-gray-200 z-0" />
      <div className="w-8 h-8 rounded-full bg-[#1e3a8a] text-white flex items-center justify-center text-[12px] font-medium shrink-0 shadow-sm mt-0.5 relative z-10">
        {currentUserInitials}
      </div>
      <div className="flex-1">
        <div className="text-[11px] text-gray-500 mb-1.5">
          Replying to {displayName}
        </div>
        <div className="w-full border border-gray-200 rounded-md p-2 flex flex-wrap items-center gap-1.5 min-h-[50px] focus-within:ring-1 focus-within:ring-blue-500 bg-white">
          <span className="bg-blue-600 text-white px-2 py-0.5 rounded-full text-[11px] shrink-0">
            @{displayName}
          </span>
          <textarea
            autoFocus
            value={value}
            onChange={(e) => onChange(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter" && !e.shiftKey) {
                e.preventDefault();
                onSubmit();
              }
            }}
            className="flex-1 min-w-[100px] outline-none text-[13px] text-gray-700 resize-none h-[22px] overflow-hidden leading-snug bg-transparent"
            placeholder="Type your reply..."
            rows={1}
          />
        </div>
        <div className="flex items-center gap-2 mt-2">
          <button
            onClick={onSubmit}
            className="px-4 py-1.5 bg-blue-600 text-white text-[12px] font-medium rounded shadow-sm hover:bg-blue-700 transition-colors"
          >
            Save
          </button>
          <button
            onClick={onCancel}
            className="px-4 py-1.5 border border-gray-200 text-gray-700 text-[12px] font-medium rounded shadow-sm hover:bg-gray-50 transition-colors"
          >
            Cancel
          </button>
        </div>
      </div>
    </div>
  );
};

export default ReplyInput;
