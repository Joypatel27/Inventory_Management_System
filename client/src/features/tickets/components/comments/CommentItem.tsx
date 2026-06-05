import React from "react";
import type { CommentItem as CommentType } from "../../types/ticket";
import ReactionBar from "./ReactionBar";
import ReplyInput from "./ReplyInput";
import ReplyItem from "./ReplyItem";

interface CommentItemProps {
  comment: CommentType;
  isRightSide: boolean;
  displayName: string;
  currentUserInitials: string;
  getInitials: (name: string) => string;
  formatDate: (date: string) => string;
  editingCommentId: string | null;
  editingCommentText: string;
  setEditingCommentText: (text: string) => void;
  handleSaveEdit: (commentId: string) => void;
  cancelEditing: () => void;
  replyingTo: string | null;
  replyText: string;
  setReplyText: (text: string) => void;
  handleSaveReply: (parentId: string, parentUserId: string) => void;
  setReplyingTo: (id: string | null) => void;
  reactions: Array<{ emoji: string; count: number; userReacted: boolean }>;
  onReply: () => void;
  onToggleReaction: (emoji: string) => void;
  onEdit: () => void;
  onDelete: () => void;
  onEmojiPickerToggle: (rect: DOMRect) => void;
  replies?: CommentType[];
  localReactions?: Record<
    string,
    Array<{ emoji: string; count: number; userReacted: boolean }>
  >;
  onEditReply: (reply: CommentType) => void;
  onDeleteReply: (replyId: string) => void;
  getDisplayName?: (userId: string, fallback?: string) => string;
}

const CommentItem: React.FC<CommentItemProps> = ({
  comment,
  isRightSide,
  displayName,
  currentUserInitials,
  getInitials,
  formatDate,
  editingCommentId,
  editingCommentText,
  setEditingCommentText,
  handleSaveEdit,
  cancelEditing,
  replyingTo,
  replyText,
  setReplyText,
  handleSaveReply,
  setReplyingTo,
  reactions,
  onReply,
  onToggleReaction,
  onEdit,
  onDelete,
  onEmojiPickerToggle,
  replies = [],
  localReactions = {}, 
  onEditReply, 
  onDeleteReply, 
  getDisplayName, 
}) => {
  return (
    <div className="relative">
      <div
        className={`flex gap-3 relative z-10 bg-white ${isRightSide ? "flex-row-reverse" : "flex-row"}`}
      >
        <div className="w-8 h-8 rounded-full bg-[#1e3a8a] text-white flex items-center justify-center text-[12px] font-medium shrink-0 shadow-sm mt-0.5 relative z-10">
          {getInitials(displayName)}
        </div>
        <div className={`flex-1 ${isRightSide ? "text-right" : "text-left"}`}>
          <div
            className={`mb-1 flex ${isRightSide ? "justify-end" : "justify-start"} items-center`}
          >
            {isRightSide ? (
              <>
                <span className="text-[11px] text-gray-400 mr-2">
                  {formatDate(comment.createdAt)}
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
                  {formatDate(comment.createdAt)}
                </span>
              </>
            )}
          </div>
          {editingCommentId === comment.id ? (
            <div className="space-y-3">
              <textarea
                value={editingCommentText}
                onChange={(e) => setEditingCommentText(e.target.value)}
                rows={3}
                className="w-full rounded-md border border-gray-200 p-3 text-sm text-gray-700 focus:border-blue-500 focus:outline-none"
              />
              <div className="flex flex-wrap gap-2 justify-end">
                <button
                  onClick={() => handleSaveEdit(comment.id)}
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
              <p className="text-[13px] text-gray-600 mb-0">{comment.text}</p>
              <ReactionBar
                item={comment}
                isRightSide={isRightSide}
                reactions={reactions}
                onReply={onReply}
                onToggleReaction={onToggleReaction}
                onEdit={onEdit}
                onDelete={onDelete}
                onEmojiPickerToggle={onEmojiPickerToggle}
              />
            </>
          )}
        </div>
      </div>

      {/* Replies */}
      {(replies.length > 0 || replyingTo === comment.id) && (
        <div className="mt-4 relative">
          <div className="absolute left-[15px] top-[-30px] bottom-4 w-[1px] bg-gray-200 z-0" />
          <div className="space-y-4 pt-1">
            {replies.map((reply) => {
              const replyDisplayName = getDisplayName
                ? getDisplayName(reply.userId, reply.userName)
                : reply.userName || reply.userId;

              return (
                <ReplyItem
                  key={reply.id}
                  reply={reply}
                  displayName={replyDisplayName}
                  currentUserInitials={currentUserInitials}
                  getInitials={getInitials}
                  formatDate={formatDate}
                  editingCommentId={editingCommentId}
                  editingCommentText={editingCommentText}
                  setEditingCommentText={setEditingCommentText}
                  handleSaveEdit={handleSaveEdit}
                  cancelEditing={cancelEditing}
                  reactions={localReactions[reply.id] || []} 
                  onToggleReaction={(emoji) => onToggleReaction(emoji)}
                  onEdit={() => onEditReply(reply)}
                  onDelete={() => onDeleteReply(reply.id)}
                  onEmojiPickerToggle={onEmojiPickerToggle}
                  getDisplayName={getDisplayName}
                />
              );
            })}

            {replyingTo === comment.id && (
              <ReplyInput
                value={replyText}
                onChange={setReplyText}
                onSubmit={() => handleSaveReply(comment.id, comment.userId)}
                onCancel={() => {
                  setReplyingTo(null);
                  setReplyText("");
                }}
                displayName={displayName}
                currentUserInitials={currentUserInitials}
              />
            )}
          </div>
        </div>
      )}
    </div>
  );
};

export default CommentItem;
