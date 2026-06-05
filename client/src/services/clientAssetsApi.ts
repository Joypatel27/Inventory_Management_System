import api from "./authApi";

export const createCompleteClientAsset = async (formData: FormData) => {
  try {
    const res = await api.post("/api/complete-client-assets/", formData, {
      headers: {
        "Content-Type": "multipart/form-data",
      },
    });

    return res.data;
  } catch (error) {
    const err = error as {
      response?: { data?: string };
    };

    throw err.response?.data || "Failed to create complete client asset";
  }
};

export const getClientAssets = async (params?: {
  skip?: number;
  limit?: number;
  page?: number;
  size?: number;
  developer_name?: string;
  client_project?: string;
  brand?: string;
  assigned_date?: string;
  start_date?: string;
  end_date?: string;
  status?: string;
  search?: string;
  sort_by?: string;
  sort_order?: string;
}) => {
  try {
    const res = await api.get("/api/admin/client-assets/", {
      params,
    });

    return res.data;
  } catch (error) {
    const err = error as {
      response?: { data?: string };
    };

    throw err.response?.data || "Failed to fetch client assets";
  }
};
//edit
export const updateCompleteClientAsset = async (
  clientAssetId: string,
  formData: FormData,
) => {
  try {
    const res = await api.put(
      `/api/complete-client-assets/update/${clientAssetId}`,
      formData,
      {
        headers: {
          "Content-Type": "multipart/form-data",
        },
      },
    );

    return res.data;
  } catch (error) {
    const err = error as {
      response?: { data?: string };
    };

    throw err.response?.data || "Failed to update complete client asset";
  }
};

export const getClientAssetById = async (clientAssetId: string) => {
  try {
    const res = await api.get(`/api/complete-client-assets/${clientAssetId}`);
    return res.data;
  } catch (error) {
    const err = error as {
      response?: { data?: string };
    };

    throw err.response?.data || "Failed to fetch client asset";
  }
};

export const deleteClientAsset = async (clientAssetId: string) => {
  try {
    const res = await api.delete(
      `/api/complete-client-assets/delete/${clientAssetId}`,
    );

    return res.data;
  } catch (error) {
    const err = error as {
      response?: { data?: string };
    };

    throw err.response?.data || "Failed to delete client asset";
  }
};

export const deleteClientAssetAttachment = async (attachmentId: string) => {
  try {
    const res = await api.delete(`/api/admin/attachments/${attachmentId}`);
    return res.data;
  } catch (error) {
    const err = error as {
      response?: { data?: string };
    };

    throw err.response?.data || "Failed to delete client asset attachment";
  }
};

export const uploadClientAssetAttachment = async (
  clientAssetId: string,
  file: File,
  type: string = "client_asset",
) => {
  try {
    const formData = new FormData();
    formData.append("attachments", file);
    formData.append("type", type);
    formData.append("type_id", clientAssetId);

    const res = await api.post(
      `/api/admin/attachments/${clientAssetId}/attachments`,
      formData,
      {
        headers: {
          "Content-Type": "multipart/form-data",
        },
      },
    );
    return res.data;
  } catch (error) {
    const err = error as {
      response?: { data?: string };
    };

    throw err.response?.data || "Failed to upload client asset attachment";
  }
};

export const returnClientAsset = async (clientAssetId: string) => {
  try {
    const res = await api.patch(`/api/admin/client-assets/${clientAssetId}/return`);

    return res.data;
  } catch (error) {
    const err = error as {
      response?: { data?: string };
    };

    throw err.response?.data || "Failed to return client asset";
  }
};

export const getAttachedAssets = async (clientAssetId: string) => {
  try {
    const res = await api.get(
      `/api/admin/client-assets/attached-assets/${clientAssetId}/attached_assets`,
    );
    return res.data;
  } catch (error) {
    const err = error as {
      response?: { data?: string };
    };
    throw err.response?.data || "Failed to fetch attached assets";
  }
};

export const attachChildAsset = async (
  clientAssetId: string,
  payload: { item_name: string; assigned_date: string; serial_number: string },
) => {
  try {
    const res = await api.post(
      `/api/admin/client-assets/attached-assets/${clientAssetId}/attach`,
      payload,
    );
    return res.data;
  } catch (error) {
    const err = error as {
      response?: { data?: string };
    };
    throw err.response?.data || "Failed to attach child asset";
  }
};

export const updateAttachedAsset = async (
  childAssetId: string,
  payload: { item_name: string; assigned_date: string; serial_number: string },
) => {
  try {
    const res = await api.put(
      `/api/admin/client-assets/attached-assets/update/${childAssetId}`,
      payload,
    );
    return res.data;
  } catch (error) {
    const err = error as {
      response?: { data?: string };
    };
    throw err.response?.data || "Failed to update attached asset";
  }
};

export const deleteAttachedAsset = async (childAssetId: string) => {
  try {
    const res = await api.delete(
      `/api/admin/client-assets/attached-assets/delete/${childAssetId}`,
    );
    return res.data;
  } catch (error) {
    const err = error as {
      response?: { data?: string };
    };
    throw err.response?.data || "Failed to delete attached asset";
  }
};

export const exportClientAssets = async (): Promise<void> => {
  try {
    const res = await api.get(`/api/admin/client-assets/export/client-assets`, {
      responseType: "blob",
    });
    const blob = new Blob([res.data], { type: "text/csv;charset=utf-8;" });
    const url = window.URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.setAttribute("download", "Client_Assets_export.csv");
    document.body.appendChild(link);
    link.click();
    link.remove();
    window.URL.revokeObjectURL(url);
  } catch (error) {
    console.error("Error exporting client assets:", error);
    throw error;
  }
};

export const importClientAssets = async (file: File): Promise<void> => {
  try {
    const formData = new FormData();
    formData.append("file", file);
    await api.post("/api/admin/client-assets/import/client-assets", formData, {
      headers: { "Content-Type": "multipart/form-data" },
    });
  } catch (error) {
    console.error("Error importing client assets:", error);
    throw error;
  }
};
