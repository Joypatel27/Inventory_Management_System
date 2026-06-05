import React from "react";
import { useState } from "react";
import { Contact, Plus, Monitor, Calendar, Trash2, Loader2 } from "lucide-react";
import AddAssetDetails from "./addAssetDetails"; 
import AssetDeleteModal from "../../inventory/components/AssetDeleteModal";
import type { AssignedAssetItem } from "../../../services/userApi";
import { unassignAssetApi } from "../../../services/inventoryApi";
import { showToast } from "../../../components/ui/Toast";

interface AssignedAssetProps {
  assets?: AssignedAssetItem[];
  userId: string;
  onRefresh?: () => void;
}

const AssignedAsset = ({ assets = [], userId, onRefresh }: AssignedAssetProps) => {
  const [showAddAsset, setShowAddAsset] = useState(false);
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [assetToDelete, setAssetToDelete] = useState<AssignedAssetItem | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);

  const formatDate = (dateStr: string) => {
    if (!dateStr) return "";
    try {
      const date = new Date(dateStr);
      return date.toLocaleDateString("en-GB", { day: "2-digit", month: "short", year: "numeric" });
    } catch {
      return dateStr;
    }
  };

  const handleDeleteClick = (asset: AssignedAssetItem) => {
    setAssetToDelete(asset);
    setShowDeleteModal(true);
  };

  const handleConfirmDelete = async () => {
    if (!assetToDelete) return;
    setIsDeleting(true);
    try {
      await unassignAssetApi(assetToDelete.asset_id, userId);
      showToast({ message: "Asset unassigned successfully.", type: "success" });
      if (onRefresh) {
        await onRefresh();
      }
      setShowDeleteModal(false);
      setAssetToDelete(null);
    } catch (err) {
      console.error("Failed to unassign asset:", err);
    } finally {
      setIsDeleting(false);
    }
  };

  return (
    <>
      <div className="bg-white border border-gray-200 rounded-xl shadow-sm p-0 w-full mb-6">
        <div className="flex items-center justify-between p-2 border-b border-gray-100 bg-white rounded-t-xl">
          <div className="flex items-center gap-2">
            <Contact className="w-5 h-5 text-blue-500" strokeWidth={2} />
            <h2 className="text-[15px] font-medium text-gray-800 font-inter">Assigned Assets</h2>
          </div>
          <button
            onClick={() => setShowAddAsset(true)}
            className="bg-[#1a56db] text-white p-1.5 rounded hover:bg-blue-700 transition cursor-pointer shadow-sm"
          >
            <Plus className="w-4 h-4" />
          </button>
        </div>

        <style>{`
          .custom-scrollbar::-webkit-scrollbar {
            width: 6px;
          }
          .custom-scrollbar::-webkit-scrollbar-track {
            background: transparent;
          }
          .custom-scrollbar::-wSebkit-scrollbar-thumb {
            background: #cbd5e1;
            border-radius: 3px;
          }
          .custom-scrollbar::-webkit-scrollbar-thumb:hover {
            background: #94a3b8;
          }
        `}</style>

        <div className="flex flex-col max-h-[320px] overflow-y-auto custom-scrollbar pr-1 bg-white rounded-b-xl">
          {assets.length === 0 ? (
            <div className="p-6 text-center text-gray-400 text-[13px] font-inter">No assets assigned</div>
          ) : (
            assets.map((asset, index) => (
              <div
                key={asset.asset_id || index}
                className={`flex items-start justify-between p-3 ${
                  index !== assets.length - 1 ? "border-b border-gray-100" : ""
                }`}
              >
                <div className="flex items-start gap-4">
                  <div className="p-2.5 bg-blue-50 rounded-lg text-blue-500">
                    <Monitor className="w-5 h-5" strokeWidth={1.5} />
                  </div>
                  <div className="flex flex-col font-inter">
                    <h3 className="text-[13px] font-semibold text-gray-800">
                      {asset.sub_category_name || asset.category_name}
                    </h3>
                    <p className="text-[12px] text-gray-500 mt-[2px]">{asset.display_id || asset.asset_id}</p>
                    <p className="text-[12px] text-gray-500 mb-1">
                      {asset.item_name}
                      {asset.model ? ` • ${asset.model}` : ""}
                      {asset.brand && asset.brand !== "string" ? ` (${asset.brand})` : ""}
                    </p>
                    {asset.assigned_date && (
                      <div className="flex items-center text-[12px] text-gray-500">
                        <Calendar className="w-3.5 h-3.5 mr-1.5" />
                        {formatDate(asset.assigned_date)}
                      </div>
                    )}
                  </div>
                </div>
                <button
                  onClick={() => handleDeleteClick(asset)}
                  className="text-gray-400 hover:text-red-500 transition mt-4 mr-6 cursor-pointer"
                  title="Unassign Asset"
                >
                  <Trash2 className="w-5 h-5" strokeWidth={1.5} />
                </button>
              </div>
            ))
          )}
        </div>
      </div>

      {showAddAsset && (
        <AddAssetDetails
          onClose={() => setShowAddAsset(false)}
          userId={userId}
          onRefresh={onRefresh}
        />
      )}
      <AssetDeleteModal
        isOpen={showDeleteModal}
        onClose={() => {
          if (!isDeleting) {
            setShowDeleteModal(false);
            setAssetToDelete(null);
          }
        }}
        onDelete={handleConfirmDelete}
        title="Delete Assigned Asset?"
        description="Are you sure you want to delete this assigned asset? This change will be applied to your profile."
      />
    </>
  );
};

export default AssignedAsset;
