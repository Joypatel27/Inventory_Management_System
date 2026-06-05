import React from "react";
import InputFeild from "../../../components/ui/InputFeild";
import type { AttachFormState } from "./useAttachAssets";

interface AttachAssetPurchaseDetailsSectionProps {
  formData: AttachFormState;
  useParentPurchase: boolean;
  handleToggleParentPurchase: () => void;
  handleChange: (field: keyof AttachFormState, value: string) => void;
}

const AttachAssetPurchaseDetailsSection: React.FC<AttachAssetPurchaseDetailsSectionProps> = ({
  formData,
  useParentPurchase,
  handleToggleParentPurchase,
  handleChange,
}) => {
  return (
    <div>
      <div className="flex items-center justify-between mb-3 font-inter">
        <h3 className="text-sm font-semibold text-gray-800 font-inter">Purchase Details</h3>
        <div className="flex items-center gap-2">
          <div
            onClick={handleToggleParentPurchase}
            className={`relative inline-block w-8 h-4 ${
              useParentPurchase ? "bg-blue-600" : "bg-gray-200"
            } rounded-full cursor-pointer transition-colors`}
          >
            <div
              className={`absolute top-0.5 w-3 h-3 bg-white rounded-full shadow-sm transition-all ${
                useParentPurchase ? "left-4.5" : "left-0.5"
              }`}
            ></div>
          </div>
          <span className="text-xs font-semibold text-gray-700 font-inter">
            Use same purchase details as asset
          </span>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-x-4 gap-y-1 font-inter">
        <InputFeild
          label="Vendor"
          type="text"
          placeholder="Place"
          value={formData.vendor}
          onChange={(e) => handleChange("vendor", e.target.value)}
        />
        <InputFeild
          label="Purchase Cost"
          type="text"
          placeholder="Enter purchase cost"
          value={formData.purchaseCost}
          onChange={(e) => handleChange("purchaseCost", e.target.value)}
        />
        <InputFeild
          label="Purchase Date"
          type="date"
          placeholder="Pick a date"
          value={formData.purchaseDate}
          onChange={(e) => handleChange("purchaseDate", e.target.value)}
        />
        <InputFeild
          label="Invoice Number"
          type="text"
          placeholder="Enter Model"
          value={formData.invoiceNo}
          onChange={(e) => handleChange("invoiceNo", e.target.value)}
        />
        <InputFeild
          label="Warranty Expiry"
          type="date"
          placeholder="Pick a date"
          value={formData.warrantyExpiry}
          onChange={(e) => handleChange("warrantyExpiry", e.target.value)}
        />
        <InputFeild
          label="AMC Expiry"
          type="date"
          placeholder="Pick a date"
          value={formData.amcExpiry}
          onChange={(e) => handleChange("amcExpiry", e.target.value)}
        />
      </div>
    </div>
  );
};

export default AttachAssetPurchaseDetailsSection;
