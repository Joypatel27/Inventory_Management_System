import { ChevronRight } from "lucide-react";

interface AddClientAssetBreadcrumbsProps {
  onBack: () => void;
}

const AddClientAssetBreadcrumbs = ({
  onBack,
}: AddClientAssetBreadcrumbsProps) => {
  return (
    <div className="flex items-center gap-2 text-sm text-gray-500 mb-3">
      <span
        className="cursor-pointer hover:text-gray-700"
        onClick={onBack}
      >
        Client assets
      </span>

      <ChevronRight className="w-4 h-4" />

      <span className="text-gray-800 font-medium">
        Add Client Asset
      </span>
    </div>
  );
};

export default AddClientAssetBreadcrumbs;