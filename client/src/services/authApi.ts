import axios from "axios";
const BASE_URL = import.meta.env.VITE_BASE_URL as string;

const api = axios.create({
  baseURL: BASE_URL,
  headers: {
    "Content-Type": "application/json",
  },
});

api.interceptors.request.use((config) => {
  const token = localStorage.getItem("access_token");

  console.log("TOKEN SENT:", token);

  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }

  return config;
});

api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      console.log("Token expired or unauthorized");

      localStorage.removeItem("access_token");
      window.location.href = "/login";
    }

    return Promise.reject(error);
  }
);

// ================= REGISTER ================= //

export const registerUser = async (data: {
  full_name: string;
  email: string;
  password: string;
  status: string;
  department_id: string;
}) => {
  console.log("Register Payload:", JSON.stringify(data));
  try {
    const res = await api.post("/api/auth/register", data);
    return res.data;
  } catch (error) {
    const err = error as { response?: { data?: string } };
    throw err.response?.data || "Registration failed";
  }
};
// ================= DEPARTMENTS ================= //

export const getDepartments = async (): Promise<{ id: string; name: string }[]> => {
  try {
    const res = await api.get("/api/auth/departments");
    return res.data;
  } catch (error) {
    const err = error as { response?: { data?: string } };
    throw err.response?.data || "Failed to fetch departments";
  }
};

// ================= LOGIN ================= //

export const loginUser = async (data: { email: string; password: string }) => {
  try {
    const res = await api.post("/api/auth/login", data);
    return res.data;
  } catch (error) {
    const err = error as { response?: { data?: string } };
    throw err.response?.data || "Login failed";
  }
};

// ================= FORGOT PASSWORD FLOW ================= //

export const sendOtp = async (email: string) => {
  try {
    const res = await api.post("/api/auth/forgot-password", { email });
    return res.data;
  } catch (error) {
    const err = error as { response?: { data?: string } };
    throw err.response?.data || "Failed to send OTP";
  }
};

export const verifyOtp = async (data: { email: string; otp: string }) => {
  try {
    const res = await api.post("/api/auth/verify-otp", data);
    return res.data;
  } catch (error) {
    const err = error as { response?: { data?: string } };
    throw err.response?.data || "OTP verification failed";
  }
};

export const resetPassword = async (data: {
  token: string;
  new_password: string;
}) => {
  try {
    const res = await api.post(
      "/api/auth/reset-password",
      data,
    );
    return res.data;
  } catch (error) {
      const err = error as { response?: { data?: string } };
    throw err.response?.data || "Reset password failed";
  }
};


export default api;
