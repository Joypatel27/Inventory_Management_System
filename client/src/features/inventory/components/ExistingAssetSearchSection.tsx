import React from "react";
import { X, Search } from "lucide-react";
import type { InventoryItem } from "../inventorySlice";

interface ExistingAssetSearchSectionProps {
  searchQuery: string;
  searchResults: InventoryItem[];
  isSearching: boolean;
  showSearchResults: boolean;
  setShowSearchResults: (show: boolean) => void;
  selectedExistingAsset: InventoryItem | null;
  searchRef: React.RefObject<HTMLDivElement | null>;
  handleSearchChange: (query: string) => void;
  handleSelectExistingAsset: (asset: InventoryItem) => void;
  handleClearSelection: () => void;
}

const ExistingAssetSearchSection: React.FC<ExistingAssetSearchSectionProps> = ({
  searchQuery,
  searchResults,
  isSearching,
  showSearchResults,
  setShowSearchResults,
  selectedExistingAsset,
  searchRef,
  handleSearchChange,
  handleSelectExistingAsset,
  handleClearSelection,
}) => {
  const recentAssets = searchResults.filter((a) => a.status === "Assigned");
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
    <div className="mb-4" ref={searchRef}>
      <label className="block text-sm font-semibold text-gray-800 mb-2">
        Select Existing Assets
      </label>
      <div className="relative">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
        <input
          type="text"
          placeholder="Search by assets id or serial number..."
          className="w-full h-10 pl-9 pr-3 text-sm border border-gray-300 rounded-md focus:outline-none focus:border-blue-500"
          value={searchQuery}
          onChange={(e) => handleSearchChange(e.target.value)}
          onFocus={() => {
            if (searchQuery.trim()) setShowSearchResults(true);
          }}
        />

        {selectedExistingAsset && (
          <button
            onClick={handleClearSelection}
            className="absolute right-2 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600"
          >
            <X className="w-4 h-4" />
          </button>
        )}
      </div>

      {showSearchResults && (
        <div className="mt-1 bg-white border border-gray-200 rounded-lg shadow-lg max-h-[250px] overflow-y-auto z-50 relative">
          {isSearching ? (
            <div className="p-4 text-center text-sm text-gray-400 font-inter">
              Searching...
            </div>
          ) : searchResults.length === 0 ? (
            <div className="p-4 text-center text-sm text-gray-400 font-inter">
              No assets found
            </div>
          ) : (
            <>
              {recentAssets.length > 0 && (
                <div>
                  <div className="px-4 py-2 text-[10px] font-semibold text-gray-400 uppercase tracking-wider bg-gray-50 border-b border-gray-100 font-inter">
                    Recent Assets
                  </div>
                  {recentAssets.map((asset) => (
                    <div
                      key={asset.assetId}
                      onClick={() => handleSelectExistingAsset(asset)}
                      className="px-4 py-2.5 hover:bg-blue-50 cursor-pointer border-b border-gray-50 transition-colors font-inter"
                    >
                      <div className="flex items-center justify-between">
                        <span className="text-sm font-medium text-gray-800">
                          {asset.itemName || asset.displayId || asset.assetId}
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

              {availableAssets.length > 0 && (
                <div>
                  <div className="px-4 py-2 text-[10px] font-semibold text-gray-400 uppercase tracking-wider bg-gray-50 border-b border-gray-100 font-inter">
                    Available Assets
                  </div>
                  {availableAssets.map((asset) => (
                    <div
                      key={asset.assetId}
                      onClick={() => handleSelectExistingAsset(asset)}
                      className="px-4 py-2.5 hover:bg-blue-50 cursor-pointer border-b border-gray-50 transition-colors font-inter"
                    >
                      <div className="flex items-center justify-between">
                        <span className="text-sm font-medium text-gray-800">
                          {asset.itemName || asset.displayId || asset.assetId}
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

      {selectedExistingAsset && (
        <div className="mt-4 p-3 bg-blue-50 border border-blue-200 rounded-lg font-inter">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-semibold text-gray-800">
                {selectedExistingAsset.itemName || selectedExistingAsset.displayId || selectedExistingAsset.assetId}
              </p>
              <p className="text-xs text-gray-500 mt-0.5">
                SN: {selectedExistingAsset.serialNo || "—"} • {selectedExistingAsset.displayId || selectedExistingAsset.assetId}
              </p>
            </div>
            {getStatusBadge(selectedExistingAsset.status || "")}
          </div>
        </div>
      )}
    </div>
  );
};

export default ExistingAssetSearchSection;
