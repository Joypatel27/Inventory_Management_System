import api from "./authApi";

export interface UserFilterParams {
  search?: string;
  departments?: string[];
  statuses?: string[];
  roles?: string[];
  page?: number;
  size?: number;
  sort_by?: string;
  sort_order?: string;
}

export interface UserProfileImage {
  attachment_id: string;
  type: string;
  name: string;
  file_path: string;
  file_color: string;
  file_size: string;
  created_at: string;
  updated_at: string;
  is_deleted: boolean;
  deleted_by: string;
}

export interface UserResponse {
  id: string;         
  display_id?: string; 
  name: string;
  role: string;
  role_id: string;
  dept: string;
  department_id: string;
  email: string;
  status: string;
  profile?: UserProfileImage | null;

}
 
export const getUsers = async (
  params?: UserFilterParams,
): Promise<{ users: UserResponse[]; total: number }> => {
  try {
    const res = await api.get("api/user/", {
      params,
      paramsSerializer: {
        serialize: (p) => {
          const parts: string[] = [];
          Object.entries(p).forEach(([key, val]) => {
            if (val === undefined || val === null) return;
            if (Array.isArray(val)) {
              val.forEach((v) => {
                parts.push(`${encodeURIComponent(key)}=${encodeURIComponent(v)}`);
              });
            } else {
              parts.push(`${encodeURIComponent(key)}=${encodeURIComponent(val)}`);
            }
          });
          return parts.join("&");
        }
      }
    });
    const rawUsers = Array.isArray(res.data?.users)
      ? res.data.users
      : Array.isArray(res.data)
        ? res.data
        : [];
    const users: UserResponse[] = rawUsers.map((u: any) => ({
      id: u.user_id || u.id,
      display_id: u.display_id ||  u.id, 
      name: u.full_name || u.name,
      role: u.role_name || u.role,
      role_id: u.role_id,
      dept: u.department_name || u.department || u.dept,
      department_id: u.department_id,
      email: u.email,
      status: u.status,
      profile: u.profile || null,
    }));

    return {
      users,
      total: res.data?.total || users.length,
    };
  } catch (error: any) {
    throw new Error(
      error.response?.data?.detail ||
      error.response?.data ||
      "Failed to fetch users",
    );
  }
};

// ================= GET CURRENT USER PROFILE ================= //

export const getMyProfile = async () => {
  try {
    const res = await api.get("/api/user/me/profile");
    return res.data;
  } catch (error: any) {
    throw new Error(
      error.response?.data?.detail ||
      error.response?.data ||
      "Failed to fetch current user profile",
    );
  }
};

export interface AssignedAssetItem {
  asset_id: string;
  display_id?: string;
  item_name: string;
  brand: string;
  category_name: string;
  sub_category_name: string;
  model: string;
  asset_condition: string;
  assigned_date?: string;
}

export interface TicketItem {
  ticket_id: string;
  display_id?: string;
  ticket_title: string;
  status: string;
  created_at: string;
}

export interface UserDetailResponse {
  user_id: string;
  display_id?: string;
  full_name: string;
  email: string;
  status: string;
  role_name: string;
  role_id: string;
  department_name: string;
  department_id: string;
  profile_photo: string | null;
  assigned_assets: AssignedAssetItem[];
  created_tickets: TicketItem[];
  assigned_tickets?: any[];
}

export const getUserProfile = async (userId: string): Promise<UserDetailResponse> => {
  try {
    const res = await api.get(`/api/user/${userId}/profile`);
    const u = res.data;
    return {
      user_id: u.user_id || u.id || userId,
      display_id: u.display_id || u.user_id || u.id || userId,
      full_name: u.full_name || u.name || "",
      email: u.email || "",
      status: u.status || "",
      role_name: u.role_name || u.role || "",
      role_id: u.role_id || "",
      department_name: u.department_name || u.department || "",
      department_id: u.department_id || "",
      profile_photo: u.profile_photo || null,
      assigned_assets: Array.isArray(u.assigned_assets) ? u.assigned_assets.map((a: any) => ({
        ...a,
        display_id: a.display_id || a.asset_id,
      })) : [],
      created_tickets: Array.isArray(u.created_tickets) ? u.created_tickets.map((t: any) => ({
        ...t,
        display_id: t.display_id || t.ticket_id,
      })) : [],
      assigned_tickets: Array.isArray(u.assigned_tickets) ? u.assigned_tickets.map((t: any) => ({
        ...t,
        display_id: t.display_id || t.ticket_id,
      })) : [],
    };
  } catch (error: any) {
    throw new Error(
      error.response?.data?.detail ||
      error.response?.data ||
      "Failed to fetch user profile",
    );
  }
};

// ================= GET USER ACTIVITY  need to chnahe================= //

export const getUserActivity = async (
  userId: string,
  params?: {
    start_date?: string;
    end_date?: string;
    page?: number;
    size?: number;
  },
) => {
  try {
    const res = await api.get("/api/settings/recent-activities", {
      params: {
        ...params,
        user_id: userId,
      },
    });
    return res.data;
  } catch (error: any) {
    throw new Error(
      error.response?.data?.detail ||
      error.response?.data ||
      "Failed to fetch user activity",
    );
  }
};

export interface CreateUserPayload {
  full_name: string;
  email: string;
  status: string;
  password?: string | null;
  role_id: string;
  department_id: string;
  profile_image?: File | null;
}

// ================= CREATE USER ================= //
export const createUser = async (data: CreateUserPayload) => {
  try {
    const formData = new FormData();
    formData.append("full_name", data.full_name);
    formData.append("email", data.email);
    formData.append("status", data.status);
    formData.append("role_id", data.role_id);
    formData.append("department_id", data.department_id);
    if (data.password) {
      formData.append("password", data.password);
    }
    if (data.profile_image) {
      formData.append("profile_image", data.profile_image);
    }

    const res = await api.post("/api/user/", formData, {
      headers: {
        "Content-Type": "multipart/form-data",
      },
    });
    return res.data;
  } catch (error: any) {
    if (error.response?.data?.detail) {
      const detail = error.response.data.detail;
      if (Array.isArray(detail)) {
        throw new Error(
          detail
            .map((d: any) => `${d.loc?.join(".") || "field"}: ${d.msg}`)
            .join(" | "),
        );
      }
      throw new Error(detail);
    }
    throw new Error(error.response?.data || "Failed to create user");
  }
};

// ================= UPDATE USER ================= //

export interface UpdateUserPayload {
  full_name?: string;
  email?: string;
  status?: string;
  role_id?: string;
  department_id?: string;
  is_deleted?: boolean;
  profile_image?: File | null;
}

export const updateUser = async (userId: string, data: UpdateUserPayload) => {
  try {
    const formData = new FormData();
    if (data.full_name) formData.append("full_name", data.full_name);
    if (data.email) formData.append("email", data.email);
    if (data.status) formData.append("status", data.status);
    if (data.role_id) formData.append("role_id", data.role_id);
    if (data.department_id) formData.append("department_id", data.department_id);
    if (data.is_deleted !== undefined) formData.append("is_deleted", String(data.is_deleted));
    if (data.profile_image) {
      formData.append("profile_image", data.profile_image);
    }

    const res = await api.patch(`/api/user/${userId}`, formData, {
      headers: {
        "Content-Type": "multipart/form-data",
      },
    });
    return res.data;
  } catch (error: any) {
    if (error.response?.data?.detail) {
      const detail = error.response.data.detail;
      if (Array.isArray(detail)) {
        throw new Error(
          detail
            .map((d: any) => `${d.loc?.join(".") || "field"}: ${d.msg}`)
            .join(" | "),
        );
      }
      throw new Error(detail);
    }
    throw new Error(error.response?.data || "Failed to update user");
  }
};

// ================= DELETE USER================ //

export const deleteUser = async (userId: string) => {
  try {
    const res = await api.delete(`/api/user/${userId}/`);
    return res.data;
  } catch (error: any) {
    throw new Error(
      error.response?.data?.detail ||
      error.response?.data ||
      "Failed to delete user",
    );
  }
};

//for add user
export const getDepartments = async () => {
  try {
    const res = await api.get("/api/auth/departments/");
    return res.data;
  } catch (error: any) {
    throw new Error(
      error.response?.data?.detail ||
      error.response?.data ||
      "Failed to fetch departments",
    );
  }
};

//get support enginner used for dashboard and reports
export const getSupportEngineers = async (params?: {
  start_date?: string;
  end_date?: string;
}): Promise<{ label: string; value: string }[]> => {
  try {
    const res = await api.get("/api/user/support-engineers", { params });
    return (res.data as any[]).map((u) => ({
      label: u.full_name,
      value: u.user_id,
    }));
  } catch (error: any) {
    throw new Error(
      error.response?.data?.detail ||
      error.response?.data ||
      "Failed to fetch support engineers",
    );
  }
};
