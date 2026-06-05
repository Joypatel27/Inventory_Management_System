import React from "react";
import type { CommentItem as CommentType } from "../../types/ticket";
import ReactionBar from "./ReactionBar";

interface ReplyItemProps {
  reply: CommentType;
  displayName: string;
  currentUserInitials: string;
  getInitials: (name: string) => string;
  formatDate: (date: string) => string;
  editingCommentId: string | null;
  editingCommentText: string;
  setEditingCommentText: (text: string) => void;
  handleSaveEdit: (commentId: string) => void;
  cancelEditing: () => void;
  reactions: Array<{
    emoji: string;
    count: number;
    userReacted: boolean;
  }>;
  onToggleReaction: (emoji: string) => void;
  onEdit: () => void;
  onDelete: () => void;
  onEmojiPickerToggle: (rect: DOMRect) => void;
  getDisplayName?: (userId: string, fallback?: string) => string;
}

const ReplyItem: React.FC<ReplyItemProps> = ({
  reply,
  displayName,
  currentUserInitials,
  getInitials,
  formatDate,
  editingCommentId,
  editingCommentText,
  setEditingCommentText,
  handleSaveEdit,
  cancelEditing,
  reactions,
  onToggleReaction,
  onEdit,
  onDelete,
  onEmojiPickerToggle,
  getDisplayName,
}) => {
  const isReplyCurrentUser = reply.userId === currentUserInitials;
  const isReplyRightSide = isReplyCurrentUser;

  return (
    <div
      className={`flex gap-3 relative z-10 ml-10 ${isReplyRightSide ? "flex-row-reverse" : "flex-row"}`}
    >
      <div
        className={`absolute ${isReplyRightSide ? "right-[-25px]" : "left-[-25px]"} top-4 w-[25px] h-[1px] bg-gray-200 z-0`}
      />
      <div className="w-8 h-8 rounded-full bg-[#1e3a8a] text-white flex items-center justify-center text-[12px] font-medium shrink-0 shadow-sm mt-0.5 relative z-10">
        {getInitials(displayName)}
      </div>
      <div
        className={`flex-1 ${isReplyRightSide ? "text-right" : "text-left"}`}
      >
        <div
          className={`mb-1 flex ${isReplyRightSide ? "justify-end" : "justify-start"} items-center`}
        >
          {isReplyRightSide ? (
            <>
              <span className="text-[11px] text-gray-400 mr-2">
                {formatDate(reply.createdAt)}
              </span>
              <span className="text-[13px] font-medium text-gray-800">
                {displayName}
              </span>
            </>
          ) : (
            <>
              <span className="text-[13px] font-medium text-gray-800 mr-2">
                {displayName}
              </span>
              <span className="text-[11px] text-gray-400">
                {formatDate(reply.createdAt)}
              </span>
            </>
          )}
        </div>
        {editingCommentId === reply.id ? (
          <div className="space-y-3">
            <textarea
              value={editingCommentText}
              onChange={(e) => setEditingCommentText(e.target.value)}
              rows={3}
              className="w-full rounded-md border border-gray-200 p-3 text-sm text-gray-700 focus:border-blue-500 focus:outline-none"
            />
            <div className="flex flex-wrap gap-2 justify-end">
              <button
                onClick={() => handleSaveEdit(reply.id)}
                className="px-4 py-2 bg-blue-600 text-white text-sm rounded-md hover:bg-blue-700 transition-colors"
              >
                Save
              </button>
              <button
                onClick={cancelEditing}
                className="px-4 py-2 border border-gray-200 text-gray-700 text-sm rounded-md hover:bg-gray-50 transition-colors"
              >
                Cancel
              </button>
            </div>
          </div>
        ) : (
          <>
            <p className="text-[13px] text-gray-600 mb-0">
              {reply.replyToUserId && (
                <span
                  className={`bg-blue-600 text-white px-2 py-0.5 rounded-full text-[11px] inline-block ${isReplyRightSide ? "ml-1.5" : "mr-1.5"}`}
                >
                  @
                  {getDisplayName
                    ? getDisplayName(reply.replyToUserId, reply.replyToUserId)
                    : reply.replyToUserId}
                </span>
              )}
              {reply.text}
            </p>
            <ReactionBar
              item={reply}
              isRightSide={isReplyRightSide}
              reactions={reactions}
              onReply={() => {}}
              onToggleReaction={onToggleReaction}
              onEdit={onEdit}
              onDelete={onDelete}
              onEmojiPickerToggle={onEmojiPickerToggle}
            />
          </>
        )}
      </div>
    </div>
  );
};

export default ReplyItem;
