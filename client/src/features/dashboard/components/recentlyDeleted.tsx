// REMOVE React import
import { Ticket, Package } from "lucide-react"; // replace icons
import type { RecentlyDeletedItem } from "../../../services/dashboardApi";
import { useNavigate } from "react-router-dom";
import { useDispatch } from "react-redux";
import type { AppDispatch } from "../../../app/store";
import { setActiveTab } from "../../settings/settingsSlice";

interface RecentlyDeletedProps {
  data: RecentlyDeletedItem[];
  loading?: boolean;
}

const getIcon = (entity_type: string) => {
  if (entity_type === "ticket")
    return <Ticket className="w-4 h-4 text-red-500" strokeWidth={1.5} />;
  return <Package className="w-4 h-4 text-red-500" strokeWidth={1.5} />;
};

const timeAgo = (dateStr: string) => {
  const diff = Math.floor((Date.now() - new Date(dateStr).getTime()) / 1000);
  if (diff < 3600) return `${Math.floor(diff / 60)} minutes ago`;
  if (diff < 86400) return `${Math.floor(diff / 3600)} hours ago`;
  if (diff < 172800) return "Yesterday";
  return `${Math.floor(diff / 86400)} days ago`;
};

const RecentlyDeleted = ({ data, loading }: RecentlyDeletedProps) => {
  const navigate = useNavigate();
  const dispatch = useDispatch<AppDispatch>();
  if (loading) {
    return (
      <div className="bg-white rounded-xl border border-gray-200 h-full animate-pulse" />
    );
  }

  return (
    <div className="bg-white rounded-xl border border-gray-200 h-full">
      <div className="px-5 py-2 border-b border-gray-200 flex justify-between items-center">
        <h3 className="text-[1.1rem] font-semibold text-gray-900 m-0">
          Recently Deleted
        </h3>
        {/* <a href="#" className="text-[0.85rem] text-blue-500 no-underline font-medium hover:underline">View all</a> */}
        <button
          onClick={() => {
            dispatch(setActiveTab("recentDeleted"));
            localStorage.setItem("settingsActiveTab", "recentDeleted");
            navigate("/settings");
          }}
          className="text-[0.85rem] text-blue-500 font-medium hover:underline bg-transparent border-none cursor-pointer"
        >
          View all
        </button>
      </div>
      <div className="px-5 pb-5">
        {data.map((item) => (
          <div key={item.entity_id} className="flex gap-2 py-3">
            <div className="w-9 h-9 rounded-full border border-gray-200 flex items-center justify-center shrink-0">
              {getIcon(item.entity_type)}
            </div>
            <div>
              <p className="m-0 text-[0.9rem] text-gray-800">{item.name}</p>
              <p className="mt-0 mb-0 text-[0.8rem] text-gray-500">
                {timeAgo(item.deleted_at)}
              </p>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default RecentlyDeleted;
