import {
  createSlice,
  createAsyncThunk,
  type PayloadAction,
} from "@reduxjs/toolkit";
import type {
  CreateTicketApiPayload,
  Ticket,
  TicketStatus,
  Attachment,
  CommentItem,
} from "./types/ticket";
import {
  fetchCategoriesApi,
  fetchSubCategoriesApi,
  fetchSupportEngineersApi,
  fetchUserAssetsApi,
  createTicketApi,
  fetchTicketsApi,
  fetchTicketApi,
  updateTicketApi,
  deleteTicketApi,
  fetchAttachmentsApi,
  fetchCommentsApi,
  createCommentApi,
  deleteCommentApi,
  updateCommentApi,
  type TicketFetchParams,
} from "../../services/ticketApi";
import { showToast } from "../../components/ui/Toast";

interface TicketsState {
  tickets: Ticket[];
  selectedTicket: Ticket | null;
  categories: any[];
  subCategories: any[];
  supportEngineers: { label: string; value: string }[];
  userAssets: { label: string; value: string }[];

  categoriesLoading: boolean;
  subCategoriesLoading: boolean;
  supportEngineersLoading: boolean;
  userAssetsLoading: boolean;
  viewMode: "modal" | "expanded" | null;
  attachments: Attachment[];
  attachmentsLoading: boolean;
  loading: boolean;
  error: string | null;
  draggingTicketId: string | null;
  comments: CommentItem[];
  commentsLoading: boolean;
}

const initialState: TicketsState = {
  tickets: [],
  selectedTicket: null,

  categories: [],
  subCategories: [],
  supportEngineers: [],
  userAssets: [],
  categoriesLoading: false,
  subCategoriesLoading: false,
  supportEngineersLoading: false,
  userAssetsLoading: false,
  viewMode: null,
  attachments: [],
  attachmentsLoading: false,
  loading: false,
  error: null,
  draggingTicketId: null,

  comments: [],
  commentsLoading: false,
};

export const createTicket = createAsyncThunk(
  "tickets/createTicket",
  async ({
    data,
    activeTab,
  }: {
    data: CreateTicketApiPayload;
    activeTab: "existing" | "new";
  }) => {
    try {
      const res = await createTicketApi(data, activeTab);
      showToast({ message: "Ticket created successfully", type: "success" });
      return res;
    } catch (error) {
      showToast({ message: "Failed to create ticket", type: "error" });
      throw error;
    }
  },
);

export const fetchTickets = createAsyncThunk(
  "tickets/fetchTickets",
  async (params?: TicketFetchParams) => {
    return await fetchTicketsApi(params);
  },
);

export const fetchTicketById = createAsyncThunk(
  "tickets/fetchTicketById",
  async (id: string) => {
    return await fetchTicketApi(id);
  },
);
export const fetchAttachments = createAsyncThunk(
  "tickets/fetchAttachments",
  async (ticketId: string) => {
    const res = await fetchAttachmentsApi(ticketId);
    return res;
  },
);

export const updateTicket = createAsyncThunk(
  "tickets/updateTicket",
  async ({ id, data }: { id: string; data: Partial<Ticket> }) => {
    try {
      await updateTicketApi(id, data);
      showToast({ message: "Ticket updated successfully", type: "success" });
      return { id, data };
    } catch (error) {
      showToast({ message: "Failed to update ticket", type: "error" });
      throw error;
    }
  },
);

export const deleteTicket = createAsyncThunk(
  "tickets/deleteTicket",
  async (id: string) => {
    try {
      const res = await deleteTicketApi(id);
      showToast({ message: "Ticket deleted successfully", type: "success" });
      return { id, res };
    } catch (error) {
      showToast({ message: "Failed to delete ticket", type: "error" });
      throw error;
    }
  },
);

export const updateTicketStatus = createAsyncThunk(
  "tickets/updateTicketStatus",
  async ({ id, status }: { id: string; status: TicketStatus }) => {
    try {
      await updateTicketApi(id, { status });
      showToast({
        message: "Ticket status updated successfully",
        type: "success",
      });
      return { id, status };
    } catch (error) {
      showToast({ message: "Failed to update ticket status", type: "error" });
      throw error;
    }
  },
);
export const fetchComments = createAsyncThunk(
  "tickets/fetchComments",
  async (ticketId: string) => {
    return await fetchCommentsApi(ticketId);
  },
);

export const createComment = createAsyncThunk(
  "tickets/createComment",
  async ({
    ticketId,
    comment,
    rootCommentId,
    replyToUserId,
  }: {
    ticketId: string;
    comment: string;
    rootCommentId?: string | null;
    replyToUserId?: string | null;
  }) => {
    return await createCommentApi(
      ticketId,
      comment,
      rootCommentId,
      replyToUserId,
    );
  },
);
//  UPDATE COMMENT THUNK
export const updateComment = createAsyncThunk(
  "tickets/updateComment",
  async ({ commentId, comment }: { commentId: string; comment: string }) => {
    return await updateCommentApi(commentId, comment);
  },
);

//  DELETE COMMENT THUNK
export const deleteComment = createAsyncThunk(
  "tickets/deleteComment",
  async ({ commentId }: { commentId: string }) => {
    await deleteCommentApi(commentId);
    return commentId;
  },
);
export const fetchCategories = createAsyncThunk(
  "tickets/fetchCategories",
  async () => {
    return await fetchCategoriesApi();
  },
);

export const fetchSubCategories = createAsyncThunk(
  "tickets/fetchSubCategories",
  async () => {
    return await fetchSubCategoriesApi();
  },
);

export const fetchSupportEngineers = createAsyncThunk(
  "tickets/fetchSupportEngineers",
  async () => {
    return await fetchSupportEngineersApi();
  },
);

export const fetchUserAssets = createAsyncThunk(
  "tickets/fetchUserAssets",
  async () => {
    return await fetchUserAssetsApi();
  },
);

const ticketsSlice = createSlice({
  name: "tickets",
  initialState,

  reducers: {
    setSelectedTicket: (state, action: PayloadAction<Ticket | null>) => {
      state.selectedTicket = action.payload;
      state.viewMode = action.payload ? "modal" : null;
    },

    setViewMode: (
      state,
      action: PayloadAction<"modal" | "expanded" | null>,
    ) => {
      state.viewMode = action.payload;
    },
    setDraggingTicketId: (state, action: PayloadAction<string | null>) => {
      state.draggingTicketId = action.payload;
    },
    wsTicketAdded: (state, action: PayloadAction<Ticket>) => {
      const exists = state.tickets.find((t) => t.id === action.payload.id);
      if (!exists) {
        state.tickets.unshift(action.payload); // add to top
      }
    },
    wsTicketRemoved: (state, action: PayloadAction<string>) => {
      state.tickets = state.tickets.filter((t) => t.id !== action.payload);
    },
  },

  extraReducers: (builder) => {
    builder

      //  FETCH
      .addCase(fetchTickets.pending, (state) => {
        state.loading = true;
      })
      .addCase(fetchTickets.fulfilled, (state, action) => {
        state.loading = false;
        state.tickets = action.payload;
      })
      .addCase(fetchTickets.rejected, (state, action) => {
        state.loading = false;
        state.error = action.error.message || "Failed to fetch tickets";
      })
      .addCase(fetchAttachments.pending, (state) => {
        state.attachmentsLoading = true;
      })
      .addCase(fetchAttachments.fulfilled, (state, action) => {
        state.attachmentsLoading = false;
        state.attachments = action.payload;

        if (state.selectedTicket) {
          state.selectedTicket = {
            ...state.selectedTicket,
            attachments: action.payload,
          };
        }
      })

      .addCase(fetchAttachments.rejected, (state) => {
        state.attachmentsLoading = false;
      })

      //  CREATE
      .addCase(createTicket.pending, (state) => {
        state.loading = true;
      })
      .addCase(createTicket.fulfilled, (state) => {
        state.loading = false;
        // Do NOT push raw API response — field names differ from the normalized Ticket shape.
        // The WebSocket event (ticket_created) or the post-create fetchTickets call will refresh the list.
      })
      .addCase(createTicket.rejected, (state, action) => {
        state.loading = false;
        state.error = action.error.message || "Failed to create ticket";
      })
      .addCase(fetchCategories.pending, (state) => {
        state.categoriesLoading = true;
      })
      .addCase(fetchCategories.fulfilled, (state, action) => {
        state.categoriesLoading = false;
        state.categories = action.payload;
      })
      .addCase(fetchCategories.rejected, (state) => {
        state.categoriesLoading = false;
      })

      // subcategories
      .addCase(fetchSubCategories.pending, (state) => {
        state.subCategoriesLoading = true;
      })
      .addCase(fetchSubCategories.fulfilled, (state, action) => {
        state.subCategoriesLoading = false;
        state.subCategories = action.payload;
      })
      .addCase(fetchSubCategories.rejected, (state) => {
        state.subCategoriesLoading = false;
      })

      // support engineers
      .addCase(fetchSupportEngineers.pending, (state) => {
        state.supportEngineersLoading = true;
      })
      .addCase(fetchSupportEngineers.fulfilled, (state, action) => {
        state.supportEngineersLoading = false;
        state.supportEngineers = action.payload;
      })
      .addCase(fetchSupportEngineers.rejected, (state) => {
        state.supportEngineersLoading = false;
      })

      // user assets
      .addCase(fetchUserAssets.pending, (state) => {
        state.userAssetsLoading = true;
      })
      .addCase(fetchUserAssets.fulfilled, (state, action) => {
        state.userAssetsLoading = false;
        state.userAssets = action.payload;
      })
      .addCase(fetchUserAssets.rejected, (state) => {
        state.userAssetsLoading = false;
      })

      //  UPDATE
      .addCase(updateTicket.pending, (state) => {
        state.loading = true;
      })
      .addCase(updateTicket.fulfilled, (state, action) => {
        const { id, data } = action.payload;
        const index = state.tickets.findIndex((t) => t.id === id);
        if (index !== -1) {
          state.tickets[index] = { ...state.tickets[index], ...data };
        }
        if (state.selectedTicket && state.selectedTicket.id === id) {
          state.selectedTicket = { ...state.selectedTicket, ...data };
        }
      })

      .addCase(updateTicket.rejected, (state, action) => {
        state.loading = false;
        state.error = action.error.message || "Failed to update ticket";
      })

      //  DELETE
      .addCase(deleteTicket.pending, (state) => {
        state.loading = true;
      })
      .addCase(deleteTicket.fulfilled, (state, action) => {
        state.loading = false;
        const { id } = action.payload;
        state.tickets = state.tickets.filter((t) => t.id !== id);
        if (state.selectedTicket && state.selectedTicket.id === id) {
          state.selectedTicket = null;
          state.viewMode = null;
        }
      })
      .addCase(deleteTicket.rejected, (state, action) => {
        state.loading = false;
        state.error = action.error.message || "Failed to delete ticket";
      })

      .addCase(fetchTicketById.pending, (state) => {
        state.loading = true;
      })
      .addCase(fetchTicketById.fulfilled, (state, action) => {
        state.loading = false;
        state.selectedTicket = action.payload;
        state.viewMode = "modal";

        const index = state.tickets.findIndex(
          (t) => t.id === action.payload.id,
        );
        if (index !== -1) {
          state.tickets[index] = { ...state.tickets[index], ...action.payload };
        }
      })
      .addCase(fetchTicketById.rejected, (state, action) => {
        state.loading = false;
        state.error = action.error.message || "Failed to fetch ticket details";
      })

      .addCase(updateTicketStatus.pending, (state, action) => {
        const { id, status } = action.meta.arg;
        const ticket = state.tickets.find((t) => t.id === id);
        if (ticket) {
          ticket.status = status;
        }
        if (state.selectedTicket && state.selectedTicket.id === id) {
          state.selectedTicket.status = status;
        }
      })
      .addCase(updateTicketStatus.fulfilled, (state, action) => {
        const ticket = state.tickets.find((t) => t.id === action.payload.id);
        if (ticket) {
          ticket.status = action.payload.status;
        }
        if (
          state.selectedTicket &&
          state.selectedTicket.id === action.payload.id
        ) {
          state.selectedTicket.status = action.payload.status;
        }
      })
      .addCase(updateTicketStatus.rejected, (state, action) => {
        state.error = action.error.message || "Failed to update status";
      })
      //  COMMENTS
      .addCase(fetchComments.pending, (state) => {
        state.commentsLoading = true;
      })
      .addCase(fetchComments.fulfilled, (state, action) => {
        state.commentsLoading = false;
        state.comments = action.payload;
      })
      .addCase(fetchComments.rejected, (state) => {
        state.commentsLoading = false;
      })

      .addCase(createComment.fulfilled, (state, action) => {
        const newComment: CommentItem = {
          id: action.payload.comment_id,
          ticketId: action.payload.ticket_id,
          userId: action.payload.user_id || action.payload.display_id,  // 
          userName:
            action.payload.user_name ||
            action.payload.created_by ||
            action.payload.display_id ||
            action.payload.user_id,
          text: action.payload.comment,
          rootCommentId: action.payload.root_comment_id || null,
          replyToUserId: action.payload.reply_to_user_id || null,
          createdAt: action.payload.created_at,
          isDeleted: action.payload.is_deleted,
        };
        state.comments.push(newComment);
      })

      .addCase(updateComment.fulfilled, (state, action) => {
        const updatedComment = action.payload;
        const comment = state.comments.find(
          (c) => c.id === updatedComment.comment_id,
        );
        if (comment) {
          comment.text = updatedComment.comment;
        }
      })

      .addCase(deleteComment.fulfilled, (state, action) => {
        state.comments = state.comments.filter((c) => c.id !== action.payload);
      });
  },
});

export const { setSelectedTicket, setViewMode, setDraggingTicketId, wsTicketAdded, wsTicketRemoved } =
  ticketsSlice.actions;

export default ticketsSlice.reducer;