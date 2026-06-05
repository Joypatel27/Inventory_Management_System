import { ChevronRight } from "lucide-react";

interface Props {
  assetId: string;
  onBack: () => void;
  onOverview: () => void;
}

const EditClientAssetBreadcrumbs = ({
  assetId,
  onBack,
  onOverview,
}: Props) => {
  return (
    <div className="flex items-center gap-2 text-sm text-gray-500 mb-3">

      <span
        className="cursor-pointer hover:text-gray-700"
        onClick={onBack}
      >
        Client Asset
      </span>

      <ChevronRight className="w-4 h-4" />

      <span
        className="cursor-pointer hover:text-gray-700 text-gray-600"
        onClick={onOverview}
      >
        {assetId}
      </span>

      <ChevronRight className="w-4 h-4" />

      <span className="text-gray-800 font-medium">
        Edit item
      </span>
    </div>
  );
};

export default EditClientAssetBreadcrumbs;