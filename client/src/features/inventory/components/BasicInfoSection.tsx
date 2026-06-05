import React from "react";
import InputFeild from "../../../components/ui/InputFeild";
import CustomDropdown from "../../../components/ui/CustomDropdown";
import dropDownIcon from "../../../assets/dropDown.svg";
import selectIcon from "../../../assets/select.svg";
import { type CategoryOption, type SubCategoryOption } from "../../../services/inventoryApi";
import { type FormState } from "./useAddInventory";

interface BasicInfoSectionProps {
    formData: FormState;
    validationErrors: Record<string, string>;
    statuses: string[];
    conditions: string[];
    categories: CategoryOption[];
    subCategories: SubCategoryOption[];
    metaLoading: boolean;
    handleChange: (field: keyof FormState, value: string) => void;
    handleCategoryChange: (name: string) => void;
    handleSubCategoryChange: (name: string) => void;
    mode: "add" | "edit";
}

export const BasicInfoSection: React.FC<BasicInfoSectionProps> = ({
    formData,
    validationErrors,
    statuses,
    conditions,
    categories,
    subCategories,
    metaLoading,
    handleChange,
    handleCategoryChange,
    handleSubCategoryChange,
    mode,
}) => {
    const filteredSubCategories = formData.categoryId
        ? subCategories.filter((s) => s.categoryId === formData.categoryId)
        : subCategories;

    return (
        <div>
            <h3 className="font-semibold text-gray-800 mb-4 font-inter text-[15px]">
                Basic Information
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-x-8 gap-y-3">
                <div>
                    <InputFeild
                        label="Item Name"
                        type="text"
                        placeholder="Enter item name"
                        value={formData.itemName}
                        onChange={(e) => handleChange("itemName", e.target.value)}
                        required
                    />
                    {validationErrors.itemName && (
                        <p className="text-sm text-red-600 mt-1">{validationErrors.itemName}</p>
                    )}
                </div>

                <div>
                    <CustomDropdown
                        label="Status"
                        placeholder={metaLoading ? "Loading…" : "Select status"}
                        options={statuses.filter((s): s is string => !!s)}
                        value={formData.status}
                        onChange={(val) => handleChange("status", val)}
                        dropdownIcon={dropDownIcon}
                        selectedIcon={selectIcon}
                        required
                    />
                    {validationErrors.status && (
                        <p className="text-sm text-red-600 mt-1">{validationErrors.status}</p>
                    )}
                </div>

                <div>
                    <CustomDropdown
                        label="Category"
                        placeholder={metaLoading ? "Loading…" : "Select category"}
                        options={categories.map((c) => c.name).filter((n): n is string => !!n)}
                        value={formData.categoryName}
                        onChange={handleCategoryChange}
                        dropdownIcon={dropDownIcon}
                        selectedIcon={selectIcon}
                        required={mode === "add"}
                    />
                    {validationErrors.categoryId && (
                        <p className="text-sm text-red-600 mt-1">{validationErrors.categoryId}</p>
                    )}
                </div>

                <div>
                    <CustomDropdown
                        label="Sub-Category"
                        placeholder={metaLoading ? "Loading…" : "Select sub-category"}
                        options={filteredSubCategories.map((s) => s.name).filter((n): n is string => !!n)}
                        value={formData.subCategoryName}
                        onChange={handleSubCategoryChange}
                        dropdownIcon={dropDownIcon}
                        selectedIcon={selectIcon}
                        required={mode === "add"}
                    />
                    {validationErrors.subCategoryId && (
                        <p className="text-sm text-red-600 mt-1">{validationErrors.subCategoryId}</p>
                    )}
                </div>

                <div>
                    <InputFeild
                        label="Brand"
                        type="text"
                        placeholder="Enter Brand"
                        value={formData.brand}
                        onChange={(e) => handleChange("brand", e.target.value)}
                        required
                    />
                    {validationErrors.brand && (
                        <p className="text-sm text-red-600 mt-1">{validationErrors.brand}</p>
                    )}
                </div>
                <div>
                    <InputFeild
                        label="Model"
                        type="text"
                        placeholder="Enter Model"
                        value={formData.model}
                        onChange={(e) => handleChange("model", e.target.value)}
                        required
                    />
                    {validationErrors.model && (
                        <p className="text-sm text-red-600 mt-1">{validationErrors.model}</p>
                    )}
                </div>

                <div>
                    <InputFeild
                        label="Serial No."
                        type="text"
                        placeholder="Enter serial no."
                        value={formData.serialNo}
                        onChange={(e) => handleChange("serialNo", e.target.value)}
                        required
                    />
                    {validationErrors.serialNo && (
                        <p className="text-sm text-red-600 mt-1">{validationErrors.serialNo}</p>
                    )}
                </div>

                <div>
                    <CustomDropdown
                        label="Condition"
                        placeholder={metaLoading ? "Loading…" : "Select condition"}
                        options={conditions.filter((c): c is string => !!c)}
                        value={formData.condition}
                        onChange={(val) => handleChange("condition", val)}
                        dropdownIcon={dropDownIcon}
                        selectedIcon={selectIcon}
                        required
                    />
                    {validationErrors.condition && (
                        <p className="text-sm text-red-600 mt-1">{validationErrors.condition}</p>
                    )}
                </div>
            </div>
        </div>
    );
};

export default BasicInfoSection;
