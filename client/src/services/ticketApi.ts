import type { Ticket } from "../features/tickets/types/ticket";
import type { CreateTicketApiPayload } from "../features/tickets/types/ticket";
import api from "./authApi";

const API_URL = `${import.meta.env.VITE_BASE_URL}api/tickets`;


const extractTicketObject = (payload: any) => {
  if (!payload) return payload;
  if (payload.ticket) return payload.ticket;
  if (payload.data?.ticket) return payload.data.ticket;
  if (payload.data && typeof payload.data === "object") return payload.data;
  return payload;
};

const normalizeStatus = (statusValue: any): string => {
  const raw = String(statusValue || "")
    .trim()
    .toLowerCase();
  if (raw === "open") return "open";
  if (raw === "in progress") return "in_progress";
  if (raw === "solved") return "solved";
  if (raw === "closed") return "closed";
  if (raw === "conflict") return "conflict";
  if (raw === "reopen" || raw === "reopened") return "reopen";
  if (raw === "inprogress") return "in_progress";
  return "open";
};

const normalizeTicket = (t: any): Ticket => {
  const rawDate = t.created_at || "";
  const dateWithoutTimezone =
    typeof rawDate === "string"
      ? rawDate.replace(/(Z|[+-]\d{2}:?\d{2})$/, "")
      : rawDate;
  const dateOnly =
    typeof dateWithoutTimezone === "string"
      ? dateWithoutTimezone.split("T")[0].split(" ")[0]
      : dateWithoutTimezone;

  return {
    id: t.ticket_id,
    displayId: t.display_id || t.ticket_id,
    title: t.ticket_title,
    priority: (t.ticket_priority || "low").toLowerCase(),
    status: normalizeStatus(t.status) as Ticket["status"],
    date: dateOnly,
    raisedBy: t.created_by || "Unknown",
    assignedTo: t.assigned_to,
    description: t.description || "No description provided.",
    assetId: t.asset_id,
    attachments: null,
    issueType: t.ticket_type,
    category: t.category_id,
    categoryName: t.category_name,
    subCategory: t.subcategory_id,
    subCategoryName: t.subcategory_name,
    type:
      t.request_type === "NEW_ASSET_REQUEST"
        ? "new"
        : t.request_type === "ISSUE_WITH_EXISTING_ASSET"
          ? "existing"
          : t.type
            ? t.type
            : t.category_id || t.category_name
              ? "new"
              : t.asset_id || t.ticket_type
                ? "existing"
                : undefined,
  };
};

//  CREATE TICKET
export const createTicketApi = async (
  data: CreateTicketApiPayload,
  _activeTab: "existing" | "new",
) => {
  let cleanedPayload: Record<string, unknown> = {};
  try {
    const payload: Record<string, unknown> = {
      ...data,
      // status: "open",
    };

    cleanedPayload = Object.entries(payload).reduce(
      (acc, [key, value]) => {
        if (value !== undefined && value !== null && value !== "") {
          acc[key] = value;
        }
        return acc;
      },
      {} as Record<string, unknown>,
    );

    const res = await api.post(API_URL, cleanedPayload, {
      headers: { "Content-Type": "application/json" },
    });

    return res.data;
  } catch (error) {
    console.error(" Error creating ticket:", error);
    console.error(" Payload sent:", cleanedPayload);
    console.error(
      " Server error response:",
      JSON.stringify((error as any)?.response?.data),
    );
    console.error(" Status code:", (error as any)?.response?.status);
    throw error;
  }
};

export const uploadAttachmentApi = async (ticketId: string, files: File[]) => {
  //  Loop - one API call per file
  const uploadPromises = files.map(async (file) => {
    const formData = new FormData();

    formData.append("file", file);
    formData.append("type", "ticket");
    formData.append("type_id", ticketId);

    console.log(`Uploading: ${file.name} for ticket: ${ticketId}`);

    const res = await api.post(
      `/api/tickets/${ticketId}/attachments`,
      formData,
      { headers: { "Content-Type": "multipart/form-data" } },
    );
    return res.data;
  });
  return await Promise.all(uploadPromises);
};
// get ticket
export interface TicketFetchParams {
  search?: string;
  status?: string[];
  priority?: string[];
  ticketType?: string[];
  assignedTo?: string[];
  startDate?: string;
  endDate?: string;
}

const statusMap: Record<string, string> = {
  open: "Open",
  in_progress: "In Progress",
  solved: "Solved",
  closed: "Closed",
  conflict: "Conflict",
  reopen: "Reopened",
};

const capitalize = (s: string) =>
  s.charAt(0).toUpperCase() + s.slice(1).toLowerCase();

export const fetchTicketsApi = async (params?: TicketFetchParams) => {
  try {
    const query: Record<string, any> = {};

    if (params?.search?.trim()) query.search = params.search.trim();
    if (params?.status?.length) {
      query.status = params.status.map((s) => statusMap[s] ?? capitalize(s));
    }
    if (params?.priority?.length) {
      query.priority = params.priority.map((p) => capitalize(p));
    }
    if (params?.ticketType?.length) {
      query.ticket_type = params.ticketType.map((t) => capitalize(t));
    }
    if (params?.assignedTo?.length) {
      query.assigned_to = params.assignedTo;
    }
    if (params?.startDate) query.start_date = params.startDate;
    if (params?.endDate) query.end_date = params.endDate;

    console.log("fetchTicketsApi query params:", query);

    const res = await api.get(API_URL, {
      params: query,
      paramsSerializer: (p) => {
        const parts: string[] = [];
        Object.entries(p).forEach(([key, value]) => {
          if (Array.isArray(value)) {
            value.forEach((v) =>
              parts.push(`${encodeURIComponent(key)}=${encodeURIComponent(v)}`),
            );
          } else if (value !== undefined && value !== null) {
            parts.push(`${encodeURIComponent(key)}=${encodeURIComponent(value)}`);
          }
        });
        return parts.join("&");
      },
    });
    const normalized = res.data.map((t: any) => normalizeTicket(t));
    return normalized;
  } catch (error) {
    console.error("Error fetching tickets:", error);
    throw error;
  }
};

//  get attachments by ticket id
export const fetchAttachmentsApi = async (ticketId: string) => {
  const res = await api.get(`/api/tickets/${ticketId}/attachments`);
  const data = res.data;

  if (!Array.isArray(data)) return [];
  return data.map((a: any) => ({
    id: a.attachment_id,
    fileName: a.file_name,
    filePath: a.file_path,
    fileType: a.file_type,
    fileSize: a.file_size,
    createdAt: a.created_at?.split("T")[0],
  }));
};

//  FETCH SINGLE TICKET
export const fetchTicketApi = async (id: string) => {
  try {
    const res = await api.get(`${API_URL}/${id}`);
    const data = extractTicketObject(res.data);
    return normalizeTicket(data);
  } catch (error) {
    console.error("Error fetching ticket:", error);
    throw error;
  }
};

// UPDATE TICKET
export const updateTicketApi = async (id: string, data: Partial<Ticket>) => {
  try {
    const keys = Object.keys(data);
    if (
      keys.length === 1 &&
      keys[0] === "status" &&
      data.status !== undefined
    ) {
      const statusMap: Record<string, string> = {
        open: "Open",
        in_progress: "In Progress",
        solved: "Solved",
        closed: "Closed",
        reopen: "Reopened",
        conflict: "Conflict",
      };
      const payload = {
        status: statusMap[data.status] ?? data.status,
      };
      const res = await api.patch(`${API_URL}/${id}/status`, payload, {
        headers: { "Content-Type": "application/json" },
      });
      return res.data;
    }
    const basePayload: Record<string, unknown> = {};

    if (data.status !== undefined) {
      const statusMap: Record<string, string> = {
        open: "Open",
        in_progress: "In Progress",
        solved: "Solved",
        closed: "Closed",
        reopen: "Reopen",
        conflict: "Conflict",
      };
      basePayload.status = statusMap[data.status] ?? data.status;
    }

    // Edit ticket fields
    if (data.title !== undefined) basePayload.ticket_title = data.title;
    if (data.priority !== undefined) {
      basePayload.ticket_priority =
        data.priority.charAt(0).toUpperCase() +
        data.priority.slice(1).toLowerCase();
    }
    if (data.description !== undefined)
      basePayload.description = data.description;
    if (data.assignedTo !== undefined) {
      let mappedAssignTo = data.assignedTo;
      if (mappedAssignTo === "Chirag Patel")
        mappedAssignTo = "UID_8D4EB5E8730A";
      else if (mappedAssignTo === "Kaushik Mistry")
        mappedAssignTo = "UID_94B1ECBF5117";
      basePayload.assigned_to = mappedAssignTo;
    }

    //  Existing asset fields
    if (data.issueType !== undefined) basePayload.ticket_type = data.issueType;
    if (data.assetId !== undefined) basePayload.asset_id = data.assetId;

    // New asset fields
    if (data.category !== undefined) basePayload.category_id = data.category;
    if (data.subCategory !== undefined)
      basePayload.subcategory_id = data.subCategory;

    //  Remove undefined/null/empty
    const cleanedPayload = Object.entries(basePayload).reduce(
      (acc, [key, value]) => {
        if (value !== undefined && value !== null && value !== "") {
          acc[key] = value;
        }
        return acc;
      },
      {} as Record<string, unknown>,
    );

    const res = await api.put(`${API_URL}/${id}`, cleanedPayload, {
      headers: { "Content-Type": "application/json" },
    });
    return res.data;
  } catch (error) {
    console.error(" Server error:", (error as any)?.response?.data);
    throw error;
  }
};
// DELETE TICKET
export const deleteTicketApi = async (id: string) => {
  try {
    const res = await api.delete(`${API_URL}/${id}`);
    return res.data;
  } catch (error) {
    console.error("Error deleting ticket:", error);
    throw error;
  }
};

// get  CATEGORIES
export const fetchCategoriesApi = async () => {
  const res = await api.get("/api/admin/inventory/categories/");
  return res.data;
};

// get SUBCATEGORIES
export const fetchSubCategoriesApi = async () => {
  const res = await api.get("/api/admin/inventory/sub-categories/");
  return res.data;
};

// get SUPPORT ENGINEERS
export const fetchSupportEngineersApi = async (): Promise<
  { label: string; value: string }[]
> => {
  const res = await api.get("/api/user/support-engineers");
  return (res.data as any[]).map((u) => ({
    label: u.full_name,
    value: u.user_id || u.id || u.display_id,
  }));
};

// get USER ASSETS
export const fetchUserAssetsApi = async (): Promise<
  { label: string; value: string }[]
> => {
  const res = await api.get("/api/user/me/profile");
  const assignedAssets = res.data?.assigned_assets || [];
  return assignedAssets.map((a: any) => ({
    label: a.item_name ? `${a.item_name} (${a.asset_id})` : a.asset_id,
    value: a.asset_id,
  }));
};

// get COMMENTS
export const fetchCommentsApi = async (ticketId: string) => {
  try {
    const res = await api.get(`/api/tickets/${ticketId}/comments`);
    const data = res.data;
    if (!Array.isArray(data)) return [];
    return data.map((c: any) => ({
      id: c.comment_id,
      ticketId: c.ticket_id,
      userId: c.display_id || c.user_id || c.id,
      userName: c.user?.full_name || c.user_name || c.created_by || c.display_id || c.user_id || c.id,
      text: c.comment,
      rootCommentId: c.root_comment_id || null,
      replyToUserId: c.reply_to_user_id || null,
      createdAt: c.created_at,
      isDeleted: c.is_deleted,
    }));
  } catch (error) {
    console.error("Error fetching comments:", error);
    throw error;
  }
};

// CREATE COMMENT
export const createCommentApi = async (
  ticketId: string,
  comment: string,
  rootCommentId?: string | null,
  replyToUserId?: string | null,
) => {
  try {
    const payload: Record<string, unknown> = {
      comment,
    };
    if (rootCommentId) payload.root_comment_id = rootCommentId;
    if (replyToUserId) payload.reply_to_user_id = replyToUserId;

    const res = await api.post(`/api/tickets/${ticketId}/comments`, payload, {
      headers: { "Content-Type": "application/json" },
    });
    return res.data;
  } catch (error) {
    console.error(" Error creating comment:", error);
    throw error;
  }
};

//  UPDATE COMMENT
export const updateCommentApi = async (commentId: string, comment: string) => {
  try {
    const payload: Record<string, unknown> = {
      comment,
    };
    const res = await api.put(`/api/ticket-comments/${commentId}`, payload, {
      headers: { "Content-Type": "application/json" },
    });
    return res.data;
  } catch (error) {
    console.error(" Error updating comment:", error);
    throw error;
  }
};

// GET REACTIONS
export const getReactionsApi = async (commentId: string) => {
  try {
    const res = await api.get(`/api/ticket-comments/${commentId}/reactions`);
    return res.data;
  } catch (error) {
    console.error("Error fetching reactions:", error);
    throw error;
  }
};

// ADD REACTION
export const addReactionApi = async (commentId: string, emoji: string) => {
  try {
    const res = await api.post(`/api/ticket-comments/${commentId}/reactions`, {
      emoji,
    });
    return res.data;
  } catch (error) {
    console.error("Error adding reaction:", error);
    throw error;
  }
};

// REMOVE REACTION
export const removeReactionApi = async (commentId: string, emoji: string) => {
  try {
    const res = await api.delete(
      `/api/ticket-comments/${commentId}/reactions/${encodeURIComponent(emoji)}`,
    );
    return res.data;
  } catch (error) {
    console.error("Error removing reaction:", error);
    throw error;
  }
};
//  DELETE COMMENT
export const deleteCommentApi = async (commentId: string) => {
  try {
    const res = await api.delete(`/api/ticket-comments/${commentId}`);
    return res.data;
  } catch (error) {
    console.error(" Error deleting comment:", error);
    throw error;
  }
};
