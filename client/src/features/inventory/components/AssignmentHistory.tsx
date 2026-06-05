import React, { useEffect, useState } from "react";
import { PackagePlus, ArrowLeftRight, XSquare, Wrench, CheckCircle2 } from "lucide-react";
import { fetchAssetHistoryTimelineApi, type AssetHistoryItem } from "../../../services/inventoryApi";

interface Props {
    assetId: string;
}

const formatDate = (dateStr?: string) => {
    if (!dateStr || dateStr === "null" || dateStr === "undefined") return "—";
    const d = new Date(dateStr);
    if (isNaN(d.getTime())) return dateStr;
    const day = d.getDate().toString().padStart(2, "0");
    const months = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
    const month = months[d.getMonth()];
    const year = d.getFullYear();
    let hours = d.getHours();
    const minutes = d.getMinutes().toString().padStart(2, "0");
    const ampm = hours >= 12 ? "PM" : "AM";
    hours = hours % 12;
    hours = hours ? hours : 12;
    const strHours = hours.toString().padStart(2, "0");
    return `${day} ${month} ${year}, ${strHours}:${minutes} ${ampm}`;
};

const getIconAndStyle = (actionType?: string) => {
    const type = (actionType || "").toUpperCase();
    if (type === "ASSET_CREATED") {
        return {
            Icon: PackagePlus,
            iconStyle: "text-slate-500",
        };
    }
    if (type === "ASSET_ASSIGNED" || type === "ASSET_REASSIGNED" ) {
        return {
            Icon: ArrowLeftRight,
            iconStyle: "text-blue-500",
        };
    }
    if (type === "ASSET_SCRAP" || type === "ASSET_SCRAPPED") {
        return {
            Icon: XSquare,
            iconStyle: "text-red-500",
        };
    }
    if (type === "ASSET_UNDER_REPAIR" || type === "ASSET_UNDER_REPAIRED") {
        return {
            Icon: Wrench,
            iconStyle: "text-amber-500",
        };
    }
    if (type === "ASSET_AVAILABLE") {
        return {
            Icon: CheckCircle2,
            iconStyle: "text-green-500",
        };
    }
    return {
        Icon: PackagePlus,
        iconStyle: "text-slate-500",
    };
};

const getActionTitle = (item: AssetHistoryItem) => {
    if (item.action_detail) return item.action_detail;
    const type = (item.action_type || "").toUpperCase();
    if (type === "ASSET_CREATED") return "Asset Registered";
    if (type === "ASSIGNED") return "Asset Assigned";
    if (type === "REASSIGNED") return "Reassigned";
    if (type === "SCRAP" || type === "SCRAPPED") return "Marked as Scrapped";
    if (type === "UNDER_REPAIR" || type === "UNDER_REPAIRED") return "Marked as Under repair";
    if (type === "AVAILABLE") return "Asset status changed to Available";
    return (item.action_type || "").replace(/_/g, " ");
};

const AssignmentHistory: React.FC<Props> = ({ assetId }) => {
    const [history, setHistory] = useState<AssetHistoryItem[]>([]);
    const [loading, setLoading] = useState(false);

    useEffect(() => {
        if (!assetId) return;
        setLoading(true);
        fetchAssetHistoryTimelineApi(assetId)
            .then((data) => {
                if (Array.isArray(data)) {
                    setHistory(data);
                } else if (data && typeof data === "object") {
                    const possibleArr = (data as any).items || (data as any).timeline || (data as any).history || (data as any).data;
                    if (Array.isArray(possibleArr)) {
                        setHistory(possibleArr);
                    } else {
                        setHistory([]);
                    }
                } else {
                    setHistory([]);
                }
            })
            .catch((err) => console.error("Failed to load asset history timeline:", err))
            .finally(() => setLoading(false));
    }, [assetId]);

    if (loading) {
        return (
            <div className="flex justify-center items-center py-16">
                <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-blue-600" />
            </div>
        );
    }

    const historyArray = Array.isArray(history) ? history : [];

    if (historyArray.length === 0) {
        return (
            <div className="flex flex-col items-center justify-center py-16 text-center h-[264px]">
                <h4 className="text-sm font-semibold text-gray-800">No History Available</h4>
                <p className="text-xs text-gray-500 mt-2">This asset does not have any history records yet.</p>
            </div>
        );
    }

    return (
        <div className="relative space-y-6">
            <div className="absolute left-[15px] top-4 bottom-4 w-px bg-gray-200"></div>
            {historyArray.map((item) => {
                const { Icon, iconStyle } = getIconAndStyle(item.action_type);
                const title = getActionTitle(item);
                return (
                    <div key={item.id} className="relative z-10 flex items-start gap-4">
                        <div className="flex items-center justify-center w-8 h-8 rounded-full border border-gray-200 bg-white flex-shrink-0">
                            <Icon className={`w-4 h-4 ${iconStyle}`} />
                        </div>
                        <div className="pt-1">
                            <h4 className="text-sm font-medium text-gray-800">{title}</h4>
                            <p className="text-xs text-gray-500 mt-0.5">{formatDate(item.created_at)}</p>
                        </div>
                    </div>
                );
            })}
        </div>
    );
};

export default AssignmentHistory;
