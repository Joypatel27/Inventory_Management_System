import React, { useState, useEffect, useRef } from "react";
import { X, Loader2 } from "lucide-react";
import { fetchAssetsApi, assignAssetApi } from "../../../services/inventoryApi";
import type { InventoryItem } from "../../inventory/inventorySlice";
import SearchInput from "../../../components/ui/Search";
import { showToast } from "../../../components/ui/Toast";

interface AddAssetDetailsProps {
  onClose?: () => void;
  userId: string;
  onRefresh?: () => void;
}

const AddAssetDetails: React.FC<AddAssetDetailsProps> = ({ onClose, userId, onRefresh }) => {
  const [searchQuery, setSearchQuery] = useState("");
  const [searchResults, setSearchResults] = useState<InventoryItem[]>([]);
  const [selectedAsset, setSelectedAsset] = useState<InventoryItem | null>(null);
  const [showDropdown, setShowDropdown] = useState(false);
  const [isSearching, setIsSearching] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const containerRef = useRef<HTMLDivElement>(null);

  // Debounced asset search
  useEffect(() => {
    if (!searchQuery.trim() || (selectedAsset && searchQuery === (selectedAsset.displayId || selectedAsset.assetId))) {
      setSearchResults([]);
      setShowDropdown(false);
      return;
    }

    const searchAssets = async () => {
      setIsSearching(true);
      setErrorMsg(null);
      try {
        // Fetch all assets from inventory to match backend search behavior
        const response = await fetchAssetsApi(0, 20, searchQuery);
        setSearchResults(response.items || []);
        setShowDropdown(true);
      } catch (err) {
        console.error("Failed to search assets:", err);
      } finally {
        setIsSearching(false);
      }
    };

    const timer = setTimeout(searchAssets, 300);
    return () => clearTimeout(timer);
  }, [searchQuery, selectedAsset]);

  // Close dropdown on outside click
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(event.target as Node)) {
        setShowDropdown(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const handleSelectAsset = (asset: InventoryItem) => {
    setSelectedAsset(asset);
    setSearchQuery(asset.displayId || asset.assetId); // show display ID in search box
    setShowDropdown(false);
  };

  const handleSave = async () => {
    if (!selectedAsset) return;
    setIsSaving(true);
    setErrorMsg(null);
    try {
      await assignAssetApi({
        asset_id: selectedAsset.assetId,
        assigned_to: userId,
        assigned_date: new Date().toISOString().split("T")[0],
      });
      showToast({ message: "Asset assigned successfully.", type: "success" });
      if (onRefresh) {
        await onRefresh();
      }
      if (onClose) {
        onClose();
      }
    } catch (err: any) {
      console.error("Failed to assign asset:", err);
      setErrorMsg(err.message || "Failed to assign asset. Please try again.");
    } finally {
      setIsSaving(false);
    }
  };

  // Group search results exactly like existing asset search section
  // const recentAssets = searchResults.filter((a) => a.status === "Assigned");
  const availableAssets = searchResults.filter((a) => a.status !== "Assigned");

  const getStatusBadge = (status: string) => {
    const isAssigned = status === "Assigned";
    return (
      <span
        className={`inline-flex items-center gap-1 px-2 py-0.5 text-[11px] font-semibold rounded-[4px] ${
          isAssigned
            ? "bg-blue-100 text-blue-600"
            : status === "Available"
            ? "bg-green-100 text-green-600"
            : status === "Scrap"
            ? "bg-red-100 text-red-600"
            : "bg-yellow-100 text-yellow-600"
        }`}
      >
        <span
          className={`w-1.5 h-1.5 rounded-full ${
            isAssigned
              ? "bg-blue-600"
              : status === "Available"
              ? "bg-green-600"
              : status === "Scrap"
              ? "bg-red-600"
              : "bg-yellow-600"
          }`}
        ></span>
        {status}
      </span>
    );
  };

  return (
    <div
      className="fixed inset-0 bg-black/60 flex items-center justify-center z-[100] p-4"
      onClick={onClose} 
    >
      <div
        className="bg-white rounded-xl shadow-2xl w-full max-w-2xl overflow-hidden flex flex-col max-h-[90vh]"
        onClick={(e) => e.stopPropagation()} 
      >
        <div className="flex items-start justify-between px-6 py-3 border-b border-gray-100">
          <div>
            <h2 className="text-[1.10rem] font-semibold text-gray-900 leading-tight">
              Add Asset Details
            </h2>
            <p className="text-xs text-gray-500 mt-1">
              Search and assign an available asset to this user.
            </p>
          </div>
          <button
            title="Close"
            onClick={onClose}
            className="text-gray-500 hover:text-gray-700 transition-colors p-1 rounded-md hover:bg-gray-100"
          >
            <X size={18} strokeWidth={2.5} />
          </button>
        </div>

        <div className="px-6 py-4 overflow-y-auto flex-1">
          {errorMsg && (
            <div className="mb-4 p-3 bg-red-50 border border-red-200 text-red-600 rounded-lg text-xs font-medium">
              {errorMsg}
            </div>
          )}

          <div className="mb-6 relative" ref={containerRef}>
            <label className="block text-sm font-semibold text-gray-800 mb-2">
              Search asset<span className="text-red-500">*</span>
            </label>
            <div className="relative">
              <SearchInput
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search by assets id or serial number..."
                variant="page"
                className="w-full h-10"
              />
              {isSearching && (
                <div className="absolute right-10 top-1/2 -translate-y-1/2">
                  <Loader2 size={16} className="text-gray-400 animate-spin" />
                </div>
              )}
              {selectedAsset && (
                <button
                  type="button"
                  onClick={() => {
                    setSelectedAsset(null);
                    setSearchQuery("");
                  }}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600 cursor-pointer"
                >
                  <X size={16} />
                </button>
              )}
            </div>

            {/* Dropdown Suggestions matching exact style */}
            {showDropdown && (
              <div className="absolute top-full left-0 right-0 bg-white border border-gray-200 rounded-lg shadow-lg z-50 max-h-64 overflow-y-auto mt-1 custom-scrollbar">
                {searchResults.length === 0 ? (
                  <div className="p-4 text-center text-sm text-gray-400 font-inter">
                    No assets found
                  </div>
                ) : (
                  <>

                    {availableAssets.length > 0 && (
                      <div>
                        <div className="px-4 py-2 text-[10px] font-semibold text-gray-400 uppercase tracking-wider bg-gray-50 border-b border-gray-100 font-inter">
                          Available Assets
                        </div>
                        {availableAssets.map((asset) => (
                          <div
                            key={asset.assetId}
                            onClick={() => handleSelectAsset(asset)}
                            className="px-4 py-2.5 hover:bg-blue-50 cursor-pointer border-b border-gray-50 transition-colors font-inter"
                          >
                            <div className="flex items-center justify-between">
                              <span className="text-sm font-medium text-gray-800">
                                {asset.itemName || asset.assetId}
                              </span>
                              {getStatusBadge(asset.status || "")}
                            </div>
                            <div className="text-xs text-gray-400 mt-0.5 flex items-center gap-2">
                              <span>SN: {asset.serialNo || "—"}</span>
                              <span>•</span>
                              <span>{asset.displayId || asset.assetId}</span>
                            </div>
                          </div>
                        ))}
                      </div>
                    )}
                  </>
                )}
              </div>
            )}
          </div>

          {/* Asset Info Card */}
          <div className="border border-gray-200 rounded-xl overflow-hidden bg-white mb-0">
            <div className="px-5 py-2 border-b border-gray-200 bg-white">
              <h3 className="font-semibold text-gray-800 text-sm">Asset Info</h3>
            </div>

            <div className="p-5 flex flex-col gap-3 bg-white">
              <div className="flex text-sm">
                <span className="w-40 text-gray-500 font-inter">Brand</span>
                <span className="font-medium text-gray-700 font-inter">: {selectedAsset?.brand || "-"}</span>
              </div>
              <div className="flex text-sm">
                <span className="w-40 text-gray-500 font-inter">Category</span>
                <span className="font-medium text-gray-700 font-inter">: {selectedAsset?.category || "-"}</span>
              </div>
              <div className="flex text-sm">
                <span className="w-40 text-gray-500 font-inter">Sub-Category</span>
                <span className="font-medium text-gray-700 font-inter">: {selectedAsset?.subCategory || "-"}</span>
              </div>
              <div className="flex text-sm">
                <span className="w-40 text-gray-500 font-inter">Model</span>
                <span className="font-medium text-gray-700 font-inter">: {selectedAsset?.model || "-"}</span>
              </div>
              <div className="flex text-sm">
                <span className="w-40 text-gray-500 font-inter">Serial No</span>
                <span className="font-medium text-gray-700 font-inter">: {selectedAsset?.serialNo || "-"}</span>
              </div>
              <div className="flex text-sm">
                <span className="w-40 text-gray-500 font-inter">Condition</span>
                <span className="font-medium text-gray-700 font-inter">: {selectedAsset?.condition || "-"}</span>
              </div>
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="px-6 py-4 flex items-center justify-end gap-3 border-t border-gray-100 bg-gray-50">
          <button
            type="button"
            onClick={onClose}
            className="px-6 py-2 text-sm font-medium text-blue-600 bg-white border border-blue-600 rounded-lg hover:bg-blue-50 transition-all font-inter"
          >
            Cancel
          </button>
          <button
            type="button"
            disabled={!selectedAsset || isSaving}
            onClick={handleSave}
            className={`px-6 py-2 text-sm font-medium text-white rounded-lg transition-all flex items-center gap-2 font-inter ${
              !selectedAsset || isSaving
                ? "bg-blue-400 cursor-not-allowed"
                : "bg-blue-600 hover:bg-blue-700 cursor-pointer shadow-md"
            }`}
          >
            {isSaving && <Loader2 size={16} className="animate-spin" />}
            {isSaving ? "Saving..." : "Save"}
          </button>
        </div>
      </div>
    </div>
  );
};

export default AddAssetDetails;