import {
  MonitorSmartphone,
  Plus,
  Pencil,
  Trash2,
  Calendar,
  Smartphone,
  Briefcase,
} from "lucide-react";

import { useState, useEffect } from "react";
import AssetFormModal from "./AssetformModal";
import type { Asset } from "./AssetformModal";
import DeleteAssetCard from "./deleteoverviewasset";
import { useDispatch } from "react-redux";
import type { AppDispatch } from "../../../app/store";
import { showToast } from "../../../components/ui/Toast";
import {
  getAttachedAssets,
  attachChildAsset,
  updateAttachedAsset,
  deleteAttachedAsset,
} from "../../../services/clientAssetsApi";

const formatDate = (dateStr: string | null | undefined) => {
  if (!dateStr) return "—";
  try {
    const d = new Date(dateStr);
    if (isNaN(d.getTime())) return dateStr;
    const day = String(d.getDate()).padStart(2, "0");
    const months = [
      "Jan",
      "Feb",
      "Mar",
      "Apr",
      "May",
      "Jun",
      "Jul",
      "Aug",
      "Sep",
      "Oct",
      "Nov",
      "Dec",
    ];
    const month = months[d.getMonth()];
    const year = d.getFullYear();
    return `${day}-${month}-${year}`;
  } catch (e) {
    return dateStr;
  }
};

const OverviewAssets = ({ asset }: any) => {
  const dispatch = useDispatch<AppDispatch>();

  const [assets, setAssets] = useState<any[]>([]);

  const [showModal, setShowModal] = useState<boolean>(false);
  const [mode, setMode] = useState<"add" | "edit">("add");
  const [selectedIndex, setSelectedIndex] = useState<number | null>(null);
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [deleteIndex, setDeleteIndex] = useState<number | null>(null);

  const loadAttachedAssets = async () => {
    if (!asset?.client_asset_id) return;
    try {
      const res = await getAttachedAssets(asset.client_asset_id);
      const mapped = (res || []).map((item: any) => ({
        child_asset_id: item.child_asset_id,
        name: item.item_name,
        serial: item.serial_number,
        date: item.assigned_date,
        type: "device", 
      }));
      setAssets(mapped);
    } catch (err) {
      console.error("Failed to load attached assets:", err);
    }
  };

  useEffect(() => {
    if (asset?.client_asset_id) {
      loadAttachedAssets();
    }
  }, [asset]);

  /*  OPEN ADD */
  const openAdd = () => {
    setMode("add");
    setSelectedIndex(null);
    setShowModal(true);
  };

  /*  OPEN EDIT */
  const openEdit = (index: number) => {
    setMode("edit");
    setSelectedIndex(index);
    setShowModal(true);
  };

  /*  HANDLE ADD + EDIT */
  const handleSubmit = async (data: Asset) => {
    if (!asset?.client_asset_id) return;
    try {
      const payload = {
        item_name: data.name,
        assigned_date: data.date,
        serial_number: data.serial || "",
      };

      if (mode === "add") {
        await attachChildAsset(asset.client_asset_id, payload);
        showToast({
          message: "Sub-asset attached successfully.",
          type: "success",
        });
      } else if (mode === "edit" && selectedIndex !== null) {
        const childAsset = assets[selectedIndex];
        await updateAttachedAsset(childAsset.child_asset_id, payload);
        showToast({
          message: "Sub-asset updated successfully.",
          type: "success",
        });
      }

      await loadAttachedAssets();
      setShowModal(false);
    } catch (err) {
      console.error("Failed to attach/update child asset:", err);
      showToast({
        message: "Failed to attach/update sub-asset.",
        type: "error",
      });
    }
  };

  /*  DELETE */
  const confirmDelete = async () => {
    if (deleteIndex !== null) {
      const childAsset = assets[deleteIndex];
      try {
        await deleteAttachedAsset(childAsset.child_asset_id);
        showToast({
          message: "Sub-asset deleted successfully.",
          type: "success",
        });
        await loadAttachedAssets();
      } catch (err) {
        console.error("Failed to delete child asset:", err);
        showToast({ message: "Failed to delete sub-asset.", type: "error" });
      }
    }
    setShowDeleteModal(false);
    setDeleteIndex(null);
  };

  return (
    <>
      <div className="bg-white border border-gray-200 rounded-xl shadow-sm">
        <div className="flex items-center justify-between p-3 border-b border-gray-100">
          <div className="flex items-center gap-2">
            <MonitorSmartphone className="w-4 h-4 text-blue-500" />
            <h2 className="text-[14px] font-semibold text-gray-800">Assets</h2>
          </div>

          {asset?.status?.toLowerCase() !== "returned" && (
            <button
              onClick={openAdd}
              className="bg-blue-600 text-white p-1 rounded"
            >
              <Plus className="w-4 h-4" />
            </button>
          )}
        </div>

        <div className="p-4 space-y-3">
          {assets.length === 0 ? (
            <p className="text-gray-500 text-[13px] text-center py-4">
              No attached sub-assets found
            </p>
          ) : (
            assets.map((item, i) => (
              <div key={i} className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-lg bg-blue-50 flex items-center justify-center">
                    {item.type === "bag" ? (
                      <Briefcase className="w-4 h-4 text-blue-600" />
                    ) : (
                      <Smartphone className="w-4 h-4 text-blue-600" />
                    )}
                  </div>

                  <div className="text-left">
                    <p className="text-[13px] font-medium text-gray-800">
                      {item.name}
                    </p>

                    <p className="text-[12px] text-gray-500">
                      {item.serial || "—"}
                    </p>

                    <div className="flex items-center gap-1 text-[11px] text-gray-400 mt-0.5">
                      <Calendar className="w-3 h-3" />
                      <span>{formatDate(item.date)}</span>
                    </div>
                  </div>
                </div>

                {asset?.status?.toLowerCase() !== "returned" && (
                  <div className="flex items-center gap-3 text-gray-500">
                    <Pencil
                      onClick={() => openEdit(i)}
                      className="w-4 h-4 cursor-pointer hover:text-gray-700"
                    />

                    <Trash2
                      onClick={() => {
                        setDeleteIndex(i);
                        setShowDeleteModal(true);
                      }}
                      className="w-4 h-4 cursor-pointer hover:text-red-500"
                    />
                  </div>
                )}
              </div>
            ))
          )}
        </div>
      </div>

      {showModal && (
        <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50">
          <AssetFormModal
            mode={mode}
            initialData={selectedIndex !== null ? assets[selectedIndex] : null}
            onClose={() => setShowModal(false)}
            onSubmit={handleSubmit}
          />
        </div>
      )}

      {showDeleteModal && (
        <DeleteAssetCard
          onCancel={() => setShowDeleteModal(false)}
          onDelete={confirmDelete}
        />
      )}
    </>
  );
};

export default OverviewAssets;
