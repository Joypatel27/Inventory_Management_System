import { createSlice } from "@reduxjs/toolkit";
import type { PayloadAction } from "@reduxjs/toolkit";

interface AuthState {
  fullName: string;
  department: string;
  departmentId: string;
  role: string;
  email: string;
  password: string;
  forgotEmail: string;
  otp: string;
  userId: string | null;
  token: string | null;
  isLoggedIn: boolean;
  departments: { id: string; name: string }[];
}

function normalizeRole(role: string | null): string {
  const r = (role || "").toLowerCase().trim();
  if (r === "admin") return "Admin";
  if (r === "support engineer") return "Support Engineer";
  return "Employee";
}

const initialState: AuthState = {
  fullName: localStorage.getItem("user_fullname") || "",
  department: "",
  departmentId: "",
  role: normalizeRole(localStorage.getItem("user_role")),
  email: "",
  password: "",
  forgotEmail: "",
  otp: "",
  userId: localStorage.getItem("user_id"),
  token: localStorage.getItem("access_token"),
  isLoggedIn: !!localStorage.getItem("access_token"),
  departments: [],
};

const authSlice = createSlice({
  name: "auth",
  initialState,
  reducers: {
    setCreateAccountData: (
      state,
      action: PayloadAction<{
        fullName: string;
        department: string;
        departmentId: string;
        role: string;
        email: string;
      }>,
    ) => {
      state.fullName = action.payload.fullName;
      state.department = action.payload.department;
       state.departmentId = action.payload.departmentId; 
      state.role = action.payload.role;
      state.email = action.payload.email;
    },

    setRegisterData: (
      state,
      action: PayloadAction<{
        password: string;
      }>,
    ) => {
      state.password = action.payload.password;
    },
    setDepartments: (
      state,
      action: PayloadAction<{ id: string; name: string }[]>,
    ) => {
      state.departments = action.payload;
    },

    setLoginData: (
      state,
      action: PayloadAction<{
        email: string;
        password: string;
      }>,
    ) => {
      state.email = action.payload.email;
      state.password = action.payload.password;
    },

    setForgotEmail: (state, action: PayloadAction<string>) => {
      state.forgotEmail = action.payload;
    },

    setOtp: (state, action: PayloadAction<string>) => {
      state.otp = action.payload;
    },

    clearForgotData: (state) => {
      state.forgotEmail = "";
      state.otp = "";
    },
    setLoginSuccess: (
      state,
      action: PayloadAction<{
        userId: string;
        role: string;
        token: string;
        fullName?: string;
        email?: string;
      }>,
    ) => {
      const normalizedRole = normalizeRole(action.payload.role);
      state.userId = action.payload.userId;
      state.role = normalizedRole;
      state.token = action.payload.token;
      state.isLoggedIn = true;
      if (action.payload.fullName) {
        state.fullName = action.payload.fullName;
        localStorage.setItem("user_fullname", action.payload.fullName);
      }
      if (action.payload.email) state.email = action.payload.email;
      localStorage.setItem("access_token", action.payload.token);
      localStorage.setItem("user_id", action.payload.userId);
      localStorage.setItem("user_role", normalizedRole);
    },

    updateProfile: (
      state,
      action: PayloadAction<{
        fullName: string;
        role: string;
      }>,
    ) => {
      const normalizedRole = normalizeRole(action.payload.role);
      state.fullName = action.payload.fullName;
      state.role = normalizedRole;
      localStorage.setItem("user_fullname", action.payload.fullName);
      localStorage.setItem("user_role", normalizedRole);
    },

    resetAuth: () => initialState,
    logout: (state) => {
      localStorage.removeItem("access_token");
      localStorage.removeItem("user_id");
      localStorage.removeItem("user_role");
      localStorage.removeItem("user_fullname");
      state.userId = null;
      state.token = null;
      state.isLoggedIn = false;
      state.role = "Employee";
      state.fullName = "";
      state.email = "";
    },
  },
});

export const {
  setCreateAccountData,
  setRegisterData,
  setDepartments,
  setLoginData,
  setForgotEmail,
  setOtp,
  clearForgotData,
  setLoginSuccess,
  updateProfile,
  resetAuth,
  logout,
} = authSlice.actions;

export default authSlice.reducer;
