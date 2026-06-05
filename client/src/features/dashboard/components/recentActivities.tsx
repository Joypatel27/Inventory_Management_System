// import React from 'react';
// import { PlusCircle, CheckSquare, ArrowRightLeft, AlertTriangle } from 'lucide-react';
import { PlusCircle } from "lucide-react";

import type { RecentActivity as RecentActivityType } from "../../../services/dashboardApi";
import { useNavigate } from "react-router-dom";
import { useDispatch } from "react-redux";
import type { AppDispatch } from "../../../app/store";
import { setActiveTab } from "../../settings/settingsSlice";

interface RecentActivityProps {
  data: RecentActivityType[];
  loading?: boolean;
}

const RecentActivity = ({ data, loading }: RecentActivityProps) => {
  const navigate = useNavigate();
  const dispatch = useDispatch<AppDispatch>();
  if (loading) {
    return (
      <div className="bg-white rounded-xl border border-gray-200 h-full animate-pulse" />
    );
  }
  return (
    <div className="bg-white rounded-xl border border-gray-200 h-full shadow-sm">
      <div className="px-5 py-2 border-b border-gray-200 flex justify-between items-center">
        <h3 className="text-[1.1rem] font-semibold text-gray-900 m-0">
          Recent Activities
        </h3>
        {/* <a href="#" className="text-[0.9rem] text-blue-500 no-underline hover:underline">View all</a> */}
        <button
          onClick={() => {
            dispatch(setActiveTab("recentActivities"));
            localStorage.setItem("settingsActiveTab", "recentActivities");
            navigate("/settings");
          }}
          className="text-[0.9rem] text-blue-500 hover:underline bg-transparent border-none cursor-pointer"
        >
          View all
        </button>
      </div>
      <div className="px-5 pt-5 pb-3">
        {data.map((activity, index) => (
          <div key={activity.id} className="flex gap-2">
            <div className="flex flex-col items-center">
              <div className="w-8 h-8 rounded-full border border-gray-200 bg-white flex items-center justify-center shrink-0">
                <PlusCircle className="w-5 h-4 text-blue-600" strokeWidth={2} />
              </div>
              {index < data.length - 1 && (
                <div className="w-px flex-1 bg-gray-200 my-1"></div>
              )}
            </div>
            <div className="pb-4 mt-0">
              <p className="m-0 text-[14px] text-gray-800">
                {activity.action_detail}
              </p>
              <p className="mt-0 mb-0 text-[12px] text-gray-500">
                {new Date(activity.created_at).toLocaleDateString("en-US", {
                  month: "short",
                  day: "numeric",
                  year: "numeric",
                })}
              </p>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default RecentActivity;
