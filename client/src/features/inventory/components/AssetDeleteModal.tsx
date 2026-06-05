import React from "react";
import Button from "../../../components/ui/Button";
import deleteIcon from "../../../assets/DeleteComponent.svg";

interface AssetDeleteModalProps {
  isOpen: boolean;
  onClose: () => void;
  onDelete: () => void;
  title: string;
  description: string;
}

const AssetDeleteModal: React.FC<AssetDeleteModalProps> = ({
  isOpen,
  onClose,
  onDelete,
  title,
  description,
}) => {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40">
      <div className="bg-white w-[500px] overflow-hidden rounded-lg shadow-lg flex flex-col relative font-inter p-8 pb-6">
        {/* Content */}
        <div className="flex flex-col items-center text-center">
          <img src={deleteIcon} alt="Delete" className="w-40 h-40 mb-4" />
          <h2 className="text-xl font-bold text-gray-900 mb-2">{title}</h2>
          <p className="text-[13px] text-gray-600 mb-6 px-4">{description}</p>
        </div>

        {/* Footer */}
        <div className="flex justify-end gap-3 pt-6 border-t border-gray-100">
          <Button
            variant="outline"
            text="Cancel"
            onClick={onClose}
            className="h-10 px-6 text-sm font-medium !text-blue-600 !border-blue-600"
          />
          <Button
            variant="primary"
            text="Delete"
            onClick={onDelete}
            className="h-10 px-6 text-sm font-medium"
          />
        </div>
      </div>
    </div>
  );
};

export default AssetDeleteModal;
