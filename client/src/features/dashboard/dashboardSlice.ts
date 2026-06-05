import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import {
  getDashboardStats as fetchDashboardStats,
  getTicketActivity as fetchTicketActivity,
  getConflictStatus as fetchConflictStatus,
  getAssetDistribution as fetchAssetDistribution,
  getRecentTickets as fetchRecentTickets,
  getRequiresAttention as fetchRequiresAttention,
  getRecentActivities as fetchRecentActivities,
  getRecentlyDeleted as fetchRecentlyDeleted,
} from "../../services/dashboardApi";
import type {
  DashboardStats,
  TicketActivityEntry,
  ConflictStatus,
  AssetDistribution,
  RecentTicket,
  RequiresAttention,
  RecentActivity,
  RecentlyDeletedItem,
} from "../../services/dashboardApi";

// ================= STATE ================= //

interface DashboardState {
  stats: DashboardStats | null;
  ticketActivity: TicketActivityEntry[];
  conflictStatus: ConflictStatus | null;
  assetDistribution: AssetDistribution | null;
  recentTickets: RecentTicket[];
  requiresAttention: RequiresAttention | null;
  recentActivities: RecentActivity[];
  recentlyDeleted: RecentlyDeletedItem[];
  dateRange: { start_date?: string; end_date?: string };

  loading: {
    stats: boolean;
    ticketActivity: boolean;
    conflictStatus: boolean;
    assetDistribution: boolean;
    recentTickets: boolean;
    requiresAttention: boolean;
    recentActivities: boolean;
    recentlyDeleted: boolean;
  };

  error: {
    stats: string | null;
    ticketActivity: string | null;
    conflictStatus: string | null;
    assetDistribution: string | null;
    recentTickets: string | null;
    requiresAttention: string | null;
    recentActivities: string | null;
    recentlyDeleted: string | null;
  };
}

const initialState: DashboardState = {
  stats: null,
  ticketActivity: [],
  conflictStatus: null,
  assetDistribution: null,
  recentTickets: [],
  requiresAttention: null,
  recentActivities: [],
  recentlyDeleted: [],
  dateRange: {},

  loading: {
    stats: false,
    ticketActivity: false,
    conflictStatus: false,
    assetDistribution: false,
    recentTickets: false,
    requiresAttention: false,
    recentActivities: false,
    recentlyDeleted: false,
  },

  error: {
    stats: null,
    ticketActivity: null,
    conflictStatus: null,
    assetDistribution: null,
    recentTickets: null,
    requiresAttention: null,
    recentActivities: null,
    recentlyDeleted: null,
  },
};

type DateParams = { start_date?: string; end_date?: string } | undefined;

// ================= THUNKS ================= //

export const getDashboardStats = createAsyncThunk(
  "dashboard/getStats",
  async (params: DateParams, { rejectWithValue }) => {
    try {
      return await fetchDashboardStats(params);
    } catch (error) {
      return rejectWithValue(error);
    }
  },
);

export const getTicketActivity = createAsyncThunk(
  "dashboard/getTicketActivity",
  async (params: DateParams, { rejectWithValue }) => {
    try {
      return await fetchTicketActivity(params);
    } catch (error) {
      return rejectWithValue(error);
    }
  },
);

export const getConflictStatus = createAsyncThunk(
  "dashboard/getConflictStatus",
  async (params: DateParams, { rejectWithValue }) => {
    try {
      return await fetchConflictStatus(params);
    } catch (error) {
      return rejectWithValue(error);
    }
  },
);

export const getAssetDistribution = createAsyncThunk(
  "dashboard/getAssetDistribution",
  async (params: DateParams, { rejectWithValue }) => {
    try {
      return await fetchAssetDistribution(params);
    } catch (error) {
      return rejectWithValue(error);
    }
  },
);

export const getRecentTickets = createAsyncThunk(
  "dashboard/getRecentTickets",
  async (params: DateParams, { rejectWithValue }) => {
    try {
      return await fetchRecentTickets(params);
    } catch (error) {
      return rejectWithValue(error);
    }
  },
);

export const getRequiresAttention = createAsyncThunk(
  "dashboard/getRequiresAttention",
  async (params: DateParams, { rejectWithValue }) => {
    try {
      return await fetchRequiresAttention(params);
    } catch (error) {
      return rejectWithValue(error);
    }
  },
);

export const getRecentActivities = createAsyncThunk(
  "dashboard/getRecentActivities",
  async (params: DateParams, { rejectWithValue }) => {
    try {
      return await fetchRecentActivities(params);
    } catch (error) {
      return rejectWithValue(error);
    }
  },
);

export const getRecentlyDeleted = createAsyncThunk(
  "dashboard/getRecentlyDeleted",
  async (_, { rejectWithValue }) => {
    try {
      return await fetchRecentlyDeleted();
    } catch (error) {
      return rejectWithValue(error);
    }
  },
);
// ================= SLICE ================= //

const dashboardSlice = createSlice({
  name: "dashboard",
  initialState,
  reducers: {
    setDashboardDateRange: (state, action) => {
      state.dateRange = action.payload;
    },
    clearDashboardErrors: (state) => {
      state.error = initialState.error;
    },
    resetDashboard: () => initialState,
  },
  extraReducers: (builder) => {
    // ---- Stats ----
    builder
      .addCase(getDashboardStats.pending, (state) => {
        state.loading.stats = true;
        state.error.stats = null;
      })
      .addCase(getDashboardStats.fulfilled, (state, action) => {
        state.loading.stats = false;
        state.stats = action.payload;
      })
      .addCase(getDashboardStats.rejected, (state, action) => {
        state.loading.stats = false;
        state.error.stats = action.payload as string;
      });

    // ---- Ticket Activity ----
    builder
      .addCase(getTicketActivity.pending, (state) => {
        state.loading.ticketActivity = true;
        state.error.ticketActivity = null;
      })
      .addCase(getTicketActivity.fulfilled, (state, action) => {
        state.loading.ticketActivity = false;
        state.ticketActivity = action.payload;
      })
      .addCase(getTicketActivity.rejected, (state, action) => {
        state.loading.ticketActivity = false;
        state.error.ticketActivity = action.payload as string;
      });

    // ---- Conflict Status ----
    builder
      .addCase(getConflictStatus.pending, (state) => {
        state.loading.conflictStatus = true;
        state.error.conflictStatus = null;
      })
      .addCase(getConflictStatus.fulfilled, (state, action) => {
        state.loading.conflictStatus = false;
        state.conflictStatus = action.payload;
      })
      .addCase(getConflictStatus.rejected, (state, action) => {
        state.loading.conflictStatus = false;
        state.error.conflictStatus = action.payload as string;
      });

    // ---- Asset Distribution ----
    builder
      .addCase(getAssetDistribution.pending, (state) => {
        state.loading.assetDistribution = true;
        state.error.assetDistribution = null;
      })
      .addCase(getAssetDistribution.fulfilled, (state, action) => {
        state.loading.assetDistribution = false;
        state.assetDistribution = action.payload;
      })
      .addCase(getAssetDistribution.rejected, (state, action) => {
        state.loading.assetDistribution = false;
        state.error.assetDistribution = action.payload as string;
      });

    // ---- Recent Tickets ----
    builder
      .addCase(getRecentTickets.pending, (state) => {
        state.loading.recentTickets = true;
        state.error.recentTickets = null;
      })
      .addCase(getRecentTickets.fulfilled, (state, action) => {
        state.loading.recentTickets = false;
        state.recentTickets = action.payload;
      })
      .addCase(getRecentTickets.rejected, (state, action) => {
        state.loading.recentTickets = false;
        state.error.recentTickets = action.payload as string;
      });

    // ---- Requires Attention ----
    builder
      .addCase(getRequiresAttention.pending, (state) => {
        state.loading.requiresAttention = true;
        state.error.requiresAttention = null;
      })
      .addCase(getRequiresAttention.fulfilled, (state, action) => {
        state.loading.requiresAttention = false;
        state.requiresAttention = action.payload;
      })
      .addCase(getRequiresAttention.rejected, (state, action) => {
        state.loading.requiresAttention = false;
        state.error.requiresAttention = action.payload as string;
      });

    // ---- Recent Activities ----
    builder
      .addCase(getRecentActivities.pending, (state) => {
        state.loading.recentActivities = true;
        state.error.recentActivities = null;
      })
      .addCase(getRecentActivities.fulfilled, (state, action) => {
        state.loading.recentActivities = false;
        state.recentActivities = action.payload;
      })
      .addCase(getRecentActivities.rejected, (state, action) => {
        state.loading.recentActivities = false;
        state.error.recentActivities = action.payload as string;
      });

    builder
      .addCase(getRecentlyDeleted.pending, (state) => {
        state.loading.recentlyDeleted = true;
        state.error.recentlyDeleted = null;
      })
      .addCase(getRecentlyDeleted.fulfilled, (state, action) => {
        state.loading.recentlyDeleted = false;
        state.recentlyDeleted = action.payload.items;
      })
      .addCase(getRecentlyDeleted.rejected, (state, action) => {
        state.loading.recentlyDeleted = false;
        state.error.recentlyDeleted = action.payload as string;
      });
  },
});

export const { setDashboardDateRange, clearDashboardErrors, resetDashboard } =
  dashboardSlice.actions;
export default dashboardSlice.reducer;
