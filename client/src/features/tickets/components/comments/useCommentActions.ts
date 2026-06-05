import { useState } from "react";
import type { AppDispatch } from "../../../../app/store";
import {
  createComment,
  updateComment,
  deleteComment as deleteCommentAction,
} from "../../ticketsSlice";
import { showToast } from "../../../../components/ui/Toast";
import { commentSchema } from "../../ticketSchema";

export const useCommentActions = (dispatch: AppDispatch, ticketId?: string) => {
  const [newComment, setNewComment] = useState("");
  const [replyingTo, setReplyingTo] = useState<string | null>(null);
  const [replyText, setReplyText] = useState("");
  const [editingCommentId, setEditingCommentId] = useState<string | null>(null);
  const [editingCommentText, setEditingCommentText] = useState("");
  const [deleteModalState, setDeleteModalState] = useState<{
    isOpen: boolean;
    commentId?: string;
    ticketId?: string;
  }>({ isOpen: false });

  const handleSave = () => {
    if (!ticketId) return;
    const result = commentSchema.safeParse({ text: newComment });
    if (!result.success) {
      showToast({ message: result.error.issues[0].message, type: "error" });
      return;
    }

    let replyToUserId = undefined;
    dispatch(
      createComment({
        ticketId,
        comment: newComment.trim(),
        replyToUserId,
      }),
    );
    setNewComment("");
  };

  const handleSaveReply = (parentId: string, parentUserId: string) => {
    if (!ticketId) return;
    const result = commentSchema.safeParse({ text: replyText });
    if (!result.success) {
      showToast({ message: result.error.issues[0].message, type: "error" });
      return;
    }

    dispatch(
      createComment({
        ticketId,
        comment: replyText.trim(),
        rootCommentId: parentId,
        replyToUserId: parentUserId,
      }),
    );
    setReplyingTo(null);
    setReplyText("");
  };

  const startEditingComment = (comment: any) => {
    setEditingCommentId(comment.id);
    setEditingCommentText(comment.text);
  };

  const cancelEditing = () => {
    setEditingCommentId(null);
    setEditingCommentText("");
  };

  const handleSaveEdit = (commentId: string) => {
    const result = commentSchema.safeParse({ text: editingCommentText });
    if (!result.success) {
      showToast({ message: result.error.issues[0].message, type: "error" });
      return;
    }

    dispatch(
      updateComment({
        commentId,
        comment: editingCommentText.trim(),
      }),
    );
    cancelEditing();
  };

  const handleDeleteConfirm = () => {
    if (!deleteModalState.commentId) return;
    dispatch(
      deleteCommentAction({
        commentId: deleteModalState.commentId,
      }),
    );
    setDeleteModalState({ isOpen: false });
  };

  return {
    newComment,
    setNewComment,
    replyingTo,
    setReplyingTo,
    replyText,
    setReplyText,
    editingCommentId,
    setEditingCommentId,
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
  };
};
