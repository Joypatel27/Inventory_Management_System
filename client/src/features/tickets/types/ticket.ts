export type TicketStatus =
  | "open"
  | "in_progress"
  | "solved"
  | "closed"
  | "reopen"
  | "conflict";

export type TicketPriority = "low" | "medium" | "high" | "critical";

export interface Ticket {
  id: string;
  displayId?: string;
  title: string;
  status: TicketStatus;
  priority: TicketPriority;
  date: string;
  raisedBy?: string;
  assignedTo?: string | number;
  description?: string;
  assetId?: string;
  attachments?: Attachment[] | null;
  issueType?: string;
  category?: string;
  categoryName?: string;
  subCategory?: string;
  subCategoryName?: string;
  type?: "existing" | "new";
  deletedBy?: string;
  deletedAt?: string;
}

export interface Attachment {
  id: string;
  fileName: string;
  filePath: string;
  fileType: string;
  fileSize: number;
  createdAt: string;
}
export interface CreateTicketApiPayload {
  ticket_title: string;
  request_type: "NEW_ASSET_REQUEST" | "ISSUE_WITH_EXISTING_ASSET";
  ticket_priority: string;
  assigned_to: string;
  description?: string;

  // optional on form type
  category_id?: string;
  subcategory_id?: string;

  ticket_type?: string;
  asset_id?: string;
}
export interface CommentItem {
  id: string;
  ticketId: string;
  userId: string;
  userName: string;
  text: string;
  rootCommentId: string | null;
  replyToUserId: string | null;
  createdAt: string;
  isDeleted: boolean;
}
