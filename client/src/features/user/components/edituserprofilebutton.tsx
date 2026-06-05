import React from "react";
import { Pencil } from "lucide-react";

interface Props {
  onClick?: () => void;
}

const EditProfileButton: React.FC<Props> = ({ onClick }) => {
  return (
    <button onClick={onClick} className="flex items-center px-5 py-2 bg-[#1a56db] text-white text-[13px] font-medium rounded-lg hover:bg-blue-700 transition shadow-sm">
      <Pencil className="w-3.5 h-3.5 mr-2" strokeWidth={2} />
      Edit Profile
    </button>
  );
};

export default EditProfileButton;
