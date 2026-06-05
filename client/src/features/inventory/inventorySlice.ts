import {
  createSlice,
  createAsyncThunk,
  type PayloadAction,
} from "@reduxjs/toolkit";
import {
  fetchAssetsApi,
  updateAssetApi,
  deleteAssetApi,
  fetchEmployeesApi,
  assignAssetApi,
  fetchSmartSuggestionsApi,
  type SmartSuggestion,
  type EmployeeOption,
  type AssignAssetPayload,
} from "../../services/inventoryApi";

export interface AttachedAsset {
  id: string;
  name: string;
  serial: string;
  date: string;
  status: string;
}

export interface PrimaryImage {
  attachmentId: string;
  fileName: string;
  filePath: string;
  fileType: string;
  isPrimary: boolean;
}

export interface InventoryItem {
  assetId: string;
  itemName?: string;
  category: string;
  subCategory: string;
  serialNo: string;
  assignedTo: string;
  assignedUserDepartment?: string;
  status: "Assigned" | "Available" | "Under repair" | "Scrap" | string;
  brand?: string;
  model?: string;
  condition?: string;
  notes?: string;
  vendor?: string;
  purchaseCost?: string;
  assignedDate?: string;
  location?: string;
  tableNo?: string;
  purchaseDate?: string;
  invoiceNo?: string;
  warrantyExpiry?: string;
  amcExpiry?: string;
  attachedAssets?: AttachedAsset[];
  assignedUserName?: string;
  primaryImage?: PrimaryImage;
  categoryId?: string;
  subCategoryId?: string;
  displayId?: string; // human-readable ID like IT-002 — for UI display only
}

interface InventoryState {
  data: InventoryItem[];
  total: number;
  loading: boolean;
  error: string | null;
  search: string;
  filters: {
    status: string[];
    category: string[];
  };
  employees: EmployeeOption[];
  employeesLoading: boolean;
  assignLoading: boolean;
  assignError: string | null;
  suggestions: SmartSuggestion[];
  suggestionsLoading: boolean;
}

const initialState: InventoryState = {
  data: [],
  total: 0,
  loading: false,
  error: null,
  search: "",
  filters: {
    status: [],
    category: [],
  },
  employees: [],
  employeesLoading: false,
  assignLoading: false,
  assignError: null,
  suggestions: [],
  suggestionsLoading: false,
};

export interface FetchInventoryParams {
  skip?: number;
  limit?: number;
  search?: string;
  sortBy?: string;
  sortOrder?: string;
  status?: string;
  categoryId?: string;
  subCategoryId?: string;
}

const getErrorDetail = (error: unknown, fallback: string) => {
  const detail = (error as { response?: { data?: { detail?: unknown } } })?.response?.data?.detail;
  return typeof detail === "string" ? detail : fallback;
};

export const fetchInventoryThunk = createAsyncThunk(
  "inventory/fetchInventory",
  async (params: FetchInventoryParams | undefined, { rejectWithValue }) => {
    try {
      return await fetchAssetsApi(
        params?.skip,
        params?.limit,
        params?.search,
        params?.sortBy,
        params?.sortOrder,
        params?.status,
        params?.categoryId,
        params?.subCategoryId,
      );
    } catch (error: any) {
      return rejectWithValue(getErrorDetail(error, "Failed to fetch inventory"));
    }
  },
);

export const addInventoryThunk = createAsyncThunk(
  "inventory/addInventory",
  async (item: InventoryItem) => {
    await new Promise((resolve) => setTimeout(resolve, 500));
    return item;
  },
);

export const editInventoryThunk = createAsyncThunk(
  "inventory/editInventory",
  async (item: InventoryItem, { rejectWithValue }) => {
    try {
      const fd = new FormData();
      if (item.itemName) fd.append("item_name", item.itemName);
      if (item.status) fd.append("status", item.status);
      if (item.category) fd.append("category_id", item.category);
      if (item.subCategory) fd.append("sub_category_id", item.subCategory);
      if (item.brand) fd.append("brand", item.brand);
      if (item.model) fd.append("model", item.model);
      if (item.serialNo) fd.append("serial_no", item.serialNo);
      if (item.condition) fd.append("asset_condition", item.condition);
      if (item.notes) fd.append("notes", item.notes);
      if (item.vendor) fd.append("vendor", item.vendor);
      if (item.purchaseCost) fd.append("purchase_cost", item.purchaseCost);
      if (item.purchaseDate) fd.append("purchase_date", item.purchaseDate);
      if (item.invoiceNo) fd.append("invoice_number", item.invoiceNo);
      if (item.warrantyExpiry) fd.append("warranty_expiry", item.warrantyExpiry);
      if (item.amcExpiry) fd.append("amc_expiry", item.amcExpiry);

      return await updateAssetApi(item.assetId, fd);
    } catch (error: unknown) {
      return rejectWithValue(getErrorDetail(error, "Failed to update asset"));
    }
  },
);

export const deleteInventoryThunk = createAsyncThunk(
  "inventory/deleteInventory",
  async (assetId: string, { rejectWithValue }) => {
    try {
      await deleteAssetApi(assetId);
      return assetId;
    } catch (error: unknown) {
      return rejectWithValue(getErrorDetail(error, "Failed to delete asset"));
    }
  },
);

export const fetchEmployeesThunk = createAsyncThunk(
  "inventory/fetchEmployees",
  async (search: string | undefined, { rejectWithValue }) => {
    try {
      return await fetchEmployeesApi(search);
    } catch (error: unknown) {
      return rejectWithValue(getErrorDetail(error, "Failed to fetch employees"));
    }
  },
);

export const fetchSmartSuggestionsThunk = createAsyncThunk(
  "inventory/fetchSmartSuggestions",
  async (assetId: string, { rejectWithValue }) => {
    try {
      return await fetchSmartSuggestionsApi(assetId);
    } catch (error: unknown) {
      return rejectWithValue(getErrorDetail(error, "Failed to fetch smart suggestions"));
    }
  },
);

export const assignAssetThunk = createAsyncThunk(
  "inventory/assignAsset",
  async (payload: AssignAssetPayload, { rejectWithValue }) => {
    try {
      const result = await assignAssetApi(payload);
      return {
        assetId: payload.asset_id,
        assignedTo: payload.assigned_to,
        result,
      };
    } catch (error: unknown) {
      return rejectWithValue(getErrorDetail(error, "Failed to assign asset"));
    }
  },
);

const inventorySlice = createSlice({
  name: "inventory",
  initialState,
  reducers: {
    addItem: (state, action: PayloadAction<InventoryItem>) => {
      state.data.unshift(action.payload);
    },
    updateItem: (state, action: PayloadAction<InventoryItem>) => {
      const index = state.data.findIndex(
        (item) => item.assetId === action.payload.assetId,
      );
      if (index !== -1) {
        state.data[index] = action.payload;
      }
    },
    setSearch: (state, action: PayloadAction<string>) => {
      state.search = action.payload;
    },
  },
  extraReducers: (builder) => {
    builder.addCase(fetchInventoryThunk.pending, (state) => {
      state.loading = true;
      state.error = null;
    });
    builder.addCase(fetchInventoryThunk.fulfilled, (state, action) => {
      state.loading = false;
      state.data = action.payload.items;
      state.total = action.payload.total;
    });
    builder.addCase(fetchInventoryThunk.rejected, (state, action) => {
      state.loading = false;
      state.error = (action.payload as string) || "Failed to fetch inventory";
    });

    builder.addCase(addInventoryThunk.pending, (state) => {
      state.loading = true;
    });
    builder.addCase(addInventoryThunk.fulfilled, (state, action) => {
      state.loading = false;
      state.data.unshift(action.payload);
    });
    builder.addCase(addInventoryThunk.rejected, (state, action) => {
      state.loading = false;
      state.error = action.error.message || "Failed to add inventory";
    });

    builder.addCase(editInventoryThunk.pending, (state) => {
      state.loading = true;
    });
    builder.addCase(editInventoryThunk.fulfilled, (state, action) => {
      state.loading = false;
      const index = state.data.findIndex(
        (item) => item.assetId === action.payload.assetId,
      );
      if (index !== -1) {
        state.data[index] = action.payload;
      }
    });
    builder.addCase(editInventoryThunk.rejected, (state, action) => {
      state.loading = false;
      state.error = action.error.message || "Failed to edit inventory";
    });

    builder.addCase(deleteInventoryThunk.pending, (state) => {
      state.loading = true;
    });
    builder.addCase(deleteInventoryThunk.fulfilled, (state, action) => {
      state.loading = false;
      state.data = state.data.filter((item) => item.assetId !== action.payload);
    });
    builder.addCase(deleteInventoryThunk.rejected, (state, action) => {
      state.loading = false;
      state.error = action.error.message || "Failed to delete inventory";
    });

    builder.addCase(fetchEmployeesThunk.pending, (state) => {
      state.employeesLoading = true;
    });
    builder.addCase(fetchEmployeesThunk.fulfilled, (state, action) => {
      state.employeesLoading = false;
      state.employees = action.payload;
    });
    builder.addCase(fetchEmployeesThunk.rejected, (state, action) => {
      state.employeesLoading = false;
      state.error = (action.payload as string) || "Failed to fetch employees";
    });

    builder.addCase(fetchSmartSuggestionsThunk.pending, (state) => {
      state.suggestionsLoading = true;
    });
    builder.addCase(fetchSmartSuggestionsThunk.fulfilled, (state, action) => {
      state.suggestionsLoading = false;
      state.suggestions = action.payload;
    });
    builder.addCase(fetchSmartSuggestionsThunk.rejected, (state, action) => {
      state.suggestionsLoading = false;
      state.error = (action.payload as string) || "Failed to fetch suggestions";
    });

    builder.addCase(assignAssetThunk.pending, (state) => {
      state.assignLoading = true;
      state.assignError = null;
    });
    builder.addCase(assignAssetThunk.fulfilled, (state, action) => {
      state.assignLoading = false;
      const index = state.data.findIndex(
        (item) => item.assetId === action.payload.assetId,
      );
      if (index !== -1) {
        state.data[index].status = "Assigned";
        state.data[index].assignedTo = action.payload.assignedTo;
      }
    });
    builder.addCase(assignAssetThunk.rejected, (state, action) => {
      state.assignLoading = false;
      state.assignError = (action.payload as string) || "Failed to assign asset";
    });
  },
});

export const {
  addItem,
  updateItem,
  setSearch,
} = inventorySlice.actions;

export default inventorySlice.reducer;
