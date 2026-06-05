import React from "react";
import { MoreVertical, Box, Sparkles } from "lucide-react";
import { Dropdown, DropdownItem } from "flowbite-react";
import Button from "../../../components/ui/Button";
import { type InventoryItem } from "../inventorySlice";

interface AddAssetsSectionProps {
  addedAssets: InventoryItem["attachedAssets"];
  onAddAssetsClick: () => void;
  onEditAttachedAsset: (asset: any) => void;
  onDeleteClick: (id: string) => void;
}

export const AddAssetsSection: React.FC<AddAssetsSectionProps> = ({
  addedAssets = [],
  onAddAssetsClick,
  onEditAttachedAsset,
  onDeleteClick,
}) => {
  return (
    <div>
      <div className="flex items-center justify-between mb-4">
        <h3 className="font-semibold text-gray-800 font-inter text-[15px]">
          Add Assets
        </h3>
        <Button
          variant="primary"
          className="!h-[32px] !px-4 !text-sm !rounded-md"
          text="+ Add Assets"
          onClick={onAddAssetsClick}
        />
      </div>

      <div className="border border-gray-200 rounded-xl overflow-hidden">
        <div className="bg-[#eff6ff] grid grid-cols-4 px-4 py-3 text-xs font-semibold text-gray-600 border-b border-gray-200 font-inter">
          <div>Item Name</div>
          <div>Serial Number</div>
          <div>Attached Date</div>
          <div>Status</div>
        </div>

        {addedAssets && addedAssets.length > 0 ? (
          <div className="bg-[#f8fafc]">
            {addedAssets.map((asset) => (
              <div
                key={asset.id}
                className="flex items-center justify-between px-4 py-3 border-b border-gray-200 text-sm font-inter text-gray-700 bg-white"
              >
                <div className="w-1/4">{asset.name}</div>
                <div className="w-1/4">{asset.serial}</div>
                <div className="w-1/4">{asset.date}</div>
                <div className="w-1/4 flex justify-between items-center">
                  <span
                    className={`inline-flex items-center px-2 py-0.5 text-[11px] font-semibold rounded-[4px] ${asset.status === "Assigned" ? "bg-blue-100 text-blue-600" : "bg-green-100 text-green-600"}`}
                  >
                    <span
                      className={`w-1 h-1 rounded-full mr-1.5 ${asset.status === "Assigned" ? "bg-blue-600" : "bg-green-600"}`}
                    ></span>
                    {asset.status}
                  </span>
                  <div onClick={(e) => e.stopPropagation()}>
                    <Dropdown
                      arrowIcon={false}
                      inline
                      label={
                        <MoreVertical className="w-5 h-5 text-gray-500 hover:text-gray-700 cursor-pointer" />
                      }
                    >
                      <DropdownItem
                        onClick={() => onEditAttachedAsset(asset)}
                        className="px-4 py-2 text-gray-800 hover:bg-gray-100"
                      >
                        Edit
                      </DropdownItem>
                      <DropdownItem
                        onClick={() => onDeleteClick(asset.id)}
                        className="px-4 py-2 text-red-600 hover:bg-gray-100"
                      >
                        Delete
                      </DropdownItem>
                    </Dropdown>
                  </div>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="h-56 flex items-center justify-center bg-white relative overflow-hidden">
            <div className="relative flex items-center justify-center z-10 w-full h-full">
              <div className="absolute w-[320px] h-[320px] rounded-full border border-gray-50 bg-transparent"></div>
              <div className="absolute w-[240px] h-[240px] rounded-full border border-gray-100 bg-transparent"></div>
              <div className="absolute w-[160px] h-[160px] rounded-full border border-gray-100 bg-transparent"></div>
              <div className="absolute w-[80px] h-[80px] rounded-full bg-blue-50/50"></div>
              <div className="relative z-20 w-12 h-12 bg-blue-600 rounded-xl shadow-md flex items-center justify-center text-white">
                <Box className="w-6 h-6" />
                <Sparkles className="absolute -top-4 -left-3 w-3 h-3 text-blue-500" />
                <Sparkles className="absolute top-1/2 -right-4 w-2 h-2 text-blue-400" />
                <Sparkles className="absolute -bottom-3 left-1/2 w-3 h-3 text-blue-400" />
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default AddAssetsSection;