import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import {
  getReportsSummary,
  getTicketActivity,
  getPriorityDistribution,
  getCategoryAnalysis,
  getEngineerPerformance,
} from "../../services/reportsApi";

// ================= TYPES ================= //

export interface ReportsSummary {
  total_tickets_assigned: number;
  tickets_solved: number;
  reopened_tickets: number;
  conflict_tickets_handled: number;
  comparisons: {
    assigned_vs_previous_period: number;
    solved_vs_previous_period: number;
    reopened_vs_previous_period: number;
    conflict_vs_previous_period: number;
  } | null;
}

export interface TicketActivityEntry {
  date: string;
  opened: number;
  solved: number;
}

export interface PriorityItem {
  priority: string;
  count: number;
  percentage: number;
}

export interface PriorityDistribution {
  total: number;
  items: PriorityItem[];
}

export interface CategoryItem {
  category: string;
  count: number;
}

export interface CategoryAnalysis {
  items: CategoryItem[];
}

export interface EngineerPerformanceItem {
  engineer_id: string;
  engineer_name: string;
  opened: number;
  in_progress: number;
  solved: number;
  closed: number;
  conflict: number;
}

export interface EngineerPerformance {
  items: EngineerPerformanceItem[];
}

type DateParams =
  | {
      start_date?: string;
      end_date?: string;
      engineer_id?: string;
    }
  | undefined;

// ================= STATE ================= //

interface ReportsState {
  summary: ReportsSummary | null;
  ticketActivity: TicketActivityEntry[];
  priorityDistribution: PriorityDistribution | null;
  categoryAnalysis: CategoryAnalysis | null;
  engineerPerformance: EngineerPerformance | null;
  dateRange: { start_date?: string; end_date?: string };

  loading: {
    summary: boolean;
    ticketActivity: boolean;
    priorityDistribution: boolean;
    categoryAnalysis: boolean;
    engineerPerformance: boolean;
  };

  error: {
    summary: string | null;
    ticketActivity: string | null;
    priorityDistribution: string | null;
    categoryAnalysis: string | null;
    engineerPerformance: string | null;
  };
}

const initialState: ReportsState = {
  summary: null,
  ticketActivity: [],
  priorityDistribution: null,
  categoryAnalysis: null,
  engineerPerformance: null,
  dateRange: {},

  loading: {
    summary: false,
    ticketActivity: false,
    priorityDistribution: false,
    categoryAnalysis: false,
    engineerPerformance: false,
  },

  error: {
    summary: null,
    ticketActivity: null,
    priorityDistribution: null,
    categoryAnalysis: null,
    engineerPerformance: null,
  },
};

// ================= THUNKS ================= //

export const fetchReportsSummary = createAsyncThunk(
  "reports/fetchSummary",
  async (params: DateParams, { rejectWithValue }) => {
    try {
      return await getReportsSummary(params);
    } catch (error) {
      return rejectWithValue(error);
    }
  },
);

export const fetchTicketActivity = createAsyncThunk(
  "reports/fetchTicketActivity",
  async (params: DateParams, { rejectWithValue }) => {
    try {
      return await getTicketActivity(params);
    } catch (error) {
      return rejectWithValue(error);
    }
  },
);

export const fetchPriorityDistribution = createAsyncThunk(
  "reports/fetchPriorityDistribution",
  async (params: DateParams, { rejectWithValue }) => {
    try {
      return await getPriorityDistribution(params);
    } catch (error) {
      return rejectWithValue(error);
    }
  },
);

export const fetchCategoryAnalysis = createAsyncThunk(
  "reports/fetchCategoryAnalysis",
  async (params: DateParams, { rejectWithValue }) => {
    try {
      return await getCategoryAnalysis(params);
    } catch (error) {
      return rejectWithValue(error);
    }
  },
);

export const fetchEngineerPerformance = createAsyncThunk(
  "reports/fetchEngineerPerformance",
  async (params: DateParams, { rejectWithValue }) => {
    try {
      return await getEngineerPerformance(params);
    } catch (error) {
      return rejectWithValue(error);
    }
  },
);

// ================= SLICE ================= //

const reportsSlice = createSlice({
  name: "reports",
  initialState,
  reducers: {
    setReportsDateRange: (state, action) => {
      state.dateRange = action.payload;
    },
    clearReportsErrors: (state) => {
      state.error = initialState.error;
    },
    resetReports: () => initialState,
  },
  extraReducers: (builder) => {
    // ---- Summary ----
    builder
      .addCase(fetchReportsSummary.pending, (state) => {
        state.loading.summary = true;
        state.error.summary = null;
      })
      .addCase(fetchReportsSummary.fulfilled, (state, action) => {
        state.loading.summary = false;
        state.summary = action.payload;
      })
      .addCase(fetchReportsSummary.rejected, (state, action) => {
        state.loading.summary = false;
        state.error.summary = action.payload as string;
      });

    // ---- Ticket Activity ----
    builder
      .addCase(fetchTicketActivity.pending, (state) => {
        state.loading.ticketActivity = true;
        state.error.ticketActivity = null;
      })
      .addCase(fetchTicketActivity.fulfilled, (state, action) => {
        state.loading.ticketActivity = false;

        const payload = action.payload;

        if (Array.isArray(payload)) {
          state.ticketActivity = payload;
        } else if (payload.labels && payload.assigned) {
          state.ticketActivity = (payload.labels as string[]).map(
            (label: string, index: number) => ({
              date: label,
              opened: payload.assigned[index] ?? 0,
              solved: payload.solved[index] ?? 0,
            }),
          );
        } else {
          state.ticketActivity = [];
        }
      })
      .addCase(fetchTicketActivity.rejected, (state, action) => {
        state.loading.ticketActivity = false;
        state.error.ticketActivity = action.payload as string;
      });

    // ---- Priority Distribution ----
    builder
      .addCase(fetchPriorityDistribution.pending, (state) => {
        state.loading.priorityDistribution = true;
        state.error.priorityDistribution = null;
      })
      .addCase(fetchPriorityDistribution.fulfilled, (state, action) => {
        state.loading.priorityDistribution = false;
        state.priorityDistribution = action.payload;
      })
      .addCase(fetchPriorityDistribution.rejected, (state, action) => {
        state.loading.priorityDistribution = false;
        state.error.priorityDistribution = action.payload as string;
      });

    // ---- Category Analysis ----
    builder
      .addCase(fetchCategoryAnalysis.pending, (state) => {
        state.loading.categoryAnalysis = true;
        state.error.categoryAnalysis = null;
      })
      .addCase(fetchCategoryAnalysis.fulfilled, (state, action) => {
        state.loading.categoryAnalysis = false;
        state.categoryAnalysis = action.payload;
      })
      .addCase(fetchCategoryAnalysis.rejected, (state, action) => {
        state.loading.categoryAnalysis = false;
        state.error.categoryAnalysis = action.payload as string;
      });

    // ---- Engineer Performance ----
    builder
      .addCase(fetchEngineerPerformance.pending, (state) => {
        state.loading.engineerPerformance = true;
        state.error.engineerPerformance = null;
      })
      .addCase(fetchEngineerPerformance.fulfilled, (state, action) => {
        state.loading.engineerPerformance = false;
        state.engineerPerformance = action.payload;
      })
      .addCase(fetchEngineerPerformance.rejected, (state, action) => {
        state.loading.engineerPerformance = false;
        state.error.engineerPerformance = action.payload as string;
      });
  },
});

export const { setReportsDateRange, clearReportsErrors, resetReports } =
  reportsSlice.actions;
export default reportsSlice.reducer;
