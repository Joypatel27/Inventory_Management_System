import type { InventoryItem } from "../features/inventory/inventorySlice";
import api from "./authApi";

const normalizeAsset = (a: Record<string, any>): InventoryItem => {
    let primaryImage: InventoryItem["primaryImage"] = undefined;
    if (a.primary_image && (a.primary_image.file_path || a.primary_image.filePath)) {
        primaryImage = {
            attachmentId: a.primary_image.attachment_id || a.primary_image.attachmentId || "",
            fileName: a.primary_image.file_name || a.primary_image.fileName || "",
            filePath: a.primary_image.file_path || a.primary_image.filePath || "",
            fileType: a.primary_image.file_type || a.primary_image.fileType || "",
            isPrimary: a.primary_image.is_primary ?? a.primary_image.isPrimary ?? true,
        };
    } else if (a.item_image) {
        if (typeof a.item_image === "string") {
            primaryImage = {
                attachmentId: "",
                fileName: a.item_image.split("/").pop() || a.item_image.split("\\").pop() || "",
                filePath: a.item_image,
                fileType: "",
                isPrimary: true,
            };
        } else if (typeof a.item_image === "object") {
            primaryImage = {
                attachmentId: a.item_image.attachment_id || a.item_image.attachmentId || "",
                fileName: a.item_image.file_name || a.item_image.fileName || "",
                filePath: a.item_image.file_path || a.item_image.filePath || "",
                fileType: a.item_image.file_type || a.item_image.fileType || "",
                isPrimary: a.item_image.is_primary ?? a.item_image.isPrimary ?? true,
            };
        }
    }

    return {
        assetId: (a.asset_id ?? a.id ?? "") as string,          // real DB asset_id — used in ALL API calls
        displayId: (a.display_id ?? a.asset_id ?? "") as string, // IT-002 style — UI display only
        itemName: (a.item_name as string) ?? undefined,
        category: (a.category_name as string) ?? (a.category as string) ?? "",
        subCategory: (a.sub_category_name as string) ?? (a.sub_category as string) ?? "",
        serialNo: (a.serial_no as string) ?? "",
        assignedTo: (a.assigned_to_user_id as string) ?? (a.assigned_to as string) ?? "",
        status: (a.status as string) ?? "Available",
        brand: (a.brand as string) ?? undefined,
        model: (a.model as string) ?? undefined,
        condition: (a.asset_condition as string) ?? undefined,
        notes: (a.notes as string) ?? undefined,
        vendor: (a.vendor as string) ?? undefined,
        purchaseCost: a.purchase_cost != null ? String(a.purchase_cost) : undefined,
        purchaseDate: a.purchase_date ? String(a.purchase_date).split("T")[0] : undefined,
        invoiceNo: (a.invoice_number as string) ?? undefined,
        warrantyExpiry: a.warranty_expiry ? String(a.warranty_expiry).split("T")[0] : undefined,
        amcExpiry: a.amc_expiry ? String(a.amc_expiry).split("T")[0] : undefined,
        assignedDate: a.assigned_date ? String(a.assigned_date).split("T")[0] : (a.expected_return_date ? String(a.expected_return_date).split("T")[0] : undefined),
        location: a.location != null ? String(a.location) : undefined,
        tableNo: (a.table_location as string) ?? (a.table_no as string) ?? undefined,
        assignedUserName: (a.assigned_to_user_name as string) ?? (a.user_name as string) ?? undefined,
        assignedUserDepartment: (a.user_department as string) ?? undefined,
        primaryImage,
        categoryId: a.category_id != null ? String(a.category_id) : (a.categoryId != null ? String(a.categoryId) : undefined),
        subCategoryId: a.sub_category_id != null ? String(a.sub_category_id) : (a.subCategoryId != null ? String(a.subCategoryId) : undefined),
    };
};

//get assests
export const fetchAssetsApi = async (
    skip = 0,
    limit = 200,
    search?: string,
    sortBy?: string,
    sortOrder?: string,
    status?: string,
    categoryId?: string,
    subCategoryId?: string
): Promise<{ total: number; items: InventoryItem[] }> => {
    try {
        const params: Record<string, any> = { skip, limit };
        if (search) params.search = search;
        
        if (sortBy) {
            const mapping: Record<string, string> = {
                assetId: "asset_id",
                category: "category_name",
                subCategory: "sub_category_name",
                serialNo: "serial_no",
                assignedTo: "assigned_to_user_name",
                status: "status",
            };
            params.sort_by = mapping[sortBy] || sortBy;
        }
        if (sortOrder) params.sort_order = sortOrder;
        if (status) {
            params.status = status === "Under repair" ? "Under_Repair" : status;
        }
        if (categoryId) params.category_id = categoryId;
        if (subCategoryId) params.sub_category_id = subCategoryId;

        const res = await api.get(`/api/admin/inventory/assets/`, { params });

        const payload = res.data as Record<string, unknown>;
        const rawItems: Record<string, unknown>[] = Array.isArray(payload)
            ? payload
            : Array.isArray(payload?.data)
                ? (payload.data as Record<string, unknown>[])
                : [];

        const items = rawItems.map(normalizeAsset);

        return {
            total: (payload?.total as number) ?? items.length,
            items,
        };
    } catch (error) {
        console.error("Error fetching inventory assets:", error);
        throw error;
    }
};

//get assests by id
export const fetchAssetByIdApi = async (assetId: string): Promise<InventoryItem> => {
    try {
        const res = await api.get(`/api/complete-assets/${assetId}`);
        return normalizeAsset(res.data as Record<string, unknown>);
    } catch (error) {
        console.error("Error fetching asset by id:", error);
        throw error;
    }
};

//create assets
export const createAssetApi = async (formData: FormData): Promise<InventoryItem> => {
    try {
        const res = await api.post(`/api/complete-assets/`, formData, {
            headers: {
                "Content-Type": "multipart/form-data",
            },
        });
        return normalizeAsset(res.data as Record<string, unknown>);
    } catch (error: any) {
        console.error("Error creating asset:", error);
        if (error.response?.data) {
            if (Array.isArray(error.response.data.detail)) {
                const messages = error.response.data.detail.map((d: any) => `${d.loc?.join(".") || "field"}: ${d.msg}`).join(" | ");
                throw new Error(`Validation Error: ${messages}`);
            } else if (typeof error.response.data.detail === "string") {
                throw new Error(error.response.data.detail);
            }
        }
        throw error;
    }
};

// edit assets
export const updateAssetApi = async (
    assetId: string,
    formData: FormData
): Promise<InventoryItem> => {
    try {
        const res = await api.put(`/api/complete-assets/${assetId}`, formData, {
            headers: {
                "Content-Type": "multipart/form-data",
            },
        });
        return normalizeAsset(res.data as Record<string, unknown>);
    } catch (error: any) {
        console.error("Error updating asset:", error);
        if (error.response?.data) {
            if (Array.isArray(error.response.data.detail)) {
                const messages = error.response.data.detail.map((d: any) => `${d.loc?.join(".") || "field"}: ${d.msg}`).join(" | ");
                throw new Error(`Validation Error: ${messages}`);
            } else if (typeof error.response.data.detail === "string") {
                throw new Error(error.response.data.detail);
            }
        }
        throw error;
    }
};

export interface CreateAndAttachAssetPayload {
    attach_to_asset_id: string;
    item_name: string;
    serial_no: string;
    status: string;
    category_id?: string;
    sub_category_id?: string;
    brand?: string;
    model?: string;
    asset_condition?: string;
    notes?: string;
    vendor?: string;
    purchase_cost?: number;
    purchase_date?: string;
    invoice_number?: string;
    warranty_expiry?: string;
    amc_expiry?: string;
    location?: number;
    table_location?: string;
}

// create / attach asset to existing asset
export const createAndAttachAssetApi = async (
    payload: CreateAndAttachAssetPayload
): Promise<any> => {
    try {
        const res = await api.post(`/api/admin/assignments/create-and-attach/`, payload);
        return res.data;
    } catch (error: any) {
        console.error("Error creating and attaching asset:", error);
        if (error.response?.data) {
            if (Array.isArray(error.response.data.detail)) {
                const messages = error.response.data.detail.map((d: any) => `${d.loc.join(".")}: ${d.msg}`).join(" | ");
                throw new Error(`Validation Error: ${messages}`);
            } else if (typeof error.response.data.detail === "string") {
                throw new Error(error.response.data.detail);
            }
        }
        throw error;
    }
};

export interface AssignSubAssetPayload {
    asset_id: string;
    assigned_to_asset_id: string;
    assigned_to_user_id?: string | null;
    expected_return_date?: string;
    location?: number;
    table_location?: string;
    remarks?: string;
}

// assign sub-asset
export const assignSubAssetApi = async (
    payload: AssignSubAssetPayload
): Promise<any> => {
    try {
        const res = await api.post(
            `/api/admin/assignments/assign`,
            {
                asset_id: payload.asset_id,
                assigned_to_user_id: payload.assigned_to_user_id || null,
                assigned_to_asset_id: payload.assigned_to_asset_id,
                expected_return_date: payload.expected_return_date || new Date().toISOString().split("T")[0],
                location: payload.location ?? 0,
                table_location: payload.table_location || "",
                remarks: payload.remarks || "Attached as sub-asset",
                ticket_id: "",
            }
        );
        return res.data;
    } catch (error: any) {
        console.error("Error assigning sub-asset:", error);
        throw error;
    }
};

export interface SubAssetAssignment {
    assignment_id: string;
    asset_id: string;
    item_name: string;
    serial_no: string;
    status: string;
    assigned_to_user_id: string;
    user_name: string;
    assigned_date: string;
    location: number;
    table_location: string;
}

// get sub assets of an asset
export const fetchSubAssetsApi = async (assetId: string): Promise<SubAssetAssignment[]> => {
    try {
        const res = await api.get(`/api/admin/assignments/asset/${assetId}/sub-assets`);
        return res.data as SubAssetAssignment[];
    } catch (error) {
        console.error("Error fetching sub assets:", error);
        throw error;
    }
};

//unassign sub asset
export const unassignSubAssetApi = async (assetId: string): Promise<void> => {
    try {
        await api.delete(`/api/admin/assignments/unassign/${assetId}`);
    } catch (error) {
        console.error("Error unassigning sub asset:", error);
        throw error;
    }
};

//delete asset
export const deleteAssetApi = async (assetId: string): Promise<void> => {
    try {
        await api.delete(`/api/admin/inventory/assets/${assetId}`);
    } catch (error) {
        console.error("Error deleting asset:", error);
        throw error;
    }
};

// get status
export const fetchStatusesApi = async (): Promise<string[]> => {
    const res = await api.get(`/api/admin/inventory/assets/meta/statuses`);
    return (res.data as { value: string }[]).map((s) => s.value);
};
//get conditions
export const fetchConditionsApi = async (): Promise<string[]> => {
    const res = await api.get(`/api/admin/inventory/assets/meta/conditions`);
    return (res.data as { value: string }[]).map((c) => c.value);
};

export interface CategoryOption { id: string; name: string; }
// get categories
export const fetchCategoriesApi = async (): Promise<CategoryOption[]> => {
    const res = await api.get(`/api/admin/inventory/categories/`);
    const raw = res.data as Record<string, unknown>[];
    return raw
        .map((c) => ({
            id: (c.display_id ?? c.category_id ?? c.id ?? "") as string,
            name: (c.category_name ?? c.name ?? "") as string,
        }))
        .filter((c) => c.name !== "");
};

export interface SubCategoryOption { id: string; name: string; categoryId: string; }
//get sub-categories
export const fetchSubCategoriesApi = async (): Promise<SubCategoryOption[]> => {
    const res = await api.get(`/api/admin/inventory/sub-categories/`);
    const raw = res.data as Record<string, unknown>[];
    return raw
        .map((s) => ({
            id: (s.display_id ?? s.sub_category_id ?? s.id ?? "") as string,
            name: (s.sub_category_name ?? s.name ?? "") as string,
            categoryId: (s.display_id ?? s.category_id ?? s.categoryId ?? "") as string,
        }))
        .filter((s) => s.name !== "");
};

export interface EmployeeOption {
    id: string;
    name: string;
    ticketId: string;
    role: string;
    email?: string;
    department?: string;
}

const normalizeEmployee = (e: Record<string, unknown>): EmployeeOption => ({
    id: (e.user_id ?? e.id ?? "") as string,         // real DB user_id for API calls
    name: (e.full_name ?? e.name ?? "") as string,
    ticketId: (e.ticket_id ?? e.ticket_id ?? "") as string,
    role: (e.role ?? e.designation ?? "") as string,
    email: (e.email ?? undefined) as string | undefined,
    department: (e.department ?? undefined) as string | undefined,
});

// get employees
export const fetchEmployeesApi = async (search?: string, page=1, size=100): Promise<EmployeeOption[]> => {
    try {
        const params: Record<string, any> = { page, size };
        if (search) {
            params.search = search;
        }
        const res = await api.get(`/api/user/`, { params });
        const payload = res.data;
        let raw: Record<string, unknown>[] = [];
        if (payload) {
            if (payload.users && Array.isArray(payload.users)) {
                raw = payload.users;
            } else if (Array.isArray(payload)) {
                raw = payload;
            } else if (payload.data && Array.isArray(payload.data)) {
                raw = payload.data;
            }
        }
        return raw.map(normalizeEmployee);
    } catch (error) {
        console.error("Error fetching employees:", error);
        throw error;
    }
};

export interface SmartSuggestion {
    id: string;
    name: string;
    ticketId: string;
    department: string;
    date: string;
    time: string;
}

const normalizeSmartSuggestion = (s: Record<string, unknown>): SmartSuggestion => {
    const createdAt = s.created_at ? new Date(s.created_at as string) : null;
    return {
        id: (s.user_id ?? "") as string,  // real DB user_id for API calls
        name: (s.user_name ?? "") as string,
        ticketId: (s.ticket_id ?? "") as string,
        department: (s.user_department ?? "") as string,
        date: createdAt
            ? createdAt.toLocaleDateString("en-GB", { day: "2-digit", month: "short", year: "2-digit" })
            : "",
        time: createdAt
            ? createdAt.toLocaleTimeString("en-US", { hour: "2-digit", minute: "2-digit" })
            : "",
    };
};

//get smart suggestions for an asset asisgnment
export const fetchSmartSuggestionsApi = async (
    assetId: string
): Promise<SmartSuggestion[]> => {
    try {
        const res = await api.get(`/api/admin/assignments/asset/${assetId}/smart-suggestions`);
        const raw = Array.isArray(res.data)
            ? res.data
            : Array.isArray((res.data as Record<string, unknown>)?.data)
                ? ((res.data as Record<string, unknown>).data as Record<string, unknown>[])
                : [(res.data as Record<string, unknown>)];
        return (raw as Record<string, unknown>[]).map(normalizeSmartSuggestion);
    } catch (error) {
        console.error("Error fetching smart suggestions:", error);
        throw error;
    }
};

export interface AssignAssetPayload {
    asset_id: string;
    assigned_to: string;
    assigned_date: string;
    location?: string;
    table_no?: string;
    ticket_id?: string;
}

export interface AssignAssetResponse {
    asset_id: string;
    assigned_to: string;
    assigned_date: string;
    location?: string;
    table_no?: string;
    status?: string;
    user_department?: string;
}
//assign asset
export const assignAssetApi = async (
    payload: AssignAssetPayload
): Promise<AssignAssetResponse> => {
    try {
        const parsedLocation = payload.location ? parseInt(payload.location, 10) : 0;
        const assignAssetPayload = {
            asset_id: payload.asset_id,
            assigned_to_user_id: payload.assigned_to,
            assigned_to_asset_id: null,
            expected_return_date: payload.assigned_date,
            location: isNaN(parsedLocation) ? 0 : parsedLocation,
            table_location: payload.table_no || "",
            remarks: "Assigned via Inventory Admin Panel",
            ticket_id: payload.ticket_id || "",
        };

        const res = await api.post(`/api/admin/assignments/assign`, assignAssetPayload);
        return res.data as AssignAssetResponse;
    } catch (error) {
        console.error("Error assigning asset:", error);
        throw error;
    }
};

//unassign asset
export const unassignAssetApi = async (assetId: string, userId: string): Promise<any> => {
    try {
        const res = await api.delete(`/api/admin/assignments/unassign/${assetId}/${userId}`);
        return res.data;
    } catch (error) {
        console.error("Error unassigning asset:", error);
        throw error;
    }
};

//reassign asset
export const reassignAssetApi = async (
    payload: AssignAssetPayload
): Promise<AssignAssetResponse> => {
    try {
        const parsedLocation = payload.location ? parseInt(payload.location, 10) : 0;
        const reassignAssetPayload = {
            assigned_to_user_id: payload.assigned_to,
            assigned_date: payload.assigned_date ? new Date(payload.assigned_date).toISOString() : new Date().toISOString(),
            location: isNaN(parsedLocation) ? 0 : parsedLocation,
            table_location: payload.table_no || "",
        };

        const res = await api.patch(`/api/admin/assignments/reassign/${payload.asset_id}`, reassignAssetPayload);
        return res.data as AssignAssetResponse;
    } catch (error) {
        console.error("Error reassigning asset:", error);
        throw error;
    }
};

export interface NetworkDetails {
    network_id: string;
    asset_id: string;
    ip_address: string;
    mac_address: string;
    host_name: string;
    subnet_mask: string;
    gateway: string;
    dns: string;
}

export interface CreateNetworkPayload {
    asset_id: string;
    ip_address: string;
    mac_address: string;
    host_name: string;
    subnet_mask: string;
    gateway: string;
    dns: string;
}

export interface UpdateNetworkPayload {
    ip_address: string;
    mac_address: string;
    host_name: string;
    subnet_mask: string;
    gateway: string;
    dns: string;
}
//fetch network details of an asset
export const fetchNetworkDetailsApi = async (
    assetId: string
): Promise<NetworkDetails | null> => {
    try {
        const res = await api.get(`/api/admin/assets/network/${assetId}`);
        const data = res.data;
        if (Array.isArray(data) && data.length > 0) {
            return data[0] as NetworkDetails;
        } else if (data && typeof data === "object" && !Array.isArray(data)) {
            return data as NetworkDetails;
        }
        return null;
    } catch (error) {
        console.error("Error fetching network details:", error);
        return null;
    }
};
//create network details for an asset
export const createNetworkDetailsApi = async (
    payload: CreateNetworkPayload
): Promise<NetworkDetails> => {
    const res = await api.post(`/api/admin/assets/network/`, payload);
    return res.data as NetworkDetails;
};
//edit network details for an asset
export const updateNetworkDetailsApi = async (
    networkId: string,
    payload: UpdateNetworkPayload
): Promise<NetworkDetails> => {
    const res = await api.put(`/api/admin/assets/network/${networkId}`, payload);
    return res.data as NetworkDetails;
};
//delete network details for an asset
export const deleteNetworkDetailsApi = async (
    networkId: string
): Promise<string> => {
    const res = await api.delete(`/api/admin/assets/network/${networkId}`);
    return res.data as string;
};

export interface CurrentAssignment {
    assignment_id: string;
    asset_id: string;
    assigned_to_user_id: string;
    user_name: string;
    user_department?: string;
    assigned_date: string;
    location: number | string;
    table_location: string;
    remarks?: string;
}
// get assignment details of an asset
export const fetchCurrentAssignmentApi = async (
    assetId: string
): Promise<CurrentAssignment | null> => {
    try {
        const res = await api.get(`/api/admin/assignments/asset/${assetId}/current`);
        const data = res.data as CurrentAssignment;
        if (!data || !data.assignment_id || !data.assigned_to_user_id) return null;
        return data;
    } catch (error: unknown) {
        const status = (error as { response?: { status?: number } })?.response?.status;
        if (status === 404) return null;
        console.error("Error fetching current assignment:", error);
        return null;
    }
};
//export api
export const exportAssetsApi = async (): Promise<void> => {
    try {
        const res = await api.get(`/api/assets/export`, {
            responseType: "blob",
        });
        const blob = new Blob([res.data], { type: "text/csv;charset=utf-8;" });
        const url = window.URL.createObjectURL(blob);
        const link = document.createElement("a");
        link.href = url;
        link.setAttribute("download", "Inventory_export.csv");
        document.body.appendChild(link);
        link.click();
        link.remove();
        window.URL.revokeObjectURL(url);
    } catch (error) {
        console.error("Error exporting assets:", error);
        throw error;
    }
};
//import api
export const importAssetsApi = async (file: File): Promise<void> => {
    try {
        const formData = new FormData();
        formData.append("file", file);
        await api.post("/api/assets/import", formData, {
            headers: { "Content-Type": "multipart/form-data" },
        });
    } catch (error) {
        console.error("Error importing assets:", error);
        throw error;
    }
};

export interface AssetHistoryItem {
    id: number;
    action_type: string;
    action_detail: string;
    performed_by: string;
    created_at: string;
}
// fetch asset history 
export const fetchAssetHistoryTimelineApi = async (
    assetId: string
): Promise<AssetHistoryItem[]> => {
    try {
        const res = await api.get(`/api/admin/assignments/asset/${assetId}/history-timeline`);
        return res.data as AssetHistoryItem[];
    } catch (error) {
        console.error("Error fetching asset history timeline:", error);
        throw error;
    }
};