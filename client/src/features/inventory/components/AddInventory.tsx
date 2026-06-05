import React from "react";
import { ChevronRight } from "lucide-react";
import Button from "../../../components/ui/Button";
import AttachAssets from "./AttachAssets";
import AssetDeleteModal from "./AssetDeleteModal";
import { useAddInventory } from "./useAddInventory";
import { ItemPictureUpload } from "./ItemPictureUpload";
import { BasicInfoSection } from "./BasicInfoSection";
import { PurchaseDetailsSection } from "./PurchaseDetailsSection";
import { AddAssetsSection } from "./AddAssetsSection";
import { AssignmentDetailsSection } from "./AssignmentDetailsSection";

interface AddInventoryProps {
  onBack: () => void;
  mode?: "add" | "edit";
  assetId?: string;
}

const AddInventory: React.FC<AddInventoryProps> = ({
  onBack,
  mode = "add",
  assetId,
}) => {
  const {
    formData,
    setFormData,
    validationErrors,
    statuses,
    conditions,
    categories,
    subCategories,
    metaLoading,
    fileInputRef,
    dropdownRef,
    imagePreview,
    usersList,
    searchQuery,
    setSearchQuery,
    showDropdown,
    setShowDropdown,
    isAttachAssetsOpen,
    setIsAttachAssetsOpen,
    isEditAttachAsset,
    setIsEditAttachAsset,
    editAttachAssetData,
    setEditAttachAssetData,
    isDeleteModalOpen,
    setIsDeleteModalOpen,
    submitting,
    handleChange,
    handleCategoryChange,
    handleSubCategoryChange,
    handleAddAttachedAsset,
    handleEditAttachedAsset,
    handleDeleteClick,
    confirmDelete,
    handleImageChange,
    handleSubmit,
  } = useAddInventory(mode, assetId, onBack);

  const addedAssets = formData.attachedAssets || [];

  return (
    <div className="min-h-full flex flex-col">
      <div className="mb-6 flex-shrink-0">
        {mode === "add" && (
          <h1 className="text-[22px] font-semibold text-gray-900 mb-2 font-inter">
            Add Inventory
          </h1>
        )}
        <div className="flex items-center gap-2 text-sm text-gray-500 font-inter">
          <span
            className="cursor-pointer hover:text-blue-500 transition-colors"
            onClick={onBack}
          >
            Inventory
          </span>
          <ChevronRight className="w-4 h-4" />
          {mode === "edit" ? (
            <>
              <span
                className="cursor-pointer hover:text-blue-500 transition-colors"
                onClick={onBack}
              >
                {assetId}
              </span>
              <ChevronRight className="w-4 h-4" />
              <span className="text-gray-900 font-medium">Edit Item</span>
            </>
          ) : (
            <span className="text-gray-900 font-medium">Add Inventory</span>
          )}
        </div>
      </div>

      <div className="flex-1 bg-white rounded-xl shadow-sm border border-gray-200 flex flex-col overflow-hidden">
        <div className="p-6 overflow-y-auto flex-1 bg-white">
          <div className="space-y-8">
            <ItemPictureUpload
              imagePreview={imagePreview}
              fileInputRef={fileInputRef}
              handleImageChange={handleImageChange}
            />

            <BasicInfoSection
              formData={formData}
              validationErrors={validationErrors}
              statuses={statuses}
              conditions={conditions}
              categories={categories}
              subCategories={subCategories}
              metaLoading={metaLoading}
              handleChange={handleChange}
              handleCategoryChange={handleCategoryChange}
              handleSubCategoryChange={handleSubCategoryChange}
              mode={mode}
            />

            <PurchaseDetailsSection
              formData={formData}
              validationErrors={validationErrors}
              handleChange={handleChange}
            />

            <AddAssetsSection
              addedAssets={addedAssets}
              onAddAssetsClick={() => setIsAttachAssetsOpen(true)}
              onEditAttachedAsset={handleEditAttachedAsset}
              onDeleteClick={handleDeleteClick}
            />

            <div>
              <h3 className="font-semibold text-gray-800 mb-4 font-inter text-[15px]">
                Additional Notes
              </h3>
              <div>
                <textarea
                  className="w-full border border-gray-200 rounded-lg p-3 text-sm text-gray-700 outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500 resize-none"
                  rows={3}
                  placeholder="Enter any additional notes…"
                  value={formData.notes}
                  onChange={(e) => handleChange("notes", e.target.value)}
                />
                {validationErrors.notes && (
                  <p className="text-sm text-red-600 mt-1">
                    {validationErrors.notes}
                  </p>
                )}
              </div>
            </div>

            <AssignmentDetailsSection
              formData={formData}
              validationErrors={validationErrors}
              handleChange={handleChange}
              setFormData={setFormData}
              dropdownRef={dropdownRef}
              searchQuery={searchQuery}
              setSearchQuery={setSearchQuery}
              showDropdown={showDropdown}
              setShowDropdown={setShowDropdown}
              usersList={usersList}
            />
          </div>
        </div>

        <div className="p-4 border-t border-gray-200 flex flex-col gap-2 bg-white">
          <div className="flex justify-end">
            <Button
              variant="primary"
              text={submitting ? "Saving…" : "Submit"}
              onClick={handleSubmit}
              className="px-6 h-[38px]"
            />
          </div>
        </div>
      </div>

      <AttachAssets
        isOpen={isAttachAssetsOpen}
        onClose={() => {
          setIsAttachAssetsOpen(false);
          setIsEditAttachAsset(false);
          setEditAttachAssetData(null);
        }}
        onAttach={handleAddAttachedAsset}
        isEdit={isEditAttachAsset}
        editData={editAttachAssetData}
        parentPurchaseDetails={{
          vendor: formData.vendor,
          purchaseCost: formData.purchaseCost,
          purchaseDate: formData.purchaseDate,
          invoiceNo: formData.invoiceNo,
          warrantyExpiry: formData.warrantyExpiry,
          amcExpiry: formData.amcExpiry,
        }}
      />

      <AssetDeleteModal
        isOpen={isDeleteModalOpen}
        onClose={() => setIsDeleteModalOpen(false)}
        onDelete={confirmDelete}
        title="Delete added assets?"
        description="Are you sure you want to delete this added assets? This asset will not be permanently deleted, it will only be removed from the profile."
      />
    </div>
  );
};

export default AddInventory;
