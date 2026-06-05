import { useState, useEffect, useRef, useCallback } from "react";
import {
  fetchCategoriesApi,
  fetchSubCategoriesApi,
  fetchConditionsApi,
  fetchAssetsApi,
  type CategoryOption,
  type SubCategoryOption,
} from "../../../services/inventoryApi";
import type { InventoryItem } from "../inventorySlice";

export interface AttachFormState {
  id: string;
  name: string;
  serial: string;
  date: string;
  status: string;
  categoryName: string;
  categoryId: string;
  subCategoryName: string;
  subCategoryId: string;
  condition: string;
  brand: string;
  model: string;
  vendor: string;
  purchaseCost: string;
  purchaseDate: string;
  invoiceNo: string;
  warrantyExpiry: string;
  amcExpiry: string;
}

export const initialForm = (): AttachFormState => ({
  id: `A-${Math.floor(Math.random() * 1000).toString().padStart(3, "0")}`,
  name: "",
  serial: "",
  date: new Date()
    .toLocaleDateString("en-GB", {
      day: "2-digit",
      month: "short",
      year: "2-digit",
    })
    .replace(/ /g, "-"),
  status: "Available",
  categoryName: "",
  categoryId: "",
  subCategoryName: "",
  subCategoryId: "",
  condition: "",
  brand: "",
  model: "",
  vendor: "",
  purchaseCost: "",
  purchaseDate: "",
  invoiceNo: "",
  warrantyExpiry: "",
  amcExpiry: "",
});

export const useAttachAssets = (
  isOpen: boolean,
  onClose: () => void,
  onAttach: ((asset: any) => void) | undefined,
  isEdit: boolean,
  editData: any,
  parentPurchaseDetails: any
) => {
  const [categories, setCategories] = useState<CategoryOption[]>([]);
  const [subCategories, setSubCategories] = useState<SubCategoryOption[]>([]);
  const [conditions, setConditions] = useState<string[]>([]);
  const [useParentPurchase, setUseParentPurchase] = useState(false);

  const [searchQuery, setSearchQuery] = useState("");
  const [searchResults, setSearchResults] = useState<InventoryItem[]>([]);
  const [allAssets, setAllAssets] = useState<InventoryItem[]>([]);
  const [isSearching, setIsSearching] = useState(false);
  const [showSearchResults, setShowSearchResults] = useState(false);
  const [selectedExistingAsset, setSelectedExistingAsset] = useState<InventoryItem | null>(null);
  const searchRef = useRef<HTMLDivElement>(null);
  const debounceRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const [validationError, setValidationError] = useState("");
  const [formData, setFormData] = useState<AttachFormState>(initialForm());

  useEffect(() => {
    if (isOpen) {
      fetchCategoriesApi().then(setCategories).catch(console.error);
      fetchSubCategoriesApi().then(setSubCategories).catch(console.error);
      fetchConditionsApi().then(setConditions).catch(console.error);

      fetchAssetsApi(0, 500)
        .then((res) => {
          setAllAssets(res.items);
        })
        .catch(console.error);
    }
  }, [isOpen]);

  useEffect(() => {
    if (isOpen && isEdit && editData) {
      setFormData({
        id: editData.id || initialForm().id,
        name: editData.name || "",
        serial: editData.serial || "",
        date: editData.date || initialForm().date,
        status: editData.status || "Available",
        categoryName: editData.categoryName || "",
        categoryId: editData.categoryId || "",
        subCategoryName: editData.subCategoryName || "",
        subCategoryId: editData.subCategoryId || "",
        condition: editData.condition || "",
        brand: editData.brand || "",
        model: editData.model || "",
        vendor: editData.vendor || "",
        purchaseCost: editData.purchaseCost || "",
        purchaseDate: editData.purchaseDate || "",
        invoiceNo: editData.invoiceNo || "",
        warrantyExpiry: editData.warrantyExpiry || "",
        amcExpiry: editData.amcExpiry || "",
      });
      if (editData.existingAssetId) {
        const found = allAssets.find((a) => a.assetId === editData.existingAssetId);
        if (found) setSelectedExistingAsset(found);
      }
    } else if (isOpen && !isEdit) {
      setFormData(initialForm());
      setSelectedExistingAsset(null);
    }
  }, [isOpen, isEdit, editData, allAssets]);

  useEffect(() => {
    if (!isOpen) {
      setSearchQuery("");
      setSearchResults([]);
      setShowSearchResults(false);
      setSelectedExistingAsset(null);
      setValidationError("");
      setUseParentPurchase(false);
    }
  }, [isOpen]);

  useEffect(() => {
    const handleOuterClick = (e: MouseEvent) => {
      if (searchRef.current && !searchRef.current.contains(e.target as Node)) {
        setShowSearchResults(false);
      }
    };
    document.addEventListener("mousedown", handleOuterClick);
    return () => document.removeEventListener("mousedown", handleOuterClick);
  }, []);

  const handleSearchChange = useCallback(
    (query: string) => {
      setSearchQuery(query);
      setValidationError("");

      if (debounceRef.current) clearTimeout(debounceRef.current);

      if (!query.trim()) {
        setShowSearchResults(false);
        setSearchResults([]);
        return;
      }

      debounceRef.current = setTimeout(() => {
        setIsSearching(true);
        const lowerQuery = query.toLowerCase();
        const filtered = allAssets.filter(
          (asset) =>
            (asset.assetId && asset.assetId.toLowerCase().includes(lowerQuery)) ||
            (asset.serialNo && asset.serialNo.toLowerCase().includes(lowerQuery)) ||
            (asset.itemName && asset.itemName.toLowerCase().includes(lowerQuery))
        );
        setSearchResults(filtered);
        setShowSearchResults(true);
        setIsSearching(false);
      }, 300);
    },
    [allAssets]
  );

  const handleSelectExistingAsset = (asset: InventoryItem) => {
    setSelectedExistingAsset(asset);
    setSearchQuery(asset.itemName || asset.assetId);
    setShowSearchResults(false);
    setValidationError("");
    setFormData(initialForm());
  };

  const handleClearSelection = () => {
    setSelectedExistingAsset(null);
    setSearchQuery("");
  };

  const handleChange = (field: keyof AttachFormState, value: string) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
    setValidationError("");
    if (selectedExistingAsset) {
      setSelectedExistingAsset(null);
      setSearchQuery("");
    }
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
    if (selectedExistingAsset) {
      setSelectedExistingAsset(null);
      setSearchQuery("");
    }
  };

  const handleSubCategoryChange = (name: string) => {
    const sub = subCategories.find((s) => s.name === name);
    setFormData((prev) => ({
      ...prev,
      subCategoryName: name,
      subCategoryId: sub?.id ?? "",
    }));
  };

  const handleToggleParentPurchase = () => {
    const newVal = !useParentPurchase;
    setUseParentPurchase(newVal);
    if (newVal && parentPurchaseDetails) {
      setFormData((prev) => ({
        ...prev,
        vendor: parentPurchaseDetails.vendor || "",
        purchaseCost: parentPurchaseDetails.purchaseCost || "",
        purchaseDate: parentPurchaseDetails.purchaseDate || "",
        invoiceNo: parentPurchaseDetails.invoiceNo || "",
        warrantyExpiry: parentPurchaseDetails.warrantyExpiry || "",
        amcExpiry: parentPurchaseDetails.amcExpiry || "",
      }));
    } else {
      setFormData((prev) => ({
        ...prev,
        vendor: "",
        purchaseCost: "",
        purchaseDate: "",
        invoiceNo: "",
        warrantyExpiry: "",
        amcExpiry: "",
      }));
    }
  };

  const isNewFormFilled = () => {
    return formData.name.trim() !== "" && formData.serial.trim() !== "";
  };

  const handleAdd = () => {
    if (!selectedExistingAsset && !isNewFormFilled()) {
      setValidationError(
        "Please select an existing asset or fill in at least Item Name and Serial Number to create a new asset."
      );
      return;
    }

    if (onAttach) {
      if (selectedExistingAsset) {
        onAttach({
          id: selectedExistingAsset.assetId,
          name: selectedExistingAsset.itemName || "",
          serial: selectedExistingAsset.serialNo || "",
          date: new Date()
            .toLocaleDateString("en-GB", {
              day: "2-digit",
              month: "short",
              year: "2-digit",
            })
            .replace(/ /g, "-"),
          status: selectedExistingAsset.status || "Available",
          categoryName: selectedExistingAsset.category || "",
          categoryId: "",
          subCategoryName: selectedExistingAsset.subCategory || "",
          subCategoryId: "",
          condition: selectedExistingAsset.condition || "",
          brand: selectedExistingAsset.brand || "",
          model: selectedExistingAsset.model || "",
          vendor: selectedExistingAsset.vendor || "",
          purchaseCost: selectedExistingAsset.purchaseCost || "",
          purchaseDate: selectedExistingAsset.purchaseDate || "",
          invoiceNo: selectedExistingAsset.invoiceNo || "",
          warrantyExpiry: selectedExistingAsset.warrantyExpiry || "",
          amcExpiry: selectedExistingAsset.amcExpiry || "",
          existingAssetId: selectedExistingAsset.assetId,
        });
      } else {
        onAttach(formData);
      }
    }
    setFormData(initialForm());
    setUseParentPurchase(false);
    setSelectedExistingAsset(null);
    setSearchQuery("");
    setValidationError("");
    onClose();
  };

  return {
    categories,
    subCategories,
    conditions,
    useParentPurchase,
    searchQuery,
    searchResults,
    isSearching,
    showSearchResults,
    setShowSearchResults,
    selectedExistingAsset,
    searchRef,
    validationError,
    formData,
    handleSearchChange,
    handleSelectExistingAsset,
    handleClearSelection,
    handleChange,
    handleCategoryChange,
    handleSubCategoryChange,
    handleToggleParentPurchase,
    handleAdd,
  };
};
