import React from "react";
import { CornerUpLeft, ThumbsUp, SmilePlus, Edit2, Trash2 } from "lucide-react";
import type { CommentItem } from "../../types/ticket";

interface ReactionBarProps {
  item: CommentItem;
  isRightSide: boolean;
  reactions: Array<{
    emoji: string;
    count: number;
    userReacted: boolean;
  }>;
  onReply: () => void;
  onToggleReaction: (emoji: string) => void;
  onEdit: () => void;
  onDelete: () => void;
  onEmojiPickerToggle: (rect: DOMRect) => void;
}

const ReactionBar: React.FC<ReactionBarProps> = ({
  item,
  isRightSide,
  reactions,
  onReply,
  onToggleReaction,
  onEdit,
  onDelete,
  onEmojiPickerToggle,
}) => {
  const hasThumbsUp = reactions.some((r) => r.emoji === "👍");

  return (
    <div
      className={`flex flex-wrap items-center gap-3 text-gray-500 mt-1 relative ${isRightSide ? "justify-end" : "justify-start"}`}
    >
      <button
        onClick={onReply}
        className="hover:text-gray-800 transition-colors"
      >
        <CornerUpLeft className="w-[15px] h-[15px]" />
      </button>
      {reactions.map((reaction) => (
        <button
          key={reaction.emoji}
          onClick={() => onToggleReaction(reaction.emoji)}
          className={`flex items-center gap-1.5 px-2 py-0.5 rounded-md border text-[12px] font-medium transition-colors ${
            reaction.userReacted
              ? "bg-blue-50 border-blue-400 text-blue-600"
              : "bg-gray-50 border-gray-200 text-gray-600 hover:bg-gray-100"
          }`}
        >
          <span className="text-[14px]">{reaction.emoji}</span>
          <span>{reaction.count}</span>
        </button>
      ))}

      {!hasThumbsUp && (
        <button
          onClick={() => onToggleReaction("👍")}
          className="hover:text-gray-800 transition-colors"
        >
          <ThumbsUp className="w-[15px] h-[15px]" />
        </button>
      )}

      <div className="relative mt-1">
        <button
          onClick={(e) => {
            e.stopPropagation();
            const rect = e.currentTarget.getBoundingClientRect();
            onEmojiPickerToggle(rect);
          }}
          className="hover:text-gray-800 transition-colors"
        >
          <SmilePlus className="w-[15px] h-[15px]" />
        </button>
      </div>

      <button
        onClick={onEdit}
        className="hover:text-gray-800 transition-colors"
      >
        <Edit2 className="w-[15px] h-[15px]" />
      </button>
      <button
        onClick={onDelete}
        className="hover:text-gray-800 transition-colors"
      >
        <Trash2 className="w-[15px] h-[15px]" />
      </button>
    </div>
  );
};
export default ReactionBar;
