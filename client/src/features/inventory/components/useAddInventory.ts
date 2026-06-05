import { useState, useEffect, useRef } from "react";
import { useDispatch, useSelector } from "react-redux";
import type { RootState } from "../../../app/store";
import { addItem, updateItem, type InventoryItem } from "../inventorySlice";
import {
  createAssetApi,
  updateAssetApi,
  createAndAttachAssetApi,
  assignSubAssetApi,
  fetchStatusesApi,
  fetchConditionsApi,
  fetchCategoriesApi,
  fetchSubCategoriesApi,
  fetchAssetByIdApi,
  type CategoryOption,
  type SubCategoryOption,
} from "../../../services/inventoryApi";
import { getUsers } from "../../../services/userApi";
import { showToast } from "../../../components/ui/Toast";
import {
  inventoryFormSchema,
  inventoryFormEditSchema,
} from "../inventorySchema";

export interface FormState {
  itemName: string;
  status: string;
  categoryName: string;
  categoryId: string;
  subCategoryName: string;
  subCategoryId: string;
  brand: string;
  model: string;
  serialNo: string;
  condition: string;
  notes: string;
  vendor: string;
  purchaseCost: string;
  purchaseDate: string;
  invoiceNo: string;
  warrantyExpiry: string;
  amcExpiry: string;
  attachedAssets: InventoryItem["attachedAssets"];
  assignTo: string;
  assignedToUserId: string;
  assignedDate: string;
  location: string;
  table: string;
}

export const emptyForm = (): FormState => ({
  itemName: "",
  status: "Available",
  categoryName: "",
  categoryId: "",
  subCategoryName: "",
  subCategoryId: "",
  brand: "",
  model: "",
  serialNo: "",
  condition: "",
  notes: "",
  vendor: "",
  purchaseCost: "",
  purchaseDate: "",
  invoiceNo: "",
  warrantyExpiry: "",
  amcExpiry: "",
  attachedAssets: [],
  assignTo: "",
  assignedToUserId: "",
  assignedDate: "",
  location: "",
  table: "",
});

export const useAddInventory = (
  mode: "add" | "edit",
  assetId: string | undefined,
  onBack: () => void,
) => {
  const dispatch = useDispatch<any>();
  const { data } = useSelector((state: RootState) => state.inventory);

  const [statuses, setStatuses] = useState<string[]>([]);
  const [conditions, setConditions] = useState<string[]>([]);
  const [categories, setCategories] = useState<CategoryOption[]>([]);
  const [subCategories, setSubCategories] = useState<SubCategoryOption[]>([]);
  const [metaLoading, setMetaLoading] = useState(true);

  const fileInputRef = useRef<HTMLInputElement>(null);
  const dropdownRef = useRef<HTMLDivElement>(null);
  const [selectedImage, setSelectedImage] = useState<File | null>(null);
  const [imagePreview, setImagePreview] = useState<string | null>(null);
  const [usersList, setUsersList] = useState<any[]>([]);
  const [searchQuery, setSearchQuery] = useState("");
  const [showDropdown, setShowDropdown] = useState(false);

  const [isAttachAssetsOpen, setIsAttachAssetsOpen] = useState(false);
  const [isEditAttachAsset, setIsEditAttachAsset] = useState(false);
  const [editAttachAssetData, setEditAttachAssetData] = useState<any>(null);
  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
  const [itemToDelete, setItemToDelete] = useState<string | null>(null);

  const [submitting, setSubmitting] = useState(false);
  const [validationErrors, setValidationErrors] = useState<
    Record<string, string>
  >({});
  const [formData, setFormData] = useState<FormState>(emptyForm());

  const buildImagePreviewUrl = (
    primaryImage?: { filePath?: string } | null,
  ): string | null => {
    if (!primaryImage?.filePath) return null;
    const filePathRaw = primaryImage.filePath.replace(/\\/g, "/");
    if (
      filePathRaw.startsWith("http://") ||
      filePathRaw.startsWith("https://")
    ) {
      return filePathRaw;
    }
    const baseUrl = import.meta.env.VITE_BASE_URL || "";
    const trimmedBase = baseUrl.endsWith("/") ? baseUrl.slice(0, -1) : baseUrl;
    const filePath = filePathRaw.startsWith("/")
      ? filePathRaw
      : `/${filePathRaw}`;
    return `${trimmedBase}${filePath}`;
  };

  useEffect(() => {
    Promise.all([
      fetchStatusesApi(),
      fetchConditionsApi(),
      fetchCategoriesApi(),
      fetchSubCategoriesApi(),
    ])
      .then(([s, c, cats, subs]) => {
        setStatuses(s);
        setConditions(c);
        setCategories(cats);
        setSubCategories(subs);
      })
      .catch((err) => console.error(err))
      .finally(() => setMetaLoading(false));

    const fetchUsers = async () => {
      try {
        const res = await getUsers({ page: 1, size: 100 });
        if (res) {
          if (res.users) {
            setUsersList(res.users);
          } else if (Array.isArray(res)) {
            setUsersList(res);
          } else if (res.data && Array.isArray(res.data)) {
            setUsersList(res.data);
          }
        }
      } catch (error) {
        console.error(error);
      }
    };
    fetchUsers();
  }, []);

  useEffect(() => {
    const handleOuterClick = (e: MouseEvent) => {
      if (
        dropdownRef.current &&
        !dropdownRef.current.contains(e.target as Node)
      ) {
        setShowDropdown(false);
      }
    };
    document.addEventListener("mousedown", handleOuterClick);
    return () => document.removeEventListener("mousedown", handleOuterClick);
  }, []);

  useEffect(() => {
    if (mode === "edit" && assetId) {
      const loadAssetDetails = async () => {
        const populateForm = (item: InventoryItem) => {
          setFormData({
            itemName: item.itemName || "",
            status: item.status || "Available",
            categoryName: item.category || "",
            categoryId: item.categoryId || "",
            subCategoryName: item.subCategory || "",
            subCategoryId: item.subCategoryId || "",
            brand: item.brand || "",
            model: item.model || "",
            serialNo: item.serialNo || "",
            condition: item.condition || "",
            notes: item.notes || "",
            vendor: item.vendor || "",
            purchaseCost: item.purchaseCost || "",
            purchaseDate: item.purchaseDate || "",
            invoiceNo: item.invoiceNo || "",
            warrantyExpiry: item.warrantyExpiry || "",
            amcExpiry: item.amcExpiry || "",
            attachedAssets: item.attachedAssets || [],
            assignTo: item.assignedUserName || "",
            assignedToUserId: item.assignedTo || "",
            assignedDate: item.assignedDate || "",
            location: item.location || "",
            table: item.tableNo || "",
          });
        };

        try {
          const apiItem = await fetchAssetByIdApi(assetId);
          if (apiItem) {
            populateForm(apiItem);
            let preview = buildImagePreviewUrl(apiItem.primaryImage);
            if (!preview) {
              const reduxItem = data.find((i) => i.assetId === assetId);
              preview = buildImagePreviewUrl(reduxItem?.primaryImage);
            }
            setImagePreview(preview);
            return;
          }
        } catch (err) {
          console.error(err);
        }

        const item = data.find((i) => i.assetId === assetId);
        if (item) {
          populateForm(item);
          const preview = buildImagePreviewUrl(item.primaryImage);
          setImagePreview(preview);
        }
      };

      loadAssetDetails();
    }
  }, [mode, assetId, data]);

  useEffect(() => {
    if (
      mode === "edit" &&
      categories.length > 0 &&
      formData.categoryName &&
      !formData.categoryId
    ) {
      const cat = categories.find((c) => c.name === formData.categoryName);
      if (cat) {
        setFormData((prev) => ({ ...prev, categoryId: cat.id }));
      }
    }
  }, [categories, formData.categoryName, mode]);

  useEffect(() => {
    if (
      mode === "edit" &&
      subCategories.length > 0 &&
      formData.subCategoryName &&
      !formData.subCategoryId
    ) {
      const sub = subCategories.find(
        (s) => s.name === formData.subCategoryName,
      );
      if (sub) {
        setFormData((prev) => ({ ...prev, subCategoryId: sub.id }));
      }
    }
  }, [subCategories, formData.subCategoryName, mode]);

  const handleChange = (field: keyof FormState, value: string) => {
    setFormData((prev) => {
      const next = { ...prev, [field]: value };
      if (field === "status" && value !== "Assigned") {
        next.assignTo = "";
        next.assignedToUserId = "";
        next.assignedDate = "";
        next.location = "";
        next.table = "";
      }
      return next;
    });
  };

  const handleCategoryChange = (name: string) => {
    const cat = categories.find((c) => c.name === name);
    setFormData((prev) => ({
      ...prev,
      categoryName: name,
      categoryId: cat?.id ?? "",
      subCategoryName: "",
      subCategoryId: "",
    }));
  };

  const handleSubCategoryChange = (name: string) => {
    const sub = subCategories.find((s) => s.name === name);
    setFormData((prev) => ({
      ...prev,
      subCategoryName: name,
      subCategoryId: sub?.id ?? "",
    }));
  };

  const handleAddAttachedAsset = (asset: any) => {
    if (isEditAttachAsset && editAttachAssetData) {
      setFormData((prev) => ({
        ...prev,
        attachedAssets: (prev.attachedAssets || []).map((a) =>
          a.id === editAttachAssetData.id
            ? { ...asset, id: editAttachAssetData.id }
            : a,
        ),
      }));
      setIsEditAttachAsset(false);
      setEditAttachAssetData(null);
    } else {
      setFormData((prev) => ({
        ...prev,
        attachedAssets: [...(prev.attachedAssets || []), asset],
      }));
    }
  };

  const handleEditAttachedAsset = (asset: any) => {
    setEditAttachAssetData(asset);
    setIsEditAttachAsset(true);
    setIsAttachAssetsOpen(true);
  };

  const handleDeleteClick = (id: string) => {
    setItemToDelete(id);
    setIsDeleteModalOpen(true);
  };

  const confirmDelete = () => {
    if (itemToDelete) {
      setFormData((prev) => ({
        ...prev,
        attachedAssets: (prev.attachedAssets || []).filter(
          (a) => a.id !== itemToDelete,
        ),
      }));
      setItemToDelete(null);
      setIsDeleteModalOpen(false);
    }
  };

  const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      const file = e.target.files[0];
      setSelectedImage(file);
      setImagePreview(URL.createObjectURL(file));
    }
  };

  const handleSubmit = async () => {
    const schemaToUse =
      mode === "edit" ? inventoryFormEditSchema : inventoryFormSchema;
    const validation = schemaToUse.safeParse(formData);
    if (!validation.success) {
      const errors: Record<string, string> = {};
      validation.error.issues.forEach((issue) => {
        const path = issue.path[0] as string;
        errors[path] = issue.message;
      });
      setValidationErrors(errors);
      showToast({
        message:
          mode === "add"
            ? "Failed to add asset. Please fill in all required fields."
            : "Failed to edit asset. Please fill in all required fields.",
        type: "error",
      });
      return;
    }

    setSubmitting(true);
    setValidationErrors({});
    try {
      const fd = new FormData();
      fd.append("item_name", formData.itemName);
      fd.append("status", formData.status);
      if (formData.categoryId) {
        fd.append("category_id", formData.categoryId);
      }
      if (formData.subCategoryId) {
        fd.append("sub_category_id", formData.subCategoryId);
      }
      if (formData.brand) fd.append("brand", formData.brand);
      if (formData.model) fd.append("model", formData.model);
      if (formData.serialNo) fd.append("serial_no", formData.serialNo);
      if (formData.condition) fd.append("asset_condition", formData.condition);
      if (formData.notes) fd.append("notes", formData.notes);
      if (formData.vendor) fd.append("vendor", formData.vendor);
      if (formData.purchaseCost)
        fd.append("purchase_cost", String(Number(formData.purchaseCost)));
      if (formData.purchaseDate)
        fd.append("purchase_date", formData.purchaseDate);
      if (formData.invoiceNo) fd.append("invoice_number", formData.invoiceNo);
      if (formData.warrantyExpiry)
        fd.append("warranty_expiry", formData.warrantyExpiry);
      if (formData.amcExpiry) fd.append("amc_expiry", formData.amcExpiry);

      if (formData.assignedToUserId) {
        fd.append("assigned_to_user_id", formData.assignedToUserId);
      }
      if (formData.assignedDate) {
        fd.append(
          "assigned_date",
          new Date(formData.assignedDate).toISOString(),
        );
      }
      if (formData.location) {
        const parsedLocation = parseInt(formData.location, 10);
        fd.append(
          "location",
          String(isNaN(parsedLocation) ? 0 : parsedLocation),
        );
      } else {
        fd.append("location", "0");
      }
      if (formData.table) {
        fd.append("table_location", formData.table);
      }

      if (selectedImage) {
        fd.append("item_image", selectedImage);
      }

      let savedAsset: any;
      if (mode === "add") {
        savedAsset = await createAssetApi(fd);
        dispatch(addItem(savedAsset));
      } else {
        savedAsset = await updateAssetApi(assetId || "", fd);
        dispatch(updateItem(savedAsset));
      }

      const parentId = savedAsset.assetId || assetId;

      if (
        parentId &&
        formData.attachedAssets &&
        formData.attachedAssets.length > 0
      ) {
        const isParentAssigned =
          formData.status === "Assigned" || !!formData.assignedToUserId;
        const parentUserId = formData.assignedToUserId || null;

        const promises = formData.attachedAssets.map(async (asset: any) => {
          const parsedLocation = parseInt(formData.location, 10);
          const locationVal = isNaN(parsedLocation) ? 0 : parsedLocation;

          if (asset.existingAssetId) {
            return assignSubAssetApi({
              asset_id: asset.existingAssetId,
              assigned_to_asset_id: parentId,
              assigned_to_user_id: parentUserId,
              expected_return_date:
                formData.purchaseDate || new Date().toISOString().split("T")[0],
              location: locationVal,
              table_location: formData.table || undefined,
              remarks: "Attached as sub-asset from Inventory Admin Panel",
            });
          }

          const newAssetStatus = isParentAssigned
            ? "Assigned"
            : asset.status || "Available";
          const payload = {
            attach_to_asset_id: parentId,
            item_name: asset.name,
            serial_no: asset.serial,
            status: newAssetStatus,
            category_id: asset.categoryId || "",
            sub_category_id: asset.subCategoryId || "",
            brand: asset.brand || undefined,
            model: asset.model || undefined,
            asset_condition: asset.condition || undefined,
            notes: asset.notes || undefined,
            vendor: asset.vendor || undefined,
            purchase_cost: asset.purchaseCost
              ? Number(asset.purchaseCost)
              : undefined,
            purchase_date: asset.purchaseDate || undefined,
            invoice_number: asset.invoiceNo || undefined,
            warranty_expiry: asset.warrantyExpiry || undefined,
            amc_expiry: asset.amcExpiry || undefined,
            location: locationVal,
            table_location: formData.table || undefined,
          };
          const newAsset = await createAndAttachAssetApi(payload);

          if (
            isParentAssigned &&
            parentUserId &&
            newAsset &&
            (newAsset.assetId || newAsset.asset_id)
          ) {
            const subAssetId = newAsset.assetId || newAsset.asset_id;
            await assignSubAssetApi({
              asset_id: subAssetId,
              assigned_to_asset_id: parentId,
              assigned_to_user_id: parentUserId,
              expected_return_date:
                formData.purchaseDate || new Date().toISOString().split("T")[0],
              location: locationVal,
              table_location: formData.table || undefined,
              remarks:
                "Attached as sub-asset and assigned to user from Inventory Admin Panel",
            });
          }
          return newAsset;
        });
        await Promise.all(promises);
      }

      showToast({
        message:
          mode === "add"
            ? "Asset added successfully"
            : "Asset edited successfully",
        type: "success",
      });
      onBack();
    } catch (err: unknown) {
      console.error(err);
      const errorMessage =
        err instanceof Error
          ? err.message
          : mode === "add"
            ? "Failed to add asset"
            : "Failed to edit asset";
      showToast({
        message: errorMessage,
        type: "error",
      });
    } finally {
      setSubmitting(false);
    }
  };

  return {
    formData,
    setFormData,
    validationErrors,
    setValidationErrors,
    statuses,
    conditions,
    categories,
    subCategories,
    metaLoading,
    fileInputRef,
    dropdownRef,
    selectedImage,
    imagePreview,
    usersList,
    searchQuery,
    setSearchQuery,
    showDropdown,
    setShowDropdown,
    isAttachAssetsOpen,
    setIsAttachAssetsOpen,
    isEditAttachAsset,
    setIsEditAttachAsset,
    editAttachAssetData,
    setEditAttachAssetData,
    isDeleteModalOpen,
    setIsDeleteModalOpen,
    submitting,
    handleChange,
    handleCategoryChange,
    handleSubCategoryChange,
    handleAddAttachedAsset,
    handleEditAttachedAsset,
    handleDeleteClick,
    confirmDelete,
    handleImageChange,
    handleSubmit,
  };
};
