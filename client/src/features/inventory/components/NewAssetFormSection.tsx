import React from "react";
import InputFeild from "../../../components/ui/InputFeild";
import CustomDropdown from "../../../components/ui/CustomDropdown";
import dropDownIcon from "../../../assets/dropDown.svg";
import selectIcon from "../../../assets/select.svg";
import type { CategoryOption, SubCategoryOption } from "../../../services/inventoryApi";
import type { AttachFormState } from "./useAttachAssets";

interface NewAssetFormSectionProps {
  formData: AttachFormState;
  categories: CategoryOption[];
  subCategories: SubCategoryOption[];
  conditions: string[];
  handleChange: (field: keyof AttachFormState, value: string) => void;
  handleCategoryChange: (name: string) => void;
  handleSubCategoryChange: (name: string) => void;
}

const NewAssetFormSection: React.FC<NewAssetFormSectionProps> = ({
  formData,
  categories,
  subCategories,
  conditions,
  handleChange,
  handleCategoryChange,
  handleSubCategoryChange,
}) => {
  const filteredSubCategories = formData.categoryId
    ? subCategories.filter((s) => s.categoryId === formData.categoryId)
    : subCategories;

  return (
    <div>
      <h3 className="text-sm font-semibold text-gray-800 mb-3">Basic Information</h3>
      <div className="grid grid-cols-2 gap-x-4 gap-y-1 mb-6 font-inter">
        <InputFeild
          label="Item Name"
          type="text"
          placeholder="eg: Logitech"
          value={formData.name}
          onChange={(e) => handleChange("name", e.target.value)}
        />
        <CustomDropdown
          label="Status"
          placeholder="Available"
          options={["Available", "Assigned", "Scrap"]}
          value={formData.status}
          onChange={(val) => handleChange("status", val)}
          dropdownIcon={dropDownIcon}
          selectedIcon={selectIcon}
        />
        <CustomDropdown
          label="Category"
          placeholder="select category"
          options={categories.map((c) => c.name).filter((n): n is string => !!n)}
          value={formData.categoryName}
          onChange={handleCategoryChange}
          dropdownIcon={dropDownIcon}
          selectedIcon={selectIcon}
        />
        <CustomDropdown
          label="Sub-Category"
          placeholder="select sub-category"
          options={filteredSubCategories.map((s) => s.name).filter((n): n is string => !!n)}
          value={formData.subCategoryName}
          onChange={handleSubCategoryChange}
          dropdownIcon={dropDownIcon}
          selectedIcon={selectIcon}
        />
        <InputFeild
          label="Serial Number"
          type="text"
          placeholder="SN12345"
          value={formData.serial}
          onChange={(e) => handleChange("serial", e.target.value)}
        />
        <CustomDropdown
          label="Condition"
          placeholder="Select condition"
          options={conditions.filter((c): c is string => !!c)}
          value={formData.condition}
          onChange={(val) => handleChange("condition", val)}
          dropdownIcon={dropDownIcon}
          selectedIcon={selectIcon}
        />
        <InputFeild
          label="Brand"
          type="text"
          placeholder=" Enter Brand "
          value={formData.brand}
          onChange={(e) => handleChange("brand", e.target.value)}
        />
        <InputFeild
          label="Model"
          type="text"
          placeholder="Enter Model Name"
          value={formData.model}
          onChange={(e) => handleChange("model", e.target.value)}
        />
      </div>
    </div>
  );
};

export default NewAssetFormSection;
