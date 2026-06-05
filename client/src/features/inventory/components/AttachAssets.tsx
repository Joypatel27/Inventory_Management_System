import React from "react";
import { X } from "lucide-react";
import Button from "../../../components/ui/Button";
import { useAttachAssets } from "./useAttachAssets";
import ExistingAssetSearchSection from "./ExistingAssetSearchSection";
import NewAssetFormSection from "./NewAssetFormSection";
import AttachAssetPurchaseDetailsSection from "./AttachAssetPurchaseDetailsSection";

interface AttachAssetsProps {
  isOpen: boolean;
  onClose: () => void;
  onAttach?: (asset: any) => void;
  isEdit?: boolean;
  editData?: any;
  parentPurchaseDetails?: {
    vendor: string;
    purchaseCost: string;
    purchaseDate: string;
    invoiceNo: string;
    warrantyExpiry: string;
    amcExpiry: string;
  };
}

const AttachAssets: React.FC<AttachAssetsProps> = ({
  isOpen,
  onClose,
  onAttach,
  isEdit = false,
  editData,
  parentPurchaseDetails,
}) => {
  const {
    categories,
    subCategories,
    conditions,
    useParentPurchase,
    searchQuery,
    searchResults,
    isSearching,
    showSearchResults,
    setShowSearchResults,
    selectedExistingAsset,
    searchRef,
    validationError,
    formData,
    handleSearchChange,
    handleSelectExistingAsset,
    handleClearSelection,
    handleChange,
    handleCategoryChange,
    handleSubCategoryChange,
    handleToggleParentPurchase,
    handleAdd,
  } = useAttachAssets(isOpen, onClose, onAttach, isEdit, editData, parentPurchaseDetails);

  if (!isOpen) return null;

  const modalTitle = isEdit ? "Edit attach assets" : "Add assets";
  const modalSubtitle = isEdit
    ? "Edit your assets details below."
    : "Add your assets details below.";
  const submitButtonText = isEdit ? "Save" : "Add";

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40">
      <div className="bg-white w-[600px] max-h-[90vh] overflow-hidden rounded-lg shadow-lg flex flex-col relative font-inter">
        <div className="p-4 border-b border-gray-200">
          <div className="flex justify-between items-center">
            <div>
              <h2 className="text-lg font-semibold text-gray-900">{modalTitle}</h2>
              <p className="text-xs text-gray-500">{modalSubtitle}</p>
            </div>
            <button onClick={onClose} className="text-gray-400 hover:text-gray-600">
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        <div className="p-4 overflow-y-auto flex-1">
          <ExistingAssetSearchSection
            searchQuery={searchQuery}
            searchResults={searchResults}
            isSearching={isSearching}
            showSearchResults={showSearchResults}
            setShowSearchResults={setShowSearchResults}
            selectedExistingAsset={selectedExistingAsset}
            searchRef={searchRef}
            handleSearchChange={handleSearchChange}
            handleSelectExistingAsset={handleSelectExistingAsset}
            handleClearSelection={handleClearSelection}
          />

          <div className="flex items-center gap-4 my-6">
            <div className="h-px bg-gray-200 flex-1"></div>
            <span className="text-[11px] text-gray-400 font-semibold tracking-wider">OR CREATE NEW</span>
            <div className="h-px bg-gray-200 flex-1"></div>
          </div>

          <NewAssetFormSection
            formData={formData}
            categories={categories}
            subCategories={subCategories}
            conditions={conditions}
            handleChange={handleChange}
            handleCategoryChange={handleCategoryChange}
            handleSubCategoryChange={handleSubCategoryChange}
          />

          <AttachAssetPurchaseDetailsSection
            formData={formData}
            useParentPurchase={useParentPurchase}
            handleToggleParentPurchase={handleToggleParentPurchase}
            handleChange={handleChange}
          />

          {validationError && (
            <div className="mt-4 p-3 bg-red-50 border border-red-200 rounded-lg">
              <p className="text-sm text-red-600">{validationError}</p>
            </div>
          )}
        </div>

        <div className="p-4 border-t border-gray-200 flex justify-end gap-3">
          <Button variant="outline" text="Cancel" onClick={onClose} className="h-9 px-4 text-sm" />
          <Button variant="primary" text={submitButtonText} onClick={handleAdd} className="h-9 px-6 text-sm" />
        </div>
      </div>
    </div>
  );
};

export default AttachAssets;
