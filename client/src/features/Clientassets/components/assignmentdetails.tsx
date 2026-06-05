import { SquareCheckBig, Repeat } from "lucide-react";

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

const AssignmentDetails = ({ asset }: any) => {
  if (!asset) return null;

  return (
    <div className="bg-white border border-gray-200 rounded-xl shadow-sm">
      <div className="flex items-center justify-between p-3 border-b border-gray-100">
        <div className="flex items-center gap-2">
          <SquareCheckBig className="w-4 h-4 text-blue-500" />
          <h2 className="text-[14px] font-semibold text-gray-800">
            Assignment Details
          </h2>
        </div>

        <button className="bg-blue-600 text-white p-1 rounded">
          <Repeat className="w-4 h-4" />
        </button>
      </div>

      <div className="p-4 text-[13px] text-gray-600 space-y-2">
        <div className="grid grid-cols-[160px_1fr]">
          <span>Assigned To</span>
          <span>: {asset.assigned_to_user_name || "—"}</span>
        </div>

        <div className="grid grid-cols-[160px_1fr]">
          <span>Employee ID</span>
          <span>: {asset.assigned_to_user_id || "—"}</span>
        </div>

        <div className="grid grid-cols-[160px_1fr]">
          <span>Department</span>
          <span>: {asset.department_name || "—"}</span>
        </div>

        <div className="grid grid-cols-[160px_1fr]">
          <span>Assigned Date</span>
          <span>: {formatDate(asset.assigned_date)}</span>
        </div>

        <div className="grid grid-cols-[160px_1fr]">
          <span>Expected Return Date</span>
          <span>: {formatDate(asset.expected_return_date)}</span>
        </div>

        <div className="grid grid-cols-[160px_1fr]">
          <span>Actual Return Date</span>
          <span>: {formatDate(asset.return_date)}</span>
        </div>

        <div className="grid grid-cols-[160px_1fr]">
          <span>Office No.</span>
          <span>
            :{" "}
            {asset.location !== undefined && asset.location !== null
              ? asset.location
              : "—"}
          </span>
        </div>

        <div className="grid grid-cols-[160px_1fr]">
          <span>Table No</span>
          <span>: {asset.table_location || "—"}</span>
        </div>
      </div>
    </div>
  );
};

export default AssignmentDetails;
