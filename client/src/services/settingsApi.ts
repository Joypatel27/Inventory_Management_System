import api from "./authApi";

export const getUserInfo = (): string => {
    try {
        const token = localStorage.getItem("access_token");
        if (token) {
            const payload = JSON.parse(atob(token.split(".")[1]));
            return payload?.email || payload?.sub || "Unknown";
        }
    } catch { }
    return localStorage.getItem("user_id") || "Unknown";
};

export const fetchCategoriesApi = async () => {
    try {
        const res = await api.get("/api/admin/inventory/categories/");
        return res.data;
    } catch (error) {
        console.error("Error fetching categories:", error);
        throw error;
    }
};

export const fetchSubcategoriesApi = async () => {
    try {
        const res = await api.get("/api/admin/inventory/sub-categories/");
        return res.data;
    } catch (error) {
        console.error("Error fetching subcategories:", error);
        throw error;
    }
};

export const fetchRecentActivitiesApi = async (params: { page?: number; size?: number; search?: string; entity_type?: string; action_type?: string }) => {
    try {
        const res = await api.get("/api/settings/recent-activities", { params });
        return res.data;
    } catch (error) {
        console.error("Error fetching recent activities:", error);
        throw error;
    }
};

export const fetchRecentlyDeletedApi = async (params: { page?: number; size?: number; search?: string; entity_type?: string }) => {
    try {
        const res = await api.get("/api/settings/recently-deleted", { params });
        return res.data;
    } catch (error) {
        console.error("Error fetching recently deleted:", error);
        throw error;
    }
};

export const restoreItemApi = async (entity_type: string, entity_id: string) => {
    try {
        const res = await api.post("/api/settings/restore", null, { params: { entity_type, entity_id } });
        return res.data;
    } catch (error) {
        console.error("Error restoring item:", error);
        throw error;
    }
};

export const addCategoryApi = async (name: string) => {
    try {
        const userName = getUserInfo();
        const payload = {
            name,
            created_by: userName,
            updated_by: userName,
        };
        const res = await api.post("/api/admin/inventory/categories/", payload);
        return res.data;
    } catch (error) {
        console.error("Error adding category:", error);
        throw error;
    }
};

export const addSubcategoryApi = async (category_id: string, name: string) => {
    try {
        const userName = getUserInfo();
        const payload = {
            category_id,
            name,
            created_by: userName,
            updated_by: userName,
        };
        const res = await api.post("/api/admin/inventory/sub-categories/", payload);
        return res.data;
    } catch (error) {
        console.error("Error adding subcategory:", error);
        throw error;
    }
};

export const deleteCategoryApi = async (category_id: string) => {
    try {
        await api.delete(`/api/admin/inventory/categories/${category_id}/`);
        return category_id;
    } catch (error) {
        console.error("Error deleting category:", error);
        throw error;
    }
};

export const deleteSubcategoryApi = async (sub_category_id: string) => {
    try {
        await api.delete(`/api/admin/inventory/sub-categories/${sub_category_id}/`);
        return sub_category_id;
    } catch (error) {
        console.error("Error deleting subcategory:", error);
        throw error;
    }
};

export const editCategoryApi = async (category_id: string, name: string) => {
    try {
        const userName = getUserInfo();
        const payload = {
            name,
            updated_by: userName,
        };
        const res = await api.put(`/api/admin/inventory/categories/${category_id}/`, payload);
        return res.data;
    } catch (error) {
        console.error("Error editing category:", error);
        throw error;
    }
};

export const editSubcategoryApi = async (sub_category_id: string, name: string) => {
    try {
        const userName = getUserInfo();
        const payload = {
            name,
            updated_by: userName,
        };
        const res = await api.put(`/api/admin/inventory/sub-categories/${sub_category_id}/`, payload);
        return res.data;
    } catch (error) {
        console.error("Error editing subcategory:", error);
        throw error;
    }
};
