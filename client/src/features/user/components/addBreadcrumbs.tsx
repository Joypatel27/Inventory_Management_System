import { ChevronRight } from "lucide-react";

interface AddBreadcrumbsProps {
  onBack: () => void;
}
const AddBreadcrumbs = ({ onBack }: AddBreadcrumbsProps) => {
  return (
    <div className="flex items-center text-[13px] text-gray-500 mb-6">
      <span
        onClick={onBack}
        className="hover:text-gray-700 cursor-pointer"
      >
        User
      </span>
      <ChevronRight className="w-4 h-4 mx-2" />
      <span className="font-medium text-gray-900">Add User</span>
    </div>
  );
};
export default AddBreadcrumbs;