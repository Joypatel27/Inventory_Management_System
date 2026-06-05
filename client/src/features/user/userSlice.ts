import { createSlice } from "@reduxjs/toolkit";
import type { PayloadAction } from "@reduxjs/toolkit";

export interface User {
  id: string;
  name: string;
  role: string;
  email: string;
  initials: string;
}

export interface FilterState {
  activeTab: "Name" | "Role" | "Department" | "Status" | "AssignedDate";
  searchQuery: string;
  selectedNames: User[];
  selectedRoles: string[];
  selectedDepartments: string[];
  selectedStatuses: string[];
}

const initialState: FilterState = {
  activeTab: "Name",
  searchQuery: "",
  selectedNames: [],
  selectedRoles: [],
  selectedDepartments: [],
  selectedStatuses: [],
};

const userFilterSlice = createSlice({
  name: "userFilter",
  initialState,
  reducers: {
    setActiveTab: (state, action: PayloadAction<FilterState["activeTab"]>) => {
      state.activeTab = action.payload;
      state.searchQuery = "";
    },
    setSearchQuery: (state, action: PayloadAction<string>) => {
      state.searchQuery = action.payload;
    },
    addSelectedName: (state, action: PayloadAction<User>) => {
      if (!state.selectedNames.find((u) => u.id === action.payload.id)) {
        state.selectedNames.push(action.payload);
      }
    },
    removeSelectedName: (state, action: PayloadAction<string>) => {
      state.selectedNames = state.selectedNames.filter(
        (u) => u.id !== action.payload,
      );
    },
    toggleRole: (state, action: PayloadAction<string>) => {
      const role = action.payload;
      if (role === "All") {
        state.selectedRoles = [];
      } else {
        if (state.selectedRoles.includes(role)) {
          state.selectedRoles = state.selectedRoles.filter((r) => r !== role);
        } else {
          state.selectedRoles.push(role);
        }
      }
    },
    removeRole: (state, action: PayloadAction<string>) => {
      state.selectedRoles = state.selectedRoles.filter(
        (r) => r !== action.payload,
      );
    },
    toggleDepartment: (state, action: PayloadAction<string>) => {
      const dept = action.payload;
      if (dept === "All") {
        state.selectedDepartments = [];
      } else {
        if (state.selectedDepartments.includes(dept)) {
          state.selectedDepartments = state.selectedDepartments.filter(
            (d) => d !== dept,
          );
        } else {
          state.selectedDepartments.push(dept);
        }
      }
    },
    removeDepartment: (state, action: PayloadAction<string>) => {
      state.selectedDepartments = state.selectedDepartments.filter(
        (d) => d !== action.payload,
      );
    },
    toggleStatus: (state, action: PayloadAction<string>) => {
      const status = action.payload;
      if (status === "All") {
        state.selectedStatuses = [];
      } else {
        if (state.selectedStatuses.includes(status)) {
          state.selectedStatuses = state.selectedStatuses.filter(
            (s) => s !== status,
          );
        } else {
          state.selectedStatuses.push(status);
        }
      }
    },
    removeStatus: (state, action: PayloadAction<string>) => {
      state.selectedStatuses = state.selectedStatuses.filter(
        (s) => s !== action.payload,
      );
    },
    clearAllFilters: (state) => {
      state.selectedNames = [];
      state.selectedRoles = [];
      state.selectedDepartments = [];
      state.selectedStatuses = [];
      state.searchQuery = "";
    },
  },
});

export const {
  setActiveTab,
  setSearchQuery,
  addSelectedName,
  removeSelectedName,
  toggleRole,
  removeRole,
  toggleDepartment,
  removeDepartment,
  toggleStatus,
  removeStatus,
  clearAllFilters,
} = userFilterSlice.actions;

export default userFilterSlice.reducer;
