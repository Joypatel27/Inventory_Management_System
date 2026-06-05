import { createAsyncThunk, createSlice, type PayloadAction } from "@reduxjs/toolkit";
import * as api from "../../services/settingsApi";
import {
  categoriesSchema,
  subcategoriesSchema,
  recentActivitiesResponseSchema,
  recentlyDeletedResponseSchema,
} from "./settingSchema";

export type Subcategory = { sub_category_id: string; name: string; category_id: string };
export type Category = { category_id: string; name: string };
export type ActiveTab = "general" | "recentActivities" | "recentDeleted";

export interface Activity {
  id: number;
  date_time: string;
  user_name: string;
  action_type: string;
  entity_type: string;
  entity_id: string;
  details: string;
}

export interface DeletedItemType {
  entity_type: string;
  entity_id: string;
  name: string;
  deleted_by: string | null;
  deleted_at: string | null;
}

interface SettingsState {
  activeTab: ActiveTab;
  searchTerm: string;
  categories: Category[];
  subcategories: Subcategory[];
  recentActivities: Activity[];
  recentActivitiesTotal: number;
  recentDeleted: DeletedItemType[];
  recentDeletedTotal: number;
  isSaving: boolean;
  error: string | null;
  categoriesError: string | null;
  subcategoriesError: string | null;
  recentActivitiesError: string | null;
  recentDeletedError: string | null;
}

const initialState: SettingsState = {
  activeTab: "general",
  searchTerm: "",
  categories: [],
  subcategories: [],
  recentActivities: [],
  recentActivitiesTotal: 0,
  recentDeleted: [],
  recentDeletedTotal: 0,
  isSaving: false,
  error: null,
  categoriesError: null,
  subcategoriesError: null,
  recentActivitiesError: null,
  recentDeletedError: null,
};

export const fetchCategories = createAsyncThunk<Category[], void, { rejectValue: string }>(
  "settings/fetchCategories",
  async (_, thunkAPI) => {
    try {
      const data = await api.fetchCategoriesApi();
      const parsed = categoriesSchema.safeParse(data);
      if (!parsed.success) {
        return thunkAPI.rejectWithValue("Invalid categories response from server.");
      }
      return parsed.data;
    } catch (error: any) {
      const status = error?.response?.status;
      if (status >= 500) {
        return thunkAPI.rejectWithValue("Internal server error fetching categories.");
      }
      return thunkAPI.rejectWithValue("Failed to fetch categories.");
    }
  },
);

export const fetchSubcategories = createAsyncThunk<Subcategory[], void, { rejectValue: string }>(
  "settings/fetchSubcategories",
  async (_, thunkAPI) => {
    try {
      const data = await api.fetchSubcategoriesApi();
      const parsed = subcategoriesSchema.safeParse(data);
      if (!parsed.success) {
        return thunkAPI.rejectWithValue("Invalid subcategories response from server.");
      }
      return parsed.data;
    } catch (error: any) {
      const status = error?.response?.status;
      if (status >= 500) {
        return thunkAPI.rejectWithValue("Internal server error fetching sub-categories.");
      }
      return thunkAPI.rejectWithValue("Failed to fetch sub-categories.");
    }
  },
);

export const fetchRecentActivitiesAsync = createAsyncThunk<
  { activities: Activity[]; total: number },
  { page?: number; size?: number; search?: string; entity_type?: string; action_type?: string },
  { rejectValue: string }
>(
  "settings/fetchRecentActivities",
  async (params = {}, thunkAPI) => {
    try {
      const data = await api.fetchRecentActivitiesApi(params);
      const parsed = recentActivitiesResponseSchema.safeParse(data);
      if (!parsed.success) {
        return thunkAPI.rejectWithValue("Invalid recent activities response from server.");
      }
      return parsed.data;
    } catch (error: any) {
      const status = error?.response?.status;
      if (status >= 500) {
        return thunkAPI.rejectWithValue("Internal server error fetching recent activities.");
      }
      return thunkAPI.rejectWithValue("Failed to fetch recent activities.");
    }
  },
);

export const fetchRecentlyDeletedAsync = createAsyncThunk<
  { items: DeletedItemType[]; total: number },
  { page?: number; size?: number; search?: string; entity_type?: string },
  { rejectValue: string }
>(
  "settings/fetchRecentlyDeleted",
  async (params = {}, thunkAPI) => {
    try {
      const data = await api.fetchRecentlyDeletedApi(params);
      const parsed = recentlyDeletedResponseSchema.safeParse(data);
      if (!parsed.success) {
        return thunkAPI.rejectWithValue("Invalid recently deleted response from server.");
      }
      return parsed.data;
    } catch (error: any) {
      const status = error?.response?.status;
      if (status >= 500) {
        return thunkAPI.rejectWithValue("Internal server error fetching recently deleted items.");
      }
      return thunkAPI.rejectWithValue("Failed to fetch recently deleted items.");
    }
  },
);

export const restoreItemAsync = createAsyncThunk(
  "settings/restoreItem",
  async ({ entity_type, entity_id }: { entity_type: string; entity_id: string }, thunkAPI) => {
    const res = await api.restoreItemApi(entity_type, entity_id);
    thunkAPI.dispatch(fetchRecentlyDeletedAsync({}));
    thunkAPI.dispatch(fetchRecentActivitiesAsync({}));
    return res;
  }
);

export const addCategoryAsync = createAsyncThunk(
  "settings/addCategory",
  async (name: string) => {
    return await api.addCategoryApi(name);
  }
);

export const addSubcategoryAsync = createAsyncThunk(
  "settings/addSubcategory",
  async (payload: { category_id: string; name: string }) => {
    return await api.addSubcategoryApi(payload.category_id, payload.name);
  }
);

export const deleteCategoryAsync = createAsyncThunk(
  "settings/deleteCategory",
  async (category_id: string) => {
    await api.deleteCategoryApi(category_id);
    return category_id;
  }
);

export const deleteSubcategoryAsync = createAsyncThunk(
  "settings/deleteSubcategory",
  async (sub_category_id: string) => {
    await api.deleteSubcategoryApi(sub_category_id);
    return sub_category_id;
  }
);

export const editCategoryAsync = createAsyncThunk(
  "settings/editCategory",
  async (payload: { category_id: string; name: string }) => {
    return await api.editCategoryApi(payload.category_id, payload.name);
  }
);

export const editSubcategoryAsync = createAsyncThunk(
  "settings/editSubcategory",
  async (payload: { sub_category_id: string; name: string }) => {
    return await api.editSubcategoryApi(payload.sub_category_id, payload.name);
  }
);

const settingsSlice = createSlice({
  name: "settings",
  initialState,
  reducers: {
    setActiveTab(state, action: PayloadAction<ActiveTab>) {
      state.activeTab = action.payload;
    },
    setSearchTerm(state, action: PayloadAction<string>) {
      state.searchTerm = action.payload;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchCategories.pending, (state) => {
        state.error = null;
        state.categoriesError = null;
      })
      .addCase(fetchCategories.fulfilled, (state, action) => {
        state.categories = action.payload;
      })
      .addCase(fetchCategories.rejected, (state, action) => {
        state.categoriesError = (action.payload as string) || action.error.message || "Failed to fetch categories.";
      })
      .addCase(fetchSubcategories.pending, (state) => {
        state.error = null;
        state.subcategoriesError = null;
      })
      .addCase(fetchSubcategories.fulfilled, (state, action) => {
        state.subcategories = action.payload;
      })
      .addCase(fetchSubcategories.rejected, (state, action) => {
        state.subcategoriesError = (action.payload as string) || action.error.message || "Failed to fetch sub-categories.";
      })

      .addCase(addCategoryAsync.pending, (state) => {
        state.isSaving = true;
      })
      .addCase(addCategoryAsync.fulfilled, (state, action) => {
        state.isSaving = false;
        state.categories.push(action.payload);
      })
      .addCase(addCategoryAsync.rejected, (state, action) => {
        state.isSaving = false;
        state.error = action.error.message || "Failed to add category";
      })

      .addCase(addSubcategoryAsync.pending, (state) => {
        state.isSaving = true;
      })
      .addCase(addSubcategoryAsync.fulfilled, (state, action) => {
        state.isSaving = false;
        state.subcategories.push(action.payload);
      })
      .addCase(addSubcategoryAsync.rejected, (state, action) => {
        state.isSaving = false;
        state.error = action.error.message || "Failed to add subcategory";
      })

      .addCase(deleteCategoryAsync.fulfilled, (state, action) => {
        state.categories = state.categories.filter(
          (cat) => cat.category_id !== action.payload
        );
        state.subcategories = state.subcategories.filter(
          (sub) => sub.category_id !== action.payload
        ); // Cascade delete in UI
      })
      .addCase(deleteSubcategoryAsync.fulfilled, (state, action) => {
        state.subcategories = state.subcategories.filter(
          (sub) => sub.sub_category_id !== action.payload
        );
      })

      .addCase(editCategoryAsync.pending, (state) => {
        state.isSaving = true;
      })
      .addCase(editCategoryAsync.fulfilled, (state, action) => {
        state.isSaving = false;
        const index = state.categories.findIndex((c) => c.category_id === action.payload.category_id);
        if (index !== -1) {
          state.categories[index] = action.payload;
        }
      })
      .addCase(editCategoryAsync.rejected, (state, action) => {
        state.isSaving = false;
        state.error = action.error.message || "Failed to edit category";
      })

      .addCase(editSubcategoryAsync.pending, (state) => {
        state.isSaving = true;
      })
      .addCase(editSubcategoryAsync.fulfilled, (state, action) => {
        state.isSaving = false;
        const index = state.subcategories.findIndex((s) => s.sub_category_id === action.payload.sub_category_id);
        if (index !== -1) {
          state.subcategories[index] = action.payload;
        }
      })
      .addCase(editSubcategoryAsync.rejected, (state, action) => {
        state.isSaving = false;
        state.error = action.error.message || "Failed to edit subcategory";
      })

      .addCase(fetchRecentActivitiesAsync.pending, (state) => {
        state.recentActivitiesError = null;
      })
      .addCase(fetchRecentActivitiesAsync.fulfilled, (state, action) => {
        state.recentActivities = action.payload.activities || [];
        state.recentActivitiesTotal = action.payload.total || 0;
      })
      .addCase(fetchRecentActivitiesAsync.rejected, (state, action) => {
        state.recentActivitiesError = (action.payload as string) || action.error.message || "Failed to fetch recent activities.";
      })

      .addCase(fetchRecentlyDeletedAsync.pending, (state) => {
        state.recentDeletedError = null;
      })
      .addCase(fetchRecentlyDeletedAsync.fulfilled, (state, action) => {
        state.recentDeleted = action.payload.items || [];
        state.recentDeletedTotal = action.payload.total || 0;
      })
      .addCase(fetchRecentlyDeletedAsync.rejected, (state, action) => {
        state.recentDeletedError = (action.payload as string) || action.error.message || "Failed to fetch recently deleted items.";
      })

      .addCase(restoreItemAsync.pending, (state) => {
        state.isSaving = true;
      })
      .addCase(restoreItemAsync.fulfilled, (state) => {
        state.isSaving = false;
      })
      .addCase(restoreItemAsync.rejected, (state, action) => {
        state.isSaving = false;
        state.error = action.error.message || "Failed to restore item";
      });
  },
});

export const { setActiveTab, setSearchTerm } = settingsSlice.actions;
export default settingsSlice.reducer;
