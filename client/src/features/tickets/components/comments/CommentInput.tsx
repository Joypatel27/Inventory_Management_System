import React from "react";

interface CommentInputProps {
  value: string;
  onChange: (value: string) => void;
  onSubmit: () => void;
  isExpanded?: boolean;
  currentUserInitials: string;
}

const CommentInput: React.FC<CommentInputProps> = ({
  value,
  onChange,
  onSubmit,
  isExpanded = false,
  currentUserInitials,
}) => {
  return (
    <div
      className={`pt-0.5 mt-0.5 border-t border-gray-100 flex gap-3 shrink-0 ${
        isExpanded ? "items-start" : "items-center"
      }`}
    >
      <div className="w-8 h-8 rounded-full bg-[#1e3a8a] text-white flex items-center justify-center text-[12px] font-medium shrink-0 shadow-sm">
        {currentUserInitials}
      </div>
      <div className="flex-1">
        <textarea
          value={value}
          onChange={(e) => onChange(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "Enter" && !e.shiftKey) {
              e.preventDefault();
              onSubmit();
            }
          }}
          placeholder="Share an update or ask a question."
          className="w-full border border-gray-200 rounded-md p-2.5 text-[13px] text-gray-700 focus:outline-none focus:ring-1 focus:ring-blue-500 resize-none overflow-hidden"
          rows={isExpanded ? 2 : 1}
          style={{ minHeight: isExpanded ? "60px" : "40px" }}
        />
        {isExpanded && (
          <div className="flex items-center gap-2 mt-2 justify-end">
            <button
              onClick={onSubmit}
              className="px-5 py-1.5 bg-blue-600 text-white text-[12px] font-medium rounded shadow-sm hover:bg-blue-700 transition-colors"
            >
              Save
            </button>
            <button
              onClick={() => onChange("")}
              className="px-4 py-1.5 border border-gray-200 text-gray-700 text-[12px] font-medium rounded shadow-sm hover:bg-gray-50 transition-colors"
            >
              Cancel
            </button>
          </div>
        )}
      </div>
    </div>
  );
};

export default CommentInput;
