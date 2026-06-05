import React, { useState, useEffect, useCallback } from "react";
import {
  CircleUserRound,
  BadgeDollarSign,
  PlusSquare,
  SquarePen,
  PlusSquare as PlusBox,
  Monitor,
  Briefcase,
  Trash2,
} from "lucide-react";
import Button from "../../../components/ui/Button";
import AttachAssets from "./AttachAssets";
import AssetDeleteModal from "./AssetDeleteModal";
import type { InventoryItem } from "../inventorySlice";
import {
  fetchSubAssetsApi,
  assignSubAssetApi,
  createAndAttachAssetApi,
  unassignSubAssetApi,
  type SubAssetAssignment,
} from "../../../services/inventoryApi";
import { showToast } from "../../../components/ui/Toast";

interface Props {
  item: InventoryItem;
}

const val = (v?: string) => (v ? `: ${v}` : ": —");

const AssetOverviewInfo: React.FC<Props> = ({ item }) => {
  const [isAttachAssetsOpen, setIsAttachAssetsOpen] = useState(false);

  // Deletion Modal State
  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
  const [itemToDelete, setItemToDelete] = useState<string | null>(null);

  // API sub-assets state
  const [subAssets, setSubAssets] = useState<SubAssetAssignment[]>([]);
  const [loading, setLoading] = useState(false);

  const formatDate = (dateStr?: string) => {
    if (!dateStr || dateStr === "null" || dateStr === "undefined") return "—";
    const d = new Date(dateStr);
    if (isNaN(d.getTime())) return "—";
    return d
      .toLocaleDateString("en-GB", {
        day: "2-digit",
        month: "short",
        year: "numeric",
      })
      .replace(/ /g, "-");
  };

  const loadSubAssets = useCallback(() => {
    if (!item?.assetId) return;
    setLoading(true);
    fetchSubAssetsApi(item.assetId)
      .then((data) => {
        setSubAssets(data);
      })
      .catch((err) => {
        console.error("Failed to load sub assets:", err);
      })
      .finally(() => {
        setLoading(false);
      });
  }, [item?.assetId]);

  useEffect(() => {
    loadSubAssets();
  }, [loadSubAssets]);

  const handleDeleteClick = (assignmentId: string) => {
    setItemToDelete(assignmentId);
    setIsDeleteModalOpen(true);
  };

  const confirmDelete = async () => {
    if (itemToDelete) {
      try {
        await unassignSubAssetApi(itemToDelete);
        showToast({ message: "Sub-asset removed successfully", type: "success" });
        loadSubAssets();
      } catch (err) {
        console.error("Failed to remove sub-asset:", err);
        showToast({ message: "Failed to remove sub-asset", type: "error" });
      } finally {
        setItemToDelete(null);
        setIsDeleteModalOpen(false);
      }
    }
  };

  const handleAttach = async (attachedData: any) => {
    try {
      const isParentAssigned = item.status === "Assigned" || !!item.assignedTo;
      const parentUserId = item.assignedTo || null;

      if (attachedData.existingAssetId) {
        // Attach existing asset
        await assignSubAssetApi({
          asset_id: attachedData.existingAssetId,
          assigned_to_asset_id: item.assetId,
          assigned_to_user_id: parentUserId,
          location: item.location ? Number(item.location) : 0,
          table_location: item.tableNo || "",
          remarks: "Attached as sub-asset"
        });
      } else {
        // Create and attach new asset
        const newAssetStatus = isParentAssigned ? "Assigned" : (attachedData.status || "Available");
        const newAsset = await createAndAttachAssetApi({
          attach_to_asset_id: item.assetId,
          item_name: attachedData.name,
          serial_no: attachedData.serial,
          status: newAssetStatus,
          category_id: attachedData.categoryId || undefined,
          sub_category_id: attachedData.subCategoryId || undefined,
          brand: attachedData.brand || undefined,
          model: attachedData.model || undefined,
          asset_condition: attachedData.condition || undefined,
          notes: attachedData.notes || undefined,
          vendor: attachedData.vendor || undefined,
          purchase_cost: attachedData.purchaseCost ? Number(attachedData.purchaseCost) : undefined,
          purchase_date: attachedData.purchaseDate || undefined,
          invoice_number: attachedData.invoiceNo || undefined,
          warranty_expiry: attachedData.warrantyExpiry || undefined,
          amc_expiry: attachedData.amcExpiry || undefined,
          location: item.location ? Number(item.location) : 0,
          table_location: item.tableNo || "",
        });

        // If parent asset is assigned, also assign this newly created asset to the parent's user
        if (isParentAssigned && parentUserId && newAsset && (newAsset.assetId || newAsset.asset_id)) {
          const subAssetId = newAsset.assetId || newAsset.asset_id;
          await assignSubAssetApi({
            asset_id: subAssetId,
            assigned_to_asset_id: item.assetId,
            assigned_to_user_id: parentUserId,
            location: item.location ? Number(item.location) : 0,
            table_location: item.tableNo || "",
            remarks: "Attached as sub-asset and assigned to user"
          });
        }
      }
      showToast({ message: "Sub-asset attached successfully", type: "success" });
      loadSubAssets();
    } catch (err) {
      console.error("Failed to attach sub-asset:", err);
      const errorMessage = err instanceof Error ? err.message : "Failed to attach sub-asset";
      showToast({ message: errorMessage, type: "error" });
    }
  };

  const getIconForSubAsset = (itemName?: string) => {
    if (!itemName) return <Monitor className="w-5 h-5" />;
    const name = itemName.toLowerCase();
    if (
      name.includes("bag") ||
      name.includes("briefcase") ||
      name.includes("backpack") ||
      name.includes("case")
    ) {
      return <Briefcase className="w-5 h-5" />;
    }
    return <Monitor className="w-5 h-5" />;
  };


  return (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mt-2">
      {/* Left Column */}
      <div className="space-y-6">
        {/* Basic Information */}
        <div className="border border-gray-200 rounded-xl overflow-hidden bg-white shadow-sm">
          <div className="px-5 py-3 border-b border-gray-200 flex items-center gap-2 bg-white">
            <CircleUserRound className="w-5 h-5 text-blue-500" />
            <h3 className="font-semibold text-gray-800">Basic Information</h3>
          </div>
          <div className="p-5">
            <dl className="space-y-4">
              <div className="grid grid-cols-[140px_1fr] items-center text-sm">
                <dt className="text-gray-500 font-medium">Brand</dt>
                <dd className="text-gray-800 font-medium">{val(item.brand)}</dd>
              </div>
              <div className="grid grid-cols-[140px_1fr] items-center text-sm">
                <dt className="text-gray-500 font-medium">Category</dt>
                <dd className="text-gray-800 font-medium">
                  {val(item.category)}
                </dd>
              </div>
              <div className="grid grid-cols-[140px_1fr] items-center text-sm">
                <dt className="text-gray-500 font-medium">Sub-Category</dt>
                <dd className="text-gray-800 font-medium">
                  {val(item.subCategory)}
                </dd>
              </div>
              <div className="grid grid-cols-[140px_1fr] items-center text-sm">
                <dt className="text-gray-500 font-medium">Model</dt>
                <dd className="text-gray-800 font-medium">{val(item.model)}</dd>
              </div>
              <div className="grid grid-cols-[140px_1fr] items-center text-sm">
                <dt className="text-gray-500 font-medium">Serial No</dt>
                <dd className="text-gray-800 font-medium">
                  {val(item.serialNo)}
                </dd>
              </div>
              <div className="grid grid-cols-[140px_1fr] items-center text-sm">
                <dt className="text-gray-500 font-medium">Condition</dt>
                <dd className="text-gray-800 font-medium">
                  {val(item.condition)}
                </dd>
              </div>
            </dl>
          </div>
        </div>

        {/* Additional Notes */}
        <div className="border border-gray-200 rounded-xl overflow-hidden bg-white shadow-sm">
          <div className="px-5 py-3 border-b border-gray-200 flex justify-between items-center bg-white">
            <div className="flex items-center gap-2">
              <PlusBox className="w-5 h-5 text-blue-500" />
              <h3 className="font-semibold text-gray-800">Additional Notes</h3>
            </div>
            {/* <Button
              className="!text-blue-500 hover:!text-blue-600 !bg-blue-50 !p-1.5 !rounded-lg"
              icon={<SquarePen className="w-4 h-4" />}
            /> */}
          </div>
          <div className="p-5">
            <div className="grid grid-cols-[140px_1fr] text-sm">
              <div className="text-gray-500 font-medium mt-1">Note</div>
              <div className="text-gray-800 leading-relaxed font-medium">
                {item.notes ? `: ${item.notes}` : ": —"}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Right Column */}
      <div className="space-y-6">
        {/* Purchase Info */}
        <div className="border border-gray-200 rounded-xl overflow-hidden bg-white shadow-sm">
          <div className="px-5 py-3 border-b border-gray-200 flex items-center gap-2 bg-white">
            <BadgeDollarSign className="w-5 h-5 text-blue-500" />
            <h3 className="font-semibold text-gray-800">Purchase Info</h3>
          </div>
          <div className="p-5">
            <dl className="space-y-4">
              <div className="grid grid-cols-[140px_1fr] items-center text-sm">
                <dt className="text-gray-500 font-medium">Vendor</dt>
                <dd className="text-gray-800 font-medium">
                  {val(item.vendor)}
                </dd>
              </div>
              <div className="grid grid-cols-[140px_1fr] items-center text-sm">
                <dt className="text-gray-500 font-medium">Purchase Date</dt>
                <dd className="text-gray-800 font-medium">
                  {val(item.purchaseDate)}
                </dd>
              </div>
              <div className="grid grid-cols-[140px_1fr] items-center text-sm">
                <dt className="text-gray-500 font-medium">Purchase Cost</dt>
                <dd className="text-gray-800 font-medium">
                  {val(item.purchaseCost)}
                </dd>
              </div>
              <div className="grid grid-cols-[140px_1fr] items-center text-sm">
                <dt className="text-gray-500 font-medium">Invoice Number</dt>
                <dd className="text-gray-800 font-medium">
                  {val(item.invoiceNo)}
                </dd>
              </div>
              <div className="grid grid-cols-[140px_1fr] items-center text-sm">
                <dt className="text-gray-500 font-medium">AMC Expiry</dt>
                <dd className="text-gray-800 font-medium">
                  {val(item.amcExpiry)}
                </dd>
              </div>
              <div className="grid grid-cols-[140px_1fr] items-center text-sm">
                <dt className="text-gray-500 font-medium">Warranty period</dt>
                <dd className="text-gray-800 font-medium">
                  {val(item.warrantyExpiry)}
                </dd>
              </div>
            </dl>
          </div>
        </div>

        {/* Assets */}
        <div className="border border-gray-200 rounded-xl overflow-hidden bg-white shadow-sm">
          <div className="px-5 py-3 border-b border-gray-200 flex justify-between items-center bg-white">
            <div className="flex items-center gap-2">
              <Monitor className="w-5 h-5 text-blue-500" />
              <h3 className="font-semibold text-gray-800">Assets</h3>
            </div>
            <Button
              variant="primary"
              className="!p-1 !rounded"
              icon={<PlusBox className="w-4 h-4" />}
              onClick={() => setIsAttachAssetsOpen(true)}
            />
          </div>
          <div className="p-5 flex flex-col gap-4">
            {loading ? (
              <div className="flex justify-center items-center py-6">
                <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-blue-600" />
              </div>
            ) : !Array.isArray(subAssets) || subAssets.length === 0 ? (
              <div className="text-center py-6 text-xs text-gray-400">
                No connected assets found.
              </div>
            ) : (
              subAssets.map((asset) => (
                <div
                  key={asset.assignment_id}
                  className="flex items-start justify-between group"
                >
                  <div className="flex gap-4">
                    <div className="w-10 h-10 rounded-lg bg-blue-50 text-blue-500 flex items-center justify-center border border-blue-100 flex-shrink-0">
                      {getIconForSubAsset(asset.item_name)}
                    </div>
                    <div>
                      <h4 className="text-sm font-semibold text-gray-800">
                        {asset.item_name || "Unnamed Asset"}
                      </h4>
                      <p className="text-xs text-gray-500 mt-0.5">{asset.asset_id || "—"}</p>
                      <p className="text-xs text-gray-400 mt-1 flex items-center gap-1">
                        <span className="w-3 h-3 inline-block border border-gray-300 rounded-[2px] bg-gray-100" />
                        {formatDate(asset.assigned_date)}
                      </p>
                    </div>
                  </div>
                  <button
                    className="text-gray-400 hover:text-red-500 p-2"
                    onClick={() => handleDeleteClick(asset.asset_id)}
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              ))
            )}
          </div>
        </div>
      </div>

      <AttachAssets
        isOpen={isAttachAssetsOpen}
        onClose={() => setIsAttachAssetsOpen(false)}
        onAttach={handleAttach}
        parentPurchaseDetails={{
          vendor: item.vendor || "",
          purchaseCost: item.purchaseCost || "",
          purchaseDate: item.purchaseDate || "",
          invoiceNo: item.invoiceNo || "",
          warrantyExpiry: item.warrantyExpiry || "",
          amcExpiry: item.amcExpiry || "",
        }}
      />

      <AssetDeleteModal
        isOpen={isDeleteModalOpen}
        onClose={() => setIsDeleteModalOpen(false)}
        onDelete={confirmDelete}
        title="Delete connected device?"
        description="Are you sure you want to delete this connected device? This asset will not be permanently deleted, it will only be removed from the profile."
      />
    </div>
  );
};

export default AssetOverviewInfo;