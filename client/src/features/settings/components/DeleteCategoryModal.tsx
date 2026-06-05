import React from "react";
import Button from "../../../components/ui/Button";
import DeleteComponent from "../../../assets/DeleteComponent.svg";

interface Props {
  isOpen: boolean;
  title?: string;
  message?: React.ReactNode;
  isDeleting?: boolean;
  onClose: () => void;
  onConfirm: () => void;
}

const DeleteCategoryModal: React.FC<Props> = ({
  isOpen,
  title = "Delete Sub - Category?",
  message = (
    <>
      Are you sure you want to delete this category?
      <br />
      This change will be applied to your profile.
    </>
  ),
  isDeleting = false,
  onClose,
  onConfirm,
}) => {
  if (!isOpen) return null;

  return (
    <div
      className={`fixed inset-0 z-50 flex items-center justify-center transition-all duration-300 ${
        isOpen ? "bg-black/40 opacity-100" : "pointer-events-none opacity-0"
      }`}
    >
      <div
        className={`flex w-[480px] flex-col overflow-hidden rounded-[12px] bg-white shadow-2xl transition-all duration-300 ${
          isOpen
            ? "translate-y-0 scale-100 opacity-100"
            : "translate-y-4 scale-95 opacity-0"
        }`}
      >
        <div className="flex flex-col items-center px-8 pb-8 pt-10 text-center">
          <div className="relative mb-6 flex items-center justify-center">
            <img
              src={DeleteComponent}
              alt="Delete"
              className="h-auto w-[180px] object-contain"
            />
          </div>

          <h2 className="mb-3 text-[22px] font-bold tracking-tight text-slate-900">
            {title}
          </h2>

          <p className="max-w-[340px] text-[13px] leading-relaxed text-slate-600">
            {message}
          </p>
        </div>

        <div className="flex justify-end gap-3 border-t border-gray-200 bg-white px-6 py-4">
          <Button
            className="h-[33px] w-[70px] rounded-[8px] bg-white px-6 text-sm font-medium !border !border-[#0066FF] !text-[#0066FF] hover:bg-blue-50"
            variant="outline"
            onClick={onClose}
            text="Cancel"
            disabled={isDeleting}
          />

          <Button
            className="h-[33px] w-[70px] rounded-[8px] px-6 text-sm font-medium !bg-[#0066FF] text-white hover:!bg-[#0052cc]"
            onClick={onConfirm}
            text={isDeleting ? "..." : "Delete"}
            disabled={isDeleting}
          />
        </div>
      </div>
    </div>
  );
};

export default DeleteCategoryModal;
