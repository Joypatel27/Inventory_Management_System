import { CircleUserRound } from "lucide-react";

const formatDate = (dateStr: string | null | undefined) => {
  if (!dateStr) return "—";
  try {
    const d = new Date(dateStr);
    if (isNaN(d.getTime())) return dateStr;
    const day = String(d.getDate()).padStart(2, "0");
    const months = [
      "Jan",
      "Feb",
      "Mar",
      "Apr",
      "May",
      "Jun",
      "Jul",
      "Aug",
      "Sep",
      "Oct",
      "Nov",
      "Dec",
    ];
    const month = months[d.getMonth()];
    const year = d.getFullYear();
    return `${day}-${month}-${year}`;
  } catch (e) {
    return dateStr;
  }
};

const AssetInfo = ({ asset }: any) => {
  if (!asset) return null;

  return (
    <div className="bg-white border border-gray-200 rounded-xl shadow-sm">
      <div className="flex items-center gap-2 p-3 border-b border-gray-100">
        <CircleUserRound className="w-4 h-4 text-blue-500" />
        <h2 className="text-[14px] font-semibold text-gray-800">
          Basic Information
        </h2>
      </div>

      <div className="p-4 text-[13px] text-gray-600 space-y-2">
        <div className="grid grid-cols-[160px_1fr]">
          <span>Brand</span>
          <span>: {asset.brand || "—"}</span>
        </div>

        <div className="grid grid-cols-[160px_1fr]">
          <span>Model</span>
          <span>: {asset.model || "—"}</span>
        </div>

        <div className="grid grid-cols-[160px_1fr]">
          <span>Serial No</span>
          <span>: {asset.serial_no || "—"}</span>
        </div>

        <div className="grid grid-cols-[160px_1fr]">
          <span>Category</span>
          <span>: {asset.category_name || "—"}</span>
        </div>

        <div className="grid grid-cols-[160px_1fr]">
          <span>Sub-Category</span>
          <span>: {asset.sub_category_name || "—"}</span>
        </div>

        <div className="grid grid-cols-[160px_1fr]">
          <span>Client / Project Name</span>
          <span>: {asset.client_name || "—"}</span>
        </div>

        <div className="grid grid-cols-[160px_1fr]">
          <span>Client POC</span>
          <span>: {asset.client_poc || "—"}</span>
        </div>

        <div className="grid grid-cols-[160px_1fr]">
          <span>Sales POC</span>
          <span>: {asset.sales_poc || "—"}</span>
        </div>

        <div className="grid grid-cols-[160px_1fr]">
          <span>Assigned Date</span>
          <span>: {formatDate(asset.assigned_date)}</span>
        </div>

        <div className="grid grid-cols-[160px_1fr]">
          <span>Condition</span>
          <span>: {asset.asset_condition || "—"}</span>
        </div>
      </div>
    </div>
  );
};

export default AssetInfo;
