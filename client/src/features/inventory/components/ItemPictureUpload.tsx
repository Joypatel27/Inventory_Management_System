import React from "react";
import { Pencil } from "lucide-react";
import laptopPlaceholder from "../../../assets/asset1.jpg";

interface ItemPictureUploadProps {
    imagePreview: string | null;
    fileInputRef: React.RefObject<HTMLInputElement | null>;
    handleImageChange: (e: React.ChangeEvent<HTMLInputElement>) => void;
}

export const ItemPictureUpload: React.FC<ItemPictureUploadProps> = ({
    imagePreview,
    fileInputRef,
    handleImageChange,
}) => {
    return (
        <div>
            <label className="block text-sm font-medium text-gray-900 mb-2 font-inter">
                Item Picture<span className="text-red-500">*</span>
            </label>
            <div className="relative w-[100px] h-[100px] border border-gray-200 rounded-lg overflow-hidden flex items-center justify-center bg-gray-50">
                <img
                    src={imagePreview || laptopPlaceholder}
                    alt="Item"
                    className="w-full h-full object-cover"
                />
                <button
                    type="button"
                    onClick={() => fileInputRef.current?.click()}
                    className="absolute bottom-1 right-1 bg-white border border-gray-200 p-1.5 rounded-full shadow-sm hover:bg-gray-50"
                >
                    <Pencil className="w-3 h-3 text-gray-500" />
                </button>
                <input
                    type="file"
                    ref={fileInputRef}
                    onChange={handleImageChange}
                    accept="image/*"
                    className="hidden"
                />
            </div>
        </div>
    );
};

export default ItemPictureUpload;
