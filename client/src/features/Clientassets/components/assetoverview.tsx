import { useState } from "react";
import { useDispatch } from "react-redux";
import type { AppDispatch } from "../../../app/store";
import { ChevronRight, Image, Pencil } from "lucide-react";
import Button from "../../../components/ui/Button";

import AssetInfo from "./assetinfo";
import AssignmentDetails from "./assignmentdetails";
import OverviewAssets from "./overviewassets";
import Attachments from "./attachments";
import EditAssetForm from "./editAssetForm";
import { updateClientAssetThunk, fetchClientAssetByIdThunk, setSelectedAsset } from "../clientAssetsSlice";
import { showToast } from "../../../components/ui/Toast";

const AssetOverview = ({ asset, onBack }: any) => {
  const dispatch = useDispatch<AppDispatch>();
  const [activeTab, setActiveTab] = useState("Overview");
  const [showEditForm, setShowEditForm] = useState(false);

  return (
    <div className="w-full min-h-screen">
      {!showEditForm && (
        <div className="flex items-center text-[13px] mb-4">
          <span onClick={onBack} className="text-gray-500 cursor-pointer">
            Client Asset
          </span>

          <ChevronRight className="w-3.5 h-3.5 mx-2 text-gray-400" />

          <span className="font-semibold text-gray-800">
            {asset.display_id || asset.client_asset_id}
          </span>
        </div>
      )}

      {showEditForm ? (
        <EditAssetForm
          asset={asset}
          onBack={() => setShowEditForm(false)}
          onUpdate={async (formData: any) => {
            try {
              await dispatch(updateClientAssetThunk({
                id: asset.client_asset_id,
                formData: formData
              })).unwrap();
              // Refetch and update selectedAsset in Redux to refresh layout details immediately
              const fullAsset = await dispatch(fetchClientAssetByIdThunk(asset.client_asset_id)).unwrap();
              dispatch(setSelectedAsset(fullAsset));
              
              showToast({ message: "Client asset updated successfully.", type: "success" });
              setShowEditForm(false);
            } catch (err) {
              console.error("Update failed:", err);
              showToast({ message: "Failed to update client asset.", type: "error" });
            }
          }}
        />
      ) : (
        <>
          <div className="bg-white rounded-xl p-3 mb-4 shadow-sm flex justify-between items-center">
            <div className="flex items-center gap-3">
              <div className="w-[70px] h-[70px] bg-gray-100 rounded-lg flex items-center justify-center border overflow-hidden">
                {(() => {
                  let imgSrc = "";
                  if (asset.primary_image?.file_path || asset.primary_image?.filePath) {
                    const pathRaw = (asset.primary_image.file_path || asset.primary_image.filePath).replace(/\\/g, "/");
                    if (pathRaw.startsWith("http://") || pathRaw.startsWith("https://")) {
                      imgSrc = pathRaw;
                    } else {
                      const baseUrl = import.meta.env.VITE_BASE_URL || "";
                      const trimmedBase = baseUrl.endsWith("/") ? baseUrl.slice(0, -1) : baseUrl;
                      const filePath = pathRaw.startsWith("/") ? pathRaw : `/${pathRaw}`;
                      imgSrc = `${trimmedBase}${filePath}`;
                    }
                  }
                  return imgSrc ? (
                    <img
                      src={imgSrc}
                      alt={asset.asset_name}
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <Image className="w-4 h-4 text-gray-400" />
                  );
                })()}
              </div>
              <div>
                <h1 className="text-[15px] font-semibold text-gray-800">
                  {asset.asset_name || "—"}
                </h1>

                <p className="text-[12px] text-gray-500 mb-1">
                  {asset.display_id || asset.client_asset_id}
                </p>

                <span className={`px-2 py-0.5 text-[11px] rounded ${
                  asset.status === "Assigned"
                    ? "bg-blue-50 text-blue-600"
                    : "bg-gray-50 text-gray-600"
                }`}>
                  {asset.status || "—"}
                </span>
              </div>
            </div>
            {asset.status?.toLowerCase() !== "returned" && (
              <Button
                text="Edit Item"
                icon={<Pencil className="w-4 h-4" />}
                onClick={() => setShowEditForm(true)}
                className="px-5 py-2.5 text-sm rounded-xl flex items-center gap-2 bg-blue-600 hover:bg-blue-700 text-white"
              />
            )}
          </div>

          {/* MAIN CARD */}
          <div className="bg-white border border-gray-200 rounded-xl shadow-sm">
            {/* TAB */}
            <div className="flex gap-6 border-b px-4 pt-4">
              <button
                onClick={() => setActiveTab("Overview")}
                className={`pb-2 text-[13px] ${
                  activeTab === "Overview"
                    ? "text-blue-600 border-b-2 border-blue-600"
                    : "text-gray-500"
                }`}
              >
                Overview
              </button>
            </div>

            {/* CONTENT */}
            <div className="p-4 grid grid-cols-1 lg:grid-cols-2 gap-4">
              <div className="flex flex-col gap-4">
                <AssetInfo asset={asset} />
                <OverviewAssets asset={asset} />
              </div>

              <div className="flex flex-col gap-4">
                <AssignmentDetails asset={asset} />
                <Attachments asset={asset} />
              </div>
            </div>
          </div>
        </>
      )}
    </div>
  );
};

export default AssetOverview;
