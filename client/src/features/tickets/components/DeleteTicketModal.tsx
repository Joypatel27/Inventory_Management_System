import React from "react";
import Button from "../../../components/ui/Button";
import DeleteComponent from "../../../assets/DeleteComponent.svg";

interface Props {
  isOpen: boolean;
  onClose: () => void;
  onConfirm: () => void;
  title?: string;
  message?: React.ReactNode;
}

const DeleteTicketModal: React.FC<Props> = ({
  isOpen,
  onClose,
  onConfirm,
  title = "Delete ticket?",
  message = (
    <>
      Are you sure you want to delete this ticket?
      <br />
      This change will be applied to your profile.
    </>
  ),
}) => {
  if (!isOpen) return null;

  return (
    <div
      className={`fixed inset-0 z-50 flex items-center justify-center transition-all duration-300 ${isOpen ? "bg-black/40 opacity-100" : "opacity-0 pointer-events-none"}`}
    >
      <div
        className={`bg-white w-[480px] rounded-[12px] shadow-2xl flex flex-col overflow-hidden transform transition-all duration-300 ${isOpen ? "scale-100 opacity-100 translate-y-0" : "scale-95 opacity-0 translate-y-4"}`}
      >
        <div className="px-8 pt-10 pb-8 flex flex-col items-center text-center">
          <div className="flex items-center justify-center mb-6 relative">
            <img
              src={DeleteComponent}
              alt="Delete"
              className="w-[180px] h-auto object-contain"
            />
          </div>

          <h2 className="text-[22px] font-bold text-slate-900 mb-3 tracking-tight">
            {title}
          </h2>
          <p className="text-[13px] text-slate-600 leading-relaxed max-w-[340px]">
            {message}
          </p>
        </div>

        <div className="flex justify-end gap-3 px-6 py-4 bg-white border-t border-gray-200">
          <Button
            className="px-6 w-[70px] h-[33px] rounded-[8px] text-sm font-medium !border !border-[#0066FF] !text-[#0066FF] hover:bg-blue-50 bg-white"
            variant="outline"
            onClick={onClose}
            text="Cancel"
          />
          <Button
            className="px-6  w-[70px] h-[33px] rounded-[8px] text-sm font-medium !bg-[#0066FF] hover:!bg-[#0052cc] text-white"
            onClick={onConfirm}
            text="Delete"
          />
        </div>
      </div>
    </div>
  );
};

export default DeleteTicketModal;
