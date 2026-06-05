import { useState, useEffect } from "react";
import { MessageSquare } from "lucide-react";
import DeleteTicketModal from "./DeleteTicketModal";
import { useDispatch, useSelector } from "react-redux";
import type { RootState, AppDispatch } from "../../../app/store";
import { fetchComments } from "../ticketsSlice";
import { getUserInfo } from "../../../services/settingsApi";
import { useCommentReactions } from "./comments/useCommentReactions";
import { useCommentActions } from "./comments/useCommentActions";
import CommentInput from "./comments/CommentInput";
import CommentItem from "./comments/CommentItem";
import EmojiPickerPortal from "./comments/EmojiPickerPortal";
import { useCommentSocket } from "../../../hooks/useCommentSocket";

const Comment = ({
  isExpanded = false,
  disableInternalScroll = false,
}: {
  isExpanded?: boolean;
  disableInternalScroll?: boolean;
}) => {
  const dispatch = useDispatch<AppDispatch>();
  const ticket = useSelector(
    (state: RootState) => state.tickets.selectedTicket,
  );
  const rawComments = useSelector((state: RootState) => state.tickets.comments);
  const commentsLoading = useSelector(
    (state: RootState) => state.tickets.commentsLoading,
  );

  const currentUser = getUserInfo();
  const currentUserId = localStorage.getItem("user_id") || currentUser;

  const [emojiPickerState, setEmojiPickerState] = useState<{
    id: string;
    rect?: DOMRect;
  } | null>(null);

  const { localReactions, toggleReaction, refetchReaction } = useCommentReactions(
    rawComments,
    currentUserId,
  );
  const {
    newComment,
    setNewComment,
    replyingTo,
    setReplyingTo,
    replyText,
    setReplyText,
    editingCommentId,
    editingCommentText,
    setEditingCommentText,
    deleteModalState,
    setDeleteModalState,
    handleSave,
    handleSaveReply,
    startEditingComment,
    cancelEditing,
    handleSaveEdit,
    handleDeleteConfirm,
  } = useCommentActions(dispatch, ticket?.id);

  useEffect(() => {
    if (ticket?.id) {
      dispatch(fetchComments(ticket.id));
    }
  }, [ticket?.id, dispatch]);

  useCommentSocket(ticket?.id, (commentId) => {
    refetchReaction(commentId);
  });

  const rootComments = rawComments.filter(
    (c) => !c.rootCommentId && !c.isDeleted,
  );
  const getReplies = (commentId: string) =>
    rawComments.filter((c) => c.rootCommentId === commentId && !c.isDeleted);

  const formatDate = (dateStr: string) => {
    if (!dateStr) return "";
    const d = new Date(dateStr);
    return `${d.getDate()} ${d.toLocaleString("default", { month: "long" })} ${String(d.getFullYear()).slice(2)} at ${d.getHours()}:${String(d.getMinutes()).padStart(2, "0")}`;
  };

  const getInitials = (userId: string) =>
    userId?.slice(0, 2).toUpperCase() || "U";

  const getDisplayName = (userId: string, fallback?: string) => {
    const existingComment = rawComments.find((c) => c.userId === userId);
    if (
      existingComment &&
      existingComment.userName !== existingComment.userId
    ) {
      return existingComment.userName;
    }
    return fallback || userId || "User";
  };

  const handleEmojiPickerToggle = (rect: DOMRect, commentId: string) => {
    if (emojiPickerState?.id === commentId) {
      setEmojiPickerState(null);
    } else {
      setEmojiPickerState({ id: commentId, rect });
    }
  };

  const handleEmojiClick = (emoji: string) => {
    if (emojiPickerState?.id) {
      toggleReaction(emojiPickerState.id, emoji);
      setEmojiPickerState(null);
    }
  };

  return (
    <div
      className={`border border-gray-200 rounded-lg py-4 px-4 shadow-sm bg-white flex flex-col ${
        disableInternalScroll ? "" : "h-full overflow-hidden"
      } ${!isExpanded && !disableInternalScroll ? "max-h-[280px]" : ""}`}
    >
      <div className="flex items-center gap-1.5 mb-4 shrink-0">
        <MessageSquare className="w-4 h-4 text-gray-700" />
        <h3 className="text-[14px] font-semibold text-gray-800">Comments</h3>
      </div>

      <div
        className={`flex-1 ${
          disableInternalScroll ? "" : "overflow-y-auto styled-scrollbar"
        } pr-2 space-y-6 pb-4 relative min-h-0`}
      >
        {commentsLoading ? (
          <p className="text-[12px] text-gray-400">Loading comments...</p>
        ) : rootComments.length === 0 ? (
          <p className="text-[12px] text-gray-400">No comments yet.</p>
        ) : (
          rootComments.map((comment) => {
            const isCurrentUser = comment.userId === currentUserId;
            const isRightSide = isCurrentUser;
            const displayName = getDisplayName(
              comment.userId,
              comment.userName,
            );
            const reactions = localReactions[comment.id] || [];

            return (
              <CommentItem
                key={comment.id}
                comment={comment}
                isRightSide={isRightSide}
                displayName={displayName}
                currentUserInitials={getInitials(
                  getDisplayName(currentUserId, currentUser),
                )}
                getInitials={getInitials}
                formatDate={formatDate}
                editingCommentId={editingCommentId}
                editingCommentText={editingCommentText}
                setEditingCommentText={setEditingCommentText}
                handleSaveEdit={handleSaveEdit}
                cancelEditing={cancelEditing}
                replyingTo={replyingTo}
                replyText={replyText}
                setReplyText={setReplyText}
                handleSaveReply={handleSaveReply}
                setReplyingTo={setReplyingTo}
                reactions={reactions}
                localReactions={localReactions}
                getDisplayName={getDisplayName}
                onReply={() => setReplyingTo(comment.id)}
                onToggleReaction={(emoji: string) =>
                  toggleReaction(comment.id, emoji)
                }
                onEdit={() => startEditingComment(comment)}
                onDelete={() =>
                  setDeleteModalState({
                    isOpen: true,
                    commentId: comment.id,
                    ticketId: ticket?.id,
                  })
                }
                onEditReply={(reply) => startEditingComment(reply)}
                onDeleteReply={(replyId) =>
                  setDeleteModalState({
                    isOpen: true,
                    commentId: replyId,
                    ticketId: ticket?.id,
                  })
                }
                onEmojiPickerToggle={(rect: DOMRect) =>
                  handleEmojiPickerToggle(rect, comment.id)
                }
                replies={getReplies(comment.id)}
              />
            );
          })
        )}
      </div>

      <CommentInput
        value={newComment}
        onChange={setNewComment}
        onSubmit={handleSave}
        isExpanded={isExpanded}
        currentUserInitials={getInitials(
          getDisplayName(currentUserId, currentUser),
        )}
      />

      <EmojiPickerPortal
        isOpen={!!emojiPickerState}
        rect={emojiPickerState?.rect}
        onEmojiClick={handleEmojiClick}
        onClose={() => setEmojiPickerState(null)}
      />

      <DeleteTicketModal
        isOpen={deleteModalState.isOpen}
        onClose={() => setDeleteModalState({ isOpen: false })}
        onConfirm={handleDeleteConfirm}
        title="Delete comment?"
        message={
          <>
            Are you sure you want to delete this comment?
            <br />
            This change will be applied to your profile.
          </>
        }
      />
    </div>
  );
};
export default Comment;
