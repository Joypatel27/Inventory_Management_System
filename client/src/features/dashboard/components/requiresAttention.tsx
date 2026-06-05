// import React from 'react';
import { TicketSlash, TimerReset, Wrench, ChevronRight } from "lucide-react";

import type { RequiresAttention as RequiresAttentionType } from "../../../services/dashboardApi";

interface RequiresAttentionProps {
  data: RequiresAttentionType | null;
  loading?: boolean;
}

const RequiresAttention = ({ data, loading }: RequiresAttentionProps) => {
  if (loading || !data) {
    return (
      <div className="bg-white rounded-xl border border-gray-200 h-full animate-pulse" />
    );
  }
  return (
    <div className="bg-white rounded-xl border border-gray-200 h-full">
      <div className="px-5 py-2 border-b border-gray-200">
        <h3 className="text-[1.1rem] font-semibold text-gray-900 m-0">
          Requires Attention
        </h3>
      </div>
      <div className="p-5 flex flex-col gap-4">
        {/* Item 1 */}
        <div className="flex items-center justify-between p-2  border border-gray-100 rounded-lg border-l-[5px] border-l-red-500 bg-gray-50 hover:bg-gray-100 transition-colors cursor-pointer shadow-sm">
          <div className="flex items-center gap-2">
            <TicketSlash className="w-4 h-5 text-gray-400" strokeWidth={2} />
            <span className="text-[0.90rem] text-gray-800">
              {data.critical_conflict_tickets} Critical Conflict Tickets
            </span>
          </div>
          <ChevronRight className="w-5 h-5 text-gray-400" strokeWidth={2} />
        </div>

        {/* Item 2 */}
        <div className="flex items-center justify-between p-2 border border-gray-100 rounded-lg border-l-[5px] border-l-orange-500 bg-gray-50 hover:bg-gray-100 transition-colors cursor-pointer shadow-sm">
          <div className="flex items-center gap-2">
            <TimerReset className="w-4 h-5 text-gray-400" strokeWidth={2} />
            <span className="text-[0.90rem] text-gray-800">
              {data.warranty_expiring_soon} Warranty Expiring Soon
            </span>
          </div>
          <ChevronRight className="w-5 h-5 text-gray-400" strokeWidth={2} />
        </div>

        {/* Item 3 */}
        <div className="flex items-center justify-between p-2 border border-gray-100 rounded-lg border-l-[5px] border-l-yellow-500 bg-gray-50 hover:bg-gray-100 transition-colors cursor-pointer shadow-sm">
          <div className="flex items-center gap-2">
            <Wrench className="w-4 h-5 text-gray-400" strokeWidth={2} />
            <span className="text-[0.90rem] text-gray-800">
              {data.assets_under_maintenance} Assets Under Maintenance
            </span>
          </div>
          <ChevronRight className="w-5 h-5 text-gray-400" strokeWidth={2} />
        </div>

        {/* Item 4
        <div className="flex items-center justify-between p-2 border border-gray-100 rounded-lg border-l-[5px] border-l-blue-500 bg-gray-50 hover:bg-gray-100 transition-colors cursor-pointer shadow-sm">
          <div className="flex items-center gap-2">
            <Router className="w-4 h-5 text-gray-400" strokeWidth={2} />
            <span className="text-[0.90rem] text-gray-800">4 Unassigned Assets</span>
          </div>
          <ChevronRight className="w-5 h-5 text-gray-400" strokeWidth={2} />
        </div>
      </div> */}
      </div>
    </div>
  );
};

export default RequiresAttention;
