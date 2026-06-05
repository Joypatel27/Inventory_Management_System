import { useRef } from "react";
import { Image as ImageIcon, UploadCloud } from "lucide-react";

interface ImageUploadProps {
  profileImage: string | null;
  setProfileImage: React.Dispatch<React.SetStateAction<any>>;
  onFileSelect?: (file: File | null) => void;
}
const ImageUpload: React.FC<ImageUploadProps> = ({
  profileImage,
  setProfileImage,
  onFileSelect,
}) => {
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleImageUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];

    if (file) {
      // Pass the raw File to parent for FormData upload
      onFileSelect?.(file);

      const reader = new FileReader();

      reader.onload = (e: ProgressEvent<FileReader>) => {
        if (typeof e.target?.result === "string") {
          setProfileImage(e.target.result);
        }
      };

      reader.readAsDataURL(file);
    }
  };

  return (
    <div className="flex items-center gap-6 mb-10">
      <div className="relative w-[65px] h-[65px] bg-gray-100 rounded-md flex items-center justify-center overflow-hidden border border-gray-100 shrink-0">
        {profileImage ? (
          <img src={profileImage} className="w-full h-full object-cover" />
        ) : (
          <ImageIcon className="w-4 h-4 text-gray-400" strokeWidth={1.5} />
        )}
      </div>

      <div>
        <h3 className="text-[15px] text-[#445b7e] mb-0">Profile Picture</h3>
        <p className="text-[11px] text-gray-400 mb-3">PNG, JPG up to 5MB</p>

        <button
          onClick={() => fileInputRef.current?.click()}
          className="flex items-center gap-2 text-[#0052cc] text-[13px] font-medium hover:text-blue-800"
        >
          <UploadCloud className="w-5 h-5" />
          Upload
        </button>

        <input
          type="file"
          accept="image/png,image/jpeg,image/jpg"
          className="hidden"
          ref={fileInputRef}
          onChange={handleImageUpload}
        />
      </div>
    </div>
  );
};

export default ImageUpload;

