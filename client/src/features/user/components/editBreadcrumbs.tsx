import { ChevronRight } from "lucide-react";

interface EditBreadcrumbsProps {
  onBack: () => void;
}
const EditBreadcrumbs = ({ onBack }: EditBreadcrumbsProps) => {
  return (
    <div className="flex items-center text-[13px] text-gray-500 mb-6">
      <span onClick={onBack} className="hover:text-gray-700 cursor-pointer">
        User
      </span>
      <ChevronRight className="w-4 h-4 mx-2" />
      <span className="font-medium text-gray-900">Edit User</span>
    </div>
  );
};

export default EditBreadcrumbs;
