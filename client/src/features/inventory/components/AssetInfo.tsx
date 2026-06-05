import React, { useState, useEffect } from "react";
import { ChevronRight, Pencil, Image as ImageIcon } from "lucide-react";
import Button from "../../../components/ui/Button";
import AssetOverviewInfo from "./AssetOverviewInfo";
import AssetAssignmentInfo from "./AssetAssignmentInfo";
import { fetchAssetByIdApi } from "../../../services/inventoryApi";
import type { InventoryItem } from "../inventorySlice";

interface AssetInfoProps {
  assetId: string;
  onBack: () => void;
  onEdit?: () => void;
}

const getStatusStyle = (status: string) => {
  switch (status) {
    case "Assigned":
      return "bg-blue-100 text-blue-600";
    case "Available":
      return "bg-green-100 text-green-600";
    case "Under repair":
      return "bg-orange-100 text-orange-600";
    case "Scrap":
      return "bg-red-100 text-red-600";
    default:
      return "bg-gray-100 text-gray-600";
  }
};

const AssetInfo: React.FC<AssetInfoProps> = ({ assetId, onBack, onEdit }) => {
  const [activeTab, setActiveTab] = useState<"overview" | "assignment">(
    "overview",
  );
  const [item, setItem] = useState<InventoryItem | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [refreshTrigger, setRefreshTrigger] = useState(0);

  const triggerRefresh = () => setRefreshTrigger((prev) => prev + 1);

  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    setError(null);

    fetchAssetByIdApi(assetId)
      .then((data) => {
        if (!cancelled) setItem(data);
      })
      .catch((err) => {
        if (!cancelled)
          setError(err?.response?.data?.detail || "Failed to load asset.");
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [assetId, refreshTrigger]);
  const displayName = item?.itemName || item?.assetId || assetId;
  const displayStatus = item?.status ?? "—";

  return (
    <div className="min-h-full flex flex-col">
      <div className="flex items-center gap-2 text-sm text-gray-500 mb-6">
        <span
          className="hover:text-blue-600 cursor-pointer transition-colors"
          onClick={onBack}
        >
          Inventory
        </span>
        <ChevronRight className="w-4 h-4" />
        <span className="text-gray-800 font-medium">{assetId}</span>
      </div>

      <div className="flex-1 border border-gray-200 rounded-xl bg-white shadow-sm flex flex-col">
        <div className="p-4 border-b border-gray-200 flex justify-between items-start">
          <div className="flex items-center gap-6">
            {(() => {
              let imgSrc = "";
              if (item?.primaryImage?.filePath) {
                const filePathRaw = item.primaryImage.filePath.replace(
                  /\\/g,
                  "/",
                );
                if (
                  filePathRaw.startsWith("http://") ||
                  filePathRaw.startsWith("https://")
                ) {
                  imgSrc = filePathRaw;
                } else {
                  const baseUrl = import.meta.env.VITE_BASE_URL || "";
                  const trimmedBase = baseUrl.endsWith("/")
                    ? baseUrl.slice(0, -1)
                    : baseUrl;
                  const filePath = filePathRaw.startsWith("/")
                    ? filePathRaw
                    : `/${filePathRaw}`;
                  imgSrc = `${trimmedBase}${filePath}`;
                }
              }
              return imgSrc ? (
                <div className="w-24 h-24 bg-gray-100 rounded-xl overflow-hidden border border-gray-200">
                  <img
                    src={imgSrc}
                    alt={item?.itemName || "Asset"}
                    className="w-full h-full object-cover"
                  />
                </div>
              ) : (
                <div className="w-24 h-24 bg-gray-100 rounded-xl flex items-center justify-center text-gray-400 border border-gray-200">
                  <ImageIcon className="w-8 h-8" />
                </div>
              );
            })()}

            <div>
              {loading ? (
                <div className="h-7 w-40 bg-gray-200 animate-pulse rounded mb-2" />
              ) : error ? (
                <h2 className="text-xl font-bold text-red-500">{assetId}</h2>
              ) : (
                <h2 className="text-xl font-bold text-gray-800">
                  {displayName}
                </h2>
              )}
              <p className="text-gray-500 mt-1">{assetId}</p>
              {!loading && !error && (
                <div
                  className={`mt-3 inline-flex items-center px-3 py-1 text-xs font-semibold rounded-full ${getStatusStyle(displayStatus)}`}
                >
                  {displayStatus}
                </div>
              )}
            </div>
          </div>

          <Button
            variant="primary"
            className="flex items-center gap-2 w-[120px] h-[33px]"
            text="Edit Item"
            icon={<Pencil className="w-4 h-4" />}
            onClick={onEdit}
          />
        </div>

        <div className="px-6 border-b border-gray-200 flex gap-6">
          <button
            onClick={() => setActiveTab("overview")}
            className={`py-4 text-sm font-medium border-b-2 transition-colors ${
              activeTab === "overview"
                ? "border-blue-600 text-blue-600"
                : "border-transparent text-gray-500 hover:text-gray-700"
            }`}
          >
            Overview
          </button>
          <button
            onClick={() => setActiveTab("assignment")}
            className={`py-4 text-sm font-medium border-b-2 transition-colors ${
              activeTab === "assignment"
                ? "border-blue-600 text-blue-600"
                : "border-transparent text-gray-500 hover:text-gray-700"
            }`}
          >
            Assignment
          </button>
        </div>

        <div className="px-3 py-1 bg-white flex-1 rounded-b-xl">
          {loading ? (
            <div className="flex justify-center items-center py-16">
              <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600" />
            </div>
          ) : error ? (
            <div className="text-center py-16 text-red-500 text-sm">
              {error}
            </div>
          ) : activeTab === "overview" ? (
            <AssetOverviewInfo item={item!} />
          ) : (
            <AssetAssignmentInfo item={item!} onRefresh={triggerRefresh} />
          )}
        </div>
      </div>
    </div>
  );
};

export default AssetInfo;
