import { useState, useEffect, useRef } from "react";
import {
  getReactionsApi,
  addReactionApi,
  removeReactionApi,
} from "../../../../services/ticketApi";
import type { CommentItem } from "../../types/ticket";

type Reaction = {
  emoji: string;
  count: number;
  userReacted: boolean;
};

type LocalReactions = Record<string, Reaction[]>;

export const useCommentReactions = (
  comments: CommentItem[],
  currentUserId: string,
) => {
  const [localReactions, setLocalReactions] = useState<LocalReactions>({});
  const fetchedCommentsRef = useRef<Set<string>>(new Set());

  useEffect(() => {
    if (!comments || comments.length === 0) return;

    const fetchNewReactions = async () => {
      const newMap: LocalReactions = {};
      let updated = false;

      await Promise.all(
        comments.map(async (c) => {
          if (fetchedCommentsRef.current.has(c.id)) return; // Skip if already fetched

          try {
            const res = await getReactionsApi(c.id);

            const grouped: Record<
              string,
              { count: number; userReacted: boolean }
            > = {};
            res.forEach((r: any) => {
              if (!grouped[r.emoji]) {
                grouped[r.emoji] = { count: 0, userReacted: false };
              }
              grouped[r.emoji].count += 1;
              if (r.user_id === currentUserId) {
                grouped[r.emoji].userReacted = true;
              }
            });

            newMap[c.id] = Object.keys(grouped).map((emoji) => ({
              emoji,
              count: grouped[emoji].count,
              userReacted: grouped[emoji].userReacted,
            }));

            fetchedCommentsRef.current.add(c.id);
            updated = true;
          } catch (e) {
            console.error(`Failed to fetch reactions for comment ${c.id}`);
          }
        }),
      );

      if (updated) {
        setLocalReactions((prev) => ({ ...prev, ...newMap }));
      }
    };

    fetchNewReactions();
  }, [comments, currentUserId]);

  const toggleReaction = async (commentId: string, emoji: string) => {
    // Determine the current state before updating
    const existingReaction = localReactions[commentId]?.find(
      (r) => r.emoji === emoji,
    );
    const hasReacted = existingReaction?.userReacted || false;

    // Optimistic UI update
    setLocalReactions((prev) => {
      const reactions = prev[commentId] || [];
      const existing = reactions.find((r) => r.emoji === emoji);
      if (existing) {
        if (existing.userReacted) {
          // Remove reaction
          return {
            ...prev,
            [commentId]: reactions
              .map((r) =>
                r.emoji === emoji
                  ? { ...r, count: r.count - 1, userReacted: false }
                  : r,
              )
              .filter((r) => r.count > 0),
          };
        } else {
          // Add reaction (user hasn't reacted but others have)
          return {
            ...prev,
            [commentId]: reactions.map((r) =>
              r.emoji === emoji
                ? { ...r, count: r.count + 1, userReacted: true }
                : r,
            ),
          };
        }
      } else {
        // Add new reaction (no one has reacted with this emoji)
        return {
          ...prev,
          [commentId]: [...reactions, { emoji, count: 1, userReacted: true }],
        };
      }
    });

    // API Call
    try {
      if (hasReacted) {
        await removeReactionApi(commentId, emoji);
      } else {
        await addReactionApi(commentId, emoji);
      }
    } catch (e) {
      console.error("Failed to toggle reaction on backend", e);
    }
  };

  const refetchReaction = (commentId: string) => {
    // Remove from fetched set so it gets re-fetched
    fetchedCommentsRef.current.delete(commentId);

    // Trigger re-fetch by finding the comment and fetching reactions
    getReactionsApi(commentId)
      .then((res) => {
        const grouped: Record<string, { count: number; userReacted: boolean }> = {};
        res.forEach((r: any) => {
          if (!grouped[r.emoji]) grouped[r.emoji] = { count: 0, userReacted: false };
          grouped[r.emoji].count += 1;
          if (r.user_id === currentUserId) grouped[r.emoji].userReacted = true;
        });

        setLocalReactions((prev) => ({
          ...prev,
          [commentId]: Object.keys(grouped).map((emoji) => ({
            emoji,
            count: grouped[emoji].count,
            userReacted: grouped[emoji].userReacted,
          })),
        }));
      })
      .catch((e) => console.error("Failed to refetch reaction:", e));
  };

  return { localReactions, toggleReaction, refetchReaction };
};
