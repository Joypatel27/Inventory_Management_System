import type { AssetDistribution } from "../../../services/dashboardApi";

interface AssetDistributeProps {
  data: AssetDistribution | null;
  loading?: boolean;
}
const AssetDistribute = ({ data, loading }: AssetDistributeProps) => {
  if (loading || !data) {
    return (
      <div className="bg-white rounded-xl border border-gray-200 mt-2 h-[220px] animate-pulse" />
    );
  }
  return (
    <div className="bg-white rounded-xl border border-gray-200 mt-2">
      <div className="p-2 border-b border-gray-200">
        <h3 className="text-sm font-semibold text-gray-900 m-0">
          Assets Distribution
        </h3>
      </div>

      {/* Reduce vertical padding */}
      <div className="px-4 py-3 space-y-3">
        {/* Company assets */}
        <div>
          <div className="flex justify-between items-center mb-1">
            <span className="text-[0.80rem] text-gray-500">Company assets</span>
            <span className="text-[0.80rem] font-semibold text-gray-900">
              68%
            </span>
          </div>
          <div className="h-1.5 bg-indigo-50 rounded-full overflow-hidden">
            <div
              className={`h-full bg-sky-400 rounded-full`}
              style={{ width: `${data.percentages.available}%` }}
            ></div>
          </div>
        </div>

        {/* Client assets */}
        <div>
          <div className="flex justify-between items-center mb-1">
            <span className="text-[0.80rem] text-gray-500">Client assets</span>
            <span className="text-[0.80rem] font-semibold text-gray-900">
              {data.percentages.available}%
            </span>
          </div>
          <div className="h-1.5 bg-indigo-50 rounded-full overflow-hidden">
            <div className="h-full w-[32%] bg-indigo-600 rounded-full"></div>
          </div>
        </div>

        {/* Legend */}
        <div className="flex flex-col gap-1 pt-1">
          <div className="flex items-center justify-between text-[0.70rem]">
            <div className="flex items-center gap-2 text-gray-500">
              <div className="w-2 h-2 rounded-full bg-emerald-500"></div>
              Available
            </div>
            <span className="font-semibold text-gray-900">
              {data.breakdown.available}
            </span>
          </div>

          <div className="flex items-center justify-between text-[0.75rem]">
            <div className="flex items-center gap-2 text-gray-500">
              <div className="w-2 h-2 rounded-full bg-blue-500"></div>
              Assigned
            </div>
            <span className="font-semibold text-gray-900">
              {data.breakdown.assigned}
            </span>
          </div>

          <div className="flex items-center justify-between text-[0.75rem]">
            <div className="flex items-center gap-2 text-gray-500">
              <div className="w-2 h-2 rounded-full bg-yellow-500"></div>
              Under Repair
            </div>
            <span className="font-semibold text-gray-900">
              {data.breakdown.under_repair}
            </span>
          </div>

          <div className="flex items-center justify-between text-[0.75rem]">
            <div className="flex items-center gap-2 text-gray-500">
              <div className="w-2 h-2 rounded-full bg-red-500"></div>
              Scrap
            </div>
            <span className="font-semibold text-gray-900">
              {data.breakdown.scrap}
            </span>
          </div>

          <div className="flex items-center justify-between text-[0.75rem]">
            <div className="flex items-center gap-2 text-gray-500">
              <div className="w-2 h-2 rounded-full bg-gray-400"></div>
              Returned
            </div>
            <span className="font-semibold text-gray-900">2</span>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AssetDistribute;
