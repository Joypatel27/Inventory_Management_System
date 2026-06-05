import { useState } from "react";
import { X } from "lucide-react";
import assetUploadImg from "../../../assets/assetupload.png";
import Button from "../../../components/ui/Button";

interface AddAttachmentMenuProps {
  onClose: () => void;
  onAdd: (files: File[]) => void;
}

const AddAttachmentMenu = ({ onClose, onAdd }: AddAttachmentMenuProps) => {
  const [files, setFiles] = useState<File[]>([]);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const selectedFiles = Array.from(e.target.files || []);
    if (selectedFiles.length > 0) {
      setFiles((prev) => [...prev, ...selectedFiles]);
    }
  };

  const handleSubmit = () => {
    if (files.length === 0) return;
    onAdd(files);
  };

  return (
    <div className="w-full max-w-[640px] bg-white rounded-xl shadow-lg font-sans">
      <div className="px-4 py-2 border-b border-gray-100">
        <div className="flex justify-between items-center mb-0">
          <h2 className="text-[16px] font-semibold text-gray-900">
            Add attachments
          </h2>
          <Button onClick={onClose}>
            <X size={18} />
          </Button>
        </div>
        <p className="text-[12px] text-gray-500">
          Add attachments for this asset.
        </p>
      </div>

      <div className="px-6 py-2 flex flex-col gap-0">
        <label className="text-[13px] font-medium text-gray-900">
          Attachments
        </label>
        <label className="mt-2 border-2 border-dashed border-gray-300 rounded-lg p-6 flex flex-col items-center justify-center text-center cursor-pointer hover:bg-gray-50 transition">
          <input
            type="file"
            multiple
            className="hidden"
            onChange={handleFileChange}
          />

          <img
            src={assetUploadImg}
            alt="upload"
            className="w-[65px] h-[64px] mb-3 object-contain"
          />

          <p className="text-sm font-medium text-gray-600">
            Click to upload or drag and drop
          </p>

          <p className="text-xs text-gray-400 mt-1">
            You can upload up to 5 files(max. 10MB)
          </p>

          {files.length > 0 && (
            <div
              className="mt-3 space-y-1 w-full max-w-[400px] mx-auto text-left"
              onClick={(e) => e.stopPropagation()}
            >
              {files.map((f, idx) => (
                <div
                  key={idx}
                  className="flex justify-between items-center text-xs text-blue-600 bg-blue-50/50 px-3 py-2 rounded-lg border border-blue-100"
                >
                  <span className="truncate max-w-[280px] font-medium">
                    {f.name}
                  </span>
                  <Button
                    onClick={(e) => {
                      e.preventDefault();
                      setFiles((prev) => prev.filter((_, i) => i !== idx));
                    }}
                    className="text-red-500 hover:text-red-700 font-bold ml-2 transition-colors"
                  >
                    Remove
                  </Button>
                </div>
              ))}
            </div>
          )}
        </label>
      </div>

      <div className="px-6 py-4 border-t flex justify-end gap-3">
        <Button onclick={onClose} variant="outline" text="Cancel" />

        <Button
          onclick={handleSubmit}
          disabled={files.length === 0}
          text="Add attachment"
        />
      </div>
    </div>
  );
};

export default AddAttachmentMenu;
