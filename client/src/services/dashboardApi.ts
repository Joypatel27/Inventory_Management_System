import api from "./authApi";

// ================= TYPES ================= //

export interface DashboardStats {
  total_assets: number;
  available_assets: number;
  open_tickets: number;
  open_tickets_high_priority: number;
  in_progress_tickets: number;
  in_progress_critical: number;
  closed_tickets: number;
}

export interface TicketActivityEntry {
  date: string;
  opened: number;
  solved: number;
}

export interface ConflictStatus {
  total: number;
  percentage: number;
  breakdown: {
    critical: number;
    high: number;
    medium: number;
    low: number;
  };
}

export interface AssetDistribution {
  total: number;
  breakdown: {
    available: number;
    assigned: number;
    under_repair: number;
    scrap: number;
  };
  percentages: {
    available: number;
    assigned: number;
    under_repair: number;
    scrap: number;
  };
}

export interface RecentTicket {
  ticket_id: string;
  display_id: string;
  ticket_title: string;
  ticket_type: string;
  ticket_priority: "Critical" | "High" | "Medium" | "Low";
  status: string;
  asset_id: string | null;
  raised_by: string;
  assigned_to: string;
  created_at: string;
}

export interface RequiresAttention {
  critical_conflict_tickets: number;
  warranty_expiring_soon: number;
  assets_under_maintenance: number;
}

export interface RecentActivity {
  id: number;
  user_name: string;
  action_type: string;
  action_detail: string;
  entity_type: string;
  entity_id: string;
  created_at: string;
}

export interface RecentlyDeletedItem {
  entity_type: string;
  entity_id: string;
  name: string;
  deleted_by: string;
  deleted_at: string;
}

export interface RecentlyDeletedResponse {
  total: number;
  items: RecentlyDeletedItem[];
}

type DateParams = { start_date?: string; end_date?: string } | undefined;

type PriorityKey = keyof ConflictStatus["breakdown"];
type ConflictStatusResponse = Partial<ConflictStatus> & {
  breakdown?: Record<string, unknown>;
  items?: Array<{ priority?: string; count?: number }>;
};

const priorityKeys: PriorityKey[] = ["critical", "high", "medium", "low"];

const toNumber = (value: unknown) =>
  typeof value === "number" && Number.isFinite(value) ? value : 0;

const normalizeConflictStatus = (
  data: ConflictStatusResponse,
): ConflictStatus => {
  const breakdown = priorityKeys.reduce(
    (acc, priority) => {
      const apiKey = Object.keys(data.breakdown || {}).find(
        (key) => key.toLowerCase() === priority,
      );

      acc[priority] = toNumber(apiKey ? data.breakdown?.[apiKey] : 0);
      return acc;
    },
    { critical: 0, high: 0, medium: 0, low: 0 },
  );

  data.items?.forEach((item) => {
    const priority = item.priority?.toLowerCase() as PriorityKey | undefined;
    if (priority && priorityKeys.includes(priority)) {
      breakdown[priority] = toNumber(item.count);
    }
  });

  const total =
    toNumber(data.total) ||
    priorityKeys.reduce((sum, priority) => sum + breakdown[priority], 0);

  return {
    total,
    percentage: toNumber(data.percentage),
    breakdown,
  };
};

// ================= STATS ================= //

export const getDashboardStats = async (
  params?: DateParams,
): Promise<DashboardStats> => {
  try {
    const res = await api.get("/api/dashboard/stats", { params });
    return res.data;
  } catch (error) {
    const err = error as { response?: { data?: string } };
    throw err.response?.data || "Failed to fetch dashboard stats";
  }
};

// ================= TICKET ACTIVITY ================= //

export const getTicketActivity = async (
  params?: DateParams,
): Promise<TicketActivityEntry[]> => {
  try {
    const res = await api.get("/api/dashboard/ticket-activity", { params });
    return res.data;
  } catch (error) {
    const err = error as { response?: { data?: string } };
    throw err.response?.data || "Failed to fetch ticket activity";
  }
};

// ================= CONFLICT STATUS ================= //

export const getConflictStatus = async (
  params?: DateParams,
): Promise<ConflictStatus> => {
  try {
    const res = await api.get("/api/dashboard/conflict-status", { params });
    return normalizeConflictStatus(res.data);
  } catch (error) {
    const err = error as { response?: { data?: string } };
    throw err.response?.data || "Failed to fetch conflict status";
  }
};

// ================= ASSET DISTRIBUTION ================= //

export const getAssetDistribution = async (
  params?: DateParams,
): Promise<AssetDistribution> => {
  try {
    const res = await api.get("/api/dashboard/asset-distribution", { params });
    return res.data;
  } catch (error) {
    const err = error as { response?: { data?: string } };
    throw err.response?.data || "Failed to fetch asset distribution";
  }
};

// ================= RECENT TICKETS ================= //

export const getRecentTickets = async (
  params?: DateParams,
): Promise<RecentTicket[]> => {
  try {
    const res = await api.get("/api/dashboard/recent-tickets", { params });
    return res.data;
  } catch (error) {
    const err = error as { response?: { data?: string } };
    throw err.response?.data || "Failed to fetch recent tickets";
  }
};

// ================= REQUIRES ATTENTION ================= //

export const getRequiresAttention = async (
  params?: DateParams,
): Promise<RequiresAttention> => {
  try {
    const res = await api.get("/api/dashboard/requires-attention", { params });
    return res.data;
  } catch (error) {
    const err = error as { response?: { data?: string } };
    throw err.response?.data || "Failed to fetch requires attention data";
  }
};

// ================= RECENT ACTIVITIES ================= //

export const getRecentActivities = async (
  params?: DateParams,
): Promise<RecentActivity[]> => {
  try {
    const res = await api.get("/api/dashboard/recent-activities", { params });
    return res.data;
  } catch (error) {
    const err = error as { response?: { data?: string } };
    throw err.response?.data || "Failed to fetch recent activities";
  }
};

// ================= RECENTLY DELETED ================= //
export const getRecentlyDeleted =
  async (): Promise<RecentlyDeletedResponse> => {
    try {
      const res = await api.get("/api/settings/recently-deleted", {
        params: { size: 5 },
      });
      return res.data;
    } catch (error) {
      const err = error as { response?: { data?: string } };
      throw err.response?.data || "Failed to fetch recently deleted";
    }
  };
