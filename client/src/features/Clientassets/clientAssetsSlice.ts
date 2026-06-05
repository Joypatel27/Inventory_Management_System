import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import type { PayloadAction } from "@reduxjs/toolkit";
import {
  getClientAssets,
  deleteClientAsset,
  createCompleteClientAsset,
  getClientAssetById,
  updateCompleteClientAsset,
  returnClientAsset,
} from "../../services/clientAssetsApi";

export type FilterTabType =
  | "Developer"
  | "ClientProject"
  | "Brand"
  | "AssignedDate"
  | "Status";
export type DateFilterMode =
  | "today"
  | "tomorrow"
  | "yesterday"
  | "custom"
  | null;

export interface DeveloperItem {
  id: string;
  name: string;
  initials: string;
}

interface ClientAssetsState {
  assets: any[];
  totalAssets: number;
  loading: boolean;
  error: string | null;
  currentPage: number;
  limit: number;
  showFilter: boolean;
  editingAsset: any | null;
  deletingAsset: any | null;
  addingAsset: boolean;
  selectedAsset: any | null;
  filterActiveTab: FilterTabType;
  filterSearchQuery: string;
  searchQuery: string;
  selectedDevelopers: DeveloperItem[];
  selectedClientProjects: string[];
  selectedBrands: string[];
  selectedStatuses: string[];
  dateFilterMode: DateFilterMode;
  startDate: string;
  endDate: string;
  appliedFilters: {
    developer_name?: string;
    client_project?: string;
    brand?: string;
    status?: string;
    start_date?: string;
    end_date?: string;
  };
}

const initialState: ClientAssetsState = {
  assets: [],
  totalAssets: 0,
  loading: false,
  error: null,
  currentPage: 1,
  limit: 10,
  showFilter: false,
  editingAsset: null,
  deletingAsset: null,
  addingAsset: false,
  selectedAsset: null,
  filterActiveTab: "Developer",
  filterSearchQuery: "",
  searchQuery: "",
  selectedDevelopers: [],
  selectedClientProjects: [],
  selectedBrands: [],
  selectedStatuses: [],
  dateFilterMode: null,
  startDate: "",
  endDate: "",

  appliedFilters: {},
};

export const fetchClientAssets = createAsyncThunk(
  "clientAssets/fetchClientAssets",
  async (
    params: {
      skip?: number;
      limit?: number;
      page?: number;
      size?: number;
      developer_name?: string;
      client_project?: string;
      brand?: string;
      assigned_date?: string;
      status?: string;
      search?: string;
      sort_by?: string;
      sort_order?: string;
    },
    { rejectWithValue },
  ) => {
    try {
      const response = await getClientAssets(params);
      return response;
    } catch (error: any) {
      return rejectWithValue(error || "Failed to fetch client assets");
    }
  },
);

export const deleteClientAssetThunk = createAsyncThunk(
  "clientAssets/deleteClientAsset",
  async (assetId: string, { dispatch, getState, rejectWithValue }) => {
    try {
      const response = await deleteClientAsset(assetId);
      const state = getState() as any;
      const { currentPage, limit, appliedFilters } = state.clientAssets;
      dispatch(
        fetchClientAssets({
          skip: (currentPage - 1) * limit,
          limit,
          page: currentPage,
          size: limit,
          ...appliedFilters,
        }),
      );
      return response;
    } catch (error: any) {
      return rejectWithValue(error || "Failed to delete client asset");
    }
  },
);

export const fetchClientAssetByIdThunk = createAsyncThunk(
  "clientAssets/fetchClientAssetById",
  async (assetId: string, { rejectWithValue }) => {
    try {
      const response = await getClientAssetById(assetId);
      return response;
    } catch (error: any) {
      return rejectWithValue(error || "Failed to fetch client asset details");
    }
  },
);

export const createClientAssetThunk = createAsyncThunk(
  "clientAssets/createClientAsset",
  async (formData: FormData, { dispatch, getState, rejectWithValue }) => {
    try {
      const response = await createCompleteClientAsset(formData);
      const state = getState() as any;
      const { currentPage, limit, appliedFilters } = state.clientAssets;
      dispatch(
        fetchClientAssets({
          skip: (currentPage - 1) * limit,
          limit,
          page: currentPage,
          size: limit,
          ...appliedFilters,
        }),
      );
      return response;
    } catch (error: any) {
      return rejectWithValue(error || "Failed to create complete client asset");
    }
  },
);

export const updateClientAssetThunk = createAsyncThunk(
  "clientAssets/updateClientAsset",
  async (
    { id, formData }: { id: string; formData: FormData },
    { dispatch, getState, rejectWithValue },
  ) => {
    try {
      const response = await updateCompleteClientAsset(id, formData);
      const state = getState() as any;
      const { currentPage, limit, appliedFilters } = state.clientAssets;
      dispatch(
        fetchClientAssets({
          skip: (currentPage - 1) * limit,
          limit,
          page: currentPage,
          size: limit,
          ...appliedFilters,
        }),
      );
      return response;
    } catch (error: any) {
      return rejectWithValue(error || "Failed to update client asset");
    }
  },
);

export const returnClientAssetThunk = createAsyncThunk(
  "clientAssets/returnClientAsset",
  async (assetId: string, { dispatch, getState, rejectWithValue }) => {
    try {
      const response = await returnClientAsset(assetId);
      const state = getState() as any;
      const { currentPage, limit, appliedFilters, searchQuery } = state.clientAssets;
      dispatch(
        fetchClientAssets({
          skip: (currentPage - 1) * limit,
          limit,
          page: currentPage,
          size: limit,
          search: searchQuery,
          ...appliedFilters,
        }),
      );
      return response;
    } catch (error: any) {
      return rejectWithValue(error || "Failed to return client asset");
    }
  },
);

const clientAssetsSlice = createSlice({
  name: "clientAssets",
  initialState,
  reducers: {
    setCurrentPage: (state, action: PayloadAction<number>) => {
      state.currentPage = action.payload;
    },
    setLimit: (state, action: PayloadAction<number>) => {
      state.limit = action.payload;
      state.currentPage = 1;
    },

    // Modal/Panel
    setShowFilter: (state, action: PayloadAction<boolean>) => {
      state.showFilter = action.payload;
    },
    setEditingAsset: (state, action: PayloadAction<any>) => {
      state.editingAsset = action.payload;
    },
    setDeletingAsset: (state, action: PayloadAction<any>) => {
      state.deletingAsset = action.payload;
    },
    setAddingAsset: (state, action: PayloadAction<boolean>) => {
      state.addingAsset = action.payload;
    },
    setSelectedAsset: (state, action: PayloadAction<any>) => {
      state.selectedAsset = action.payload;
    },

    // Filter UI
    setFilterActiveTab: (state, action: PayloadAction<FilterTabType>) => {
      state.filterActiveTab = action.payload;
      state.filterSearchQuery = "";
    },
    setFilterSearchQuery: (state, action: PayloadAction<string>) => {
      state.filterSearchQuery = action.payload;
    },
    setSearchQuery: (state, action: PayloadAction<string>) => {
      state.searchQuery = action.payload;
      state.currentPage = 1;
    },

    addSelectedDeveloper: (state, action: PayloadAction<DeveloperItem>) => {
      if (!state.selectedDevelopers.find((d) => d.id === action.payload.id)) {
        state.selectedDevelopers.push(action.payload);
      }
    },
    removeSelectedDeveloper: (state, action: PayloadAction<string>) => {
      state.selectedDevelopers = state.selectedDevelopers.filter(
        (d) => d.id !== action.payload,
      );
    },

    toggleClientProject: (state, action: PayloadAction<string>) => {
      const val = action.payload;
      if (val === "All") {
        state.selectedClientProjects = [];
      } else {
        if (state.selectedClientProjects.includes(val)) {
          state.selectedClientProjects = state.selectedClientProjects.filter(
            (v) => v !== val,
          );
        } else {
          state.selectedClientProjects.push(val);
        }
      }
    },
    removeClientProject: (state, action: PayloadAction<string>) => {
      state.selectedClientProjects = state.selectedClientProjects.filter(
        (v) => v !== action.payload,
      );
    },
    toggleBrand: (state, action: PayloadAction<string>) => {
      const val = action.payload;
      if (val === "All") {
        state.selectedBrands = [];
      } else {
        if (state.selectedBrands.includes(val)) {
          state.selectedBrands = state.selectedBrands.filter((v) => v !== val);
        } else {
          state.selectedBrands.push(val);
        }
      }
    },
    removeBrand: (state, action: PayloadAction<string>) => {
      state.selectedBrands = state.selectedBrands.filter(
        (v) => v !== action.payload,
      );
    },

    toggleAssetStatus: (state, action: PayloadAction<string>) => {
      const val = action.payload;
      if (val === "All") {
        state.selectedStatuses = [];
      } else {
        if (state.selectedStatuses.includes(val)) {
          state.selectedStatuses = state.selectedStatuses.filter(
            (v) => v !== val,
          );
        } else {
          state.selectedStatuses.push(val);
        }
      }
    },
    removeAssetStatus: (state, action: PayloadAction<string>) => {
      state.selectedStatuses = state.selectedStatuses.filter(
        (v) => v !== action.payload,
      );
    },

    setDateFilterMode: (state, action: PayloadAction<DateFilterMode>) => {
      state.dateFilterMode = action.payload;
      const today = new Date();
      const toISO = (d: Date) => {
        const y = d.getFullYear();
        const m = String(d.getMonth() + 1).padStart(2, "0");
        const day = String(d.getDate()).padStart(2, "0");
        return `${y}-${m}-${day}`;
      };
      if (action.payload === "today") {
        state.startDate = toISO(today);
        state.endDate = toISO(today);
      } else if (action.payload === "tomorrow") {
        const tomorrow = new Date(today);
        tomorrow.setDate(today.getDate() + 1);
        state.startDate = toISO(tomorrow);
        state.endDate = toISO(tomorrow);
      } else if (action.payload === "yesterday") {
        const yesterday = new Date(today);
        yesterday.setDate(today.getDate() - 1);
        state.startDate = toISO(yesterday);
        state.endDate = toISO(yesterday);
      } else if (action.payload === "custom") {
      } else {
        state.startDate = "";
        state.endDate = "";
      }
    },
    setStartDate: (state, action: PayloadAction<string>) => {
      state.startDate = action.payload;
    },
    setEndDate: (state, action: PayloadAction<string>) => {
      state.endDate = action.payload;
    },

    applyClientAssetFilters: (
      state,
      action: PayloadAction<{
        developer_name?: string;
        client_project?: string;
        brand?: string;
        status?: string;
        start_date?: string;
        end_date?: string;
      }>,
    ) => {
      state.appliedFilters = action.payload;
      state.currentPage = 1;
    },
    clearClientAssetFilters: (state) => {
      state.selectedDevelopers = [];
      state.selectedClientProjects = [];
      state.selectedBrands = [];
      state.selectedStatuses = [];
      state.filterSearchQuery = "";
      state.searchQuery = "";
      state.dateFilterMode = null;
      state.startDate = "";
      state.endDate = "";
      state.appliedFilters = {};
      state.currentPage = 1;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchClientAssets.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchClientAssets.fulfilled, (state, action) => {
        state.loading = false;
        state.assets = action.payload.items || [];
        state.totalAssets =
          action.payload.total || action.payload.items?.length || 0;
      })
      .addCase(fetchClientAssets.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload as string;
      });
  },
});

export const {
  setCurrentPage,
  setLimit,
  setShowFilter,
  setEditingAsset,
  setDeletingAsset,
  setAddingAsset,
  setSelectedAsset,
  setFilterActiveTab,
  setFilterSearchQuery,
  setSearchQuery,
  addSelectedDeveloper,
  removeSelectedDeveloper,
  toggleClientProject,
  removeClientProject,
  toggleBrand,
  removeBrand,
  toggleAssetStatus,
  removeAssetStatus,
  setDateFilterMode,
  setStartDate,
  setEndDate,
  applyClientAssetFilters,
  clearClientAssetFilters,
} = clientAssetsSlice.actions;

export default clientAssetsSlice.reducer;
