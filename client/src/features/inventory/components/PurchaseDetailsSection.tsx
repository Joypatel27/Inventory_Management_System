import React from "react";
import InputFeild from "../../../components/ui/InputFeild";
import { type FormState } from "./useAddInventory";

interface PurchaseDetailsSectionProps {
    formData: FormState;
    validationErrors: Record<string, string>;
    handleChange: (field: keyof FormState, value: string) => void;
}

export const PurchaseDetailsSection: React.FC<PurchaseDetailsSectionProps> = ({
    formData,
    validationErrors,
    handleChange,
}) => {
    return (
        <div>
            <h3 className="font-semibold text-gray-800 mb-4 font-inter text-[15px]">
                Purchase Details
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-x-8 gap-y-3">
                <div>
                    <InputFeild
                        label="Vendor"
                        type="text"
                        placeholder="Place"
                        value={formData.vendor}
                        onChange={(e) => handleChange("vendor", e.target.value)}
                        required
                    />
                    {validationErrors.vendor && (
                        <p className="text-sm text-red-600 mt-1">{validationErrors.vendor}</p>
                    )}
                </div>
                <div>
                    <InputFeild
                        label="Purchase Cost"
                        type="text"
                        placeholder="Enter purchase cost"
                        value={formData.purchaseCost}
                        onChange={(e) => handleChange("purchaseCost", e.target.value)}
                        required
                    />
                    {validationErrors.purchaseCost && (
                        <p className="text-sm text-red-600 mt-1">{validationErrors.purchaseCost}</p>
                    )}
                </div>

                <div>
                    <InputFeild
                        label="Purchase Date"
                        type="date"
                        placeholder="Pick a date"
                        value={formData.purchaseDate}
                        onChange={(e) => handleChange("purchaseDate", e.target.value)}
                        required
                    />
                    {validationErrors.purchaseDate && (
                        <p className="text-sm text-red-600 mt-1">{validationErrors.purchaseDate}</p>
                    )}
                </div>
                <div>
                    <InputFeild
                        label="Invoice Number"
                        type="text"
                        placeholder="Enter invoice"
                        value={formData.invoiceNo}
                        onChange={(e) => handleChange("invoiceNo", e.target.value)}
                        required
                    />
                    {validationErrors.invoiceNo && (
                        <p className="text-sm text-red-600 mt-1">{validationErrors.invoiceNo}</p>
                    )}
                </div>

                <div>
                    <InputFeild
                        label="Warranty Expiry"
                        type="date"
                        placeholder="Pick a date"
                        value={formData.warrantyExpiry}
                        onChange={(e) => handleChange("warrantyExpiry", e.target.value)}
                        required
                    />
                    {validationErrors.warrantyExpiry && (
                        <p className="text-sm text-red-600 mt-1">{validationErrors.warrantyExpiry}</p>
                    )}
                </div>
                <div>
                    <InputFeild
                        label="AMC Expiry"
                        type="date"
                        placeholder="Pick a date"
                        value={formData.amcExpiry}
                        onChange={(e) => handleChange("amcExpiry", e.target.value)}
                        required
                    />
                    {validationErrors.amcExpiry && (
                        <p className="text-sm text-red-600 mt-1">{validationErrors.amcExpiry}</p>
                    )}
                </div>
            </div>
        </div>
    );
};

export default PurchaseDetailsSection;
