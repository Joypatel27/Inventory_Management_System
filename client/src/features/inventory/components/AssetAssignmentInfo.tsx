import React, { useState, useEffect } from "react";
import {
    Contact2, Network, ArrowRightLeft, SquarePen, Plus, Trash2,
} from "lucide-react";
import Button from "../../../components/ui/Button";
import ReassignAssetModal from "./ReAssignAsset";
import NetworkDetailsModal from "./NetworkDetailsModal";
import AssignmentHistory from "./AssignmentHistory";
import type { InventoryItem } from "../inventorySlice";
import {
    fetchNetworkDetailsApi,
    deleteNetworkDetailsApi,
    fetchCurrentAssignmentApi,
    type NetworkDetails,
    type CurrentAssignment,
} from "../../../services/inventoryApi";
import { showToast } from "../../../components/ui/Toast";

interface Props {
    item: InventoryItem;
    onRefresh: () => void;
}

const EmptyStateInfo = ({ title, description }: { title: string; description: string }) => (
    <div className="flex flex-col items-center justify-center py-16 text-center h-[264px]">
        <h4 className="text-sm font-semibold text-gray-800">{title}</h4>
        <p className="text-xs text-gray-500 mt-2">{description}</p>
    </div>
);

const AssetAssignmentInfo: React.FC<Props> = ({ item, onRefresh }) => {
    const [isAssignModalOpen, setIsAssignModalOpen] = useState(false);
    const [isNetworkModalOpen, setIsNetworkModalOpen] = useState(false);

    // Current assignment state
    const [currentAssignment, setCurrentAssignment] = useState<CurrentAssignment | null>(null);
    const [assignmentLoading, setAssignmentLoading] = useState(false);

    // Network details state
    const [networkDetails, setNetworkDetails] = useState<NetworkDetails | null>(null);
    const [networkLoading, setNetworkLoading] = useState(false);

    const loadCurrentAssignment = () => {
        if (!item.assetId) return;
        setAssignmentLoading(true);
        fetchCurrentAssignmentApi(item.assetId)
            .then((data) => setCurrentAssignment(data))
            .catch((err) => console.error("Failed to load assignment:", err))
            .finally(() => setAssignmentLoading(false));
    };

    const loadNetworkDetails = () => {
        if (!item.assetId) return;
        setNetworkLoading(true);
        fetchNetworkDetailsApi(item.assetId)
            .then((data) => setNetworkDetails(data))
            .catch((err) => console.error("Failed to load network details:", err))
            .finally(() => setNetworkLoading(false));
    };

    const handleDeleteNetwork = async () => {
        if (!networkDetails?.network_id) return;
        if (window.confirm("Are you sure you want to delete the network details?")) {
            try {
                await deleteNetworkDetailsApi(networkDetails.network_id);
                setNetworkDetails(null);
                showToast({ message: "Network details deleted successfully", type: "success" });
            } catch (err) {
                console.error("Failed to delete network details:", err);
                showToast({ message: "Failed to delete network details", type: "error" });
            }
        }
    };

    useEffect(() => {
        loadCurrentAssignment();
        loadNetworkDetails();
    }, [item.assetId]);

    const hasAssignment = !!currentAssignment;
    const hasNetworkDetails = !!networkDetails;

    // Format date for display: "2026-05-20T05:55:25.849069Z" → "20-May-2026"
    const formatDate = (dateStr?: string) => {
        if (!dateStr) return "—";
        const d = new Date(dateStr);
        return d.toLocaleDateString("en-GB", { day: "2-digit", month: "short", year: "numeric" });
    };

    return (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mt-2">
            {/* Left Column */}
            <div className="space-y-6">

                {/* Assignment Details */}
                <div className="border border-gray-200 rounded-xl overflow-hidden bg-white shadow-sm">
                    <div className="px-5 py-3 border-b border-gray-200 flex justify-between items-center bg-white">
                        <div className="flex items-center gap-2">
                            <Contact2 className="w-5 h-5 text-blue-500" />
                            <h3 className="font-semibold text-gray-800">Assignment Details</h3>
                        </div>
                        <Button
                            className="!bg-blue-500 hover:!bg-blue-600 !p-1.5 !rounded-lg !text-white"
                            icon={hasAssignment
                                ? <ArrowRightLeft className="w-4 h-4" />
                                : <Plus className="w-4 h-4" />
                            }
                            onClick={() => setIsAssignModalOpen(true)}
                        />
                    </div>

                    <div className={hasAssignment ? "p-5" : ""}>
                        {assignmentLoading ? (
                            <div className="flex justify-center items-center py-16">
                                <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-blue-600" />
                            </div>
                        ) : hasAssignment ? (
                            <dl className="space-y-4">
                                <div className="grid grid-cols-[140px_1fr] items-center text-sm">
                                    <dt className="text-gray-500 font-medium">Assigned To</dt>
                                    <dd className="text-gray-800 font-medium">: {currentAssignment.user_name || "—"}</dd>
                                </div>
                                <div className="grid grid-cols-[140px_1fr] items-center text-sm">
                                    <dt className="text-gray-500 font-medium">Employee ID</dt>
                                    <dd className="text-gray-800 font-medium">: {currentAssignment.assigned_to_user_id || "—"}</dd>
                                </div>
                                <div className="grid grid-cols-[140px_1fr] items-center text-sm">
                                    <dt className="text-gray-500 font-medium">Department</dt>
                                    <dd className="text-gray-800 font-medium">: {currentAssignment.user_department || "—"}</dd>
                                </div>
                                <div className="grid grid-cols-[140px_1fr] items-center text-sm">
                                    <dt className="text-gray-500 font-medium">Assigned Date</dt>
                                    <dd className="text-gray-800 font-medium">: {formatDate(currentAssignment.assigned_date)}</dd>
                                </div>
                                <div className="grid grid-cols-[140px_1fr] items-center text-sm">
                                    <dt className="text-gray-500 font-medium">Office No.</dt>
                                    <dd className="text-gray-800 font-medium">: {currentAssignment.location ?? "—"}</dd>
                                </div>
                                <div className="grid grid-cols-[140px_1fr] items-center text-sm">
                                    <dt className="text-gray-500 font-medium">Table No</dt>
                                    <dd className="text-gray-800 font-medium">: {currentAssignment.table_location || "—"}</dd>
                                </div>
                            </dl>
                        ) : (
                            <EmptyStateInfo
                                title="This asset hasn't been assigned to any user."
                                description="Click Add to assign it to track ownership and usage."
                            />
                        )}
                    </div>
                </div>

                {/* Network Details */}
                <div className="border border-gray-200 rounded-xl overflow-hidden bg-white shadow-sm">
                    <div className="px-5 py-3 border-b border-gray-200 flex justify-between items-center bg-white">
                        <div className="flex items-center gap-2">
                            <Network className="w-5 h-5 text-blue-500" />
                            <h3 className="font-semibold text-gray-800">Network Details</h3>
                        </div>
                        <div className="flex items-center gap-2">
                            {hasNetworkDetails ? (
                                <>
                                    <Button
                                        className="!bg-red-500 hover:!bg-red-600 !p-1.5 !rounded-lg !text-white"
                                        icon={<Trash2 className="w-4 h-4" />}
                                        onClick={handleDeleteNetwork}
                                    />
                                    <Button
                                        className="!bg-blue-500 hover:!bg-blue-600 !p-1.5 !rounded-lg !text-white"
                                        icon={<SquarePen className="w-4 h-4" />}
                                        onClick={() => setIsNetworkModalOpen(true)}
                                    />
                                </>
                            ) : (
                                <Button
                                    className="!bg-blue-500 hover:!bg-blue-600 !p-1.5 !rounded-lg !text-white"
                                    icon={<Plus className="w-4 h-4" />}
                                    onClick={() => setIsNetworkModalOpen(true)}
                                />
                            )}
                        </div>
                    </div>
                    <div className={hasNetworkDetails ? "p-5" : ""}>
                        {networkLoading ? (
                            <div className="flex justify-center items-center py-16">
                                <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-blue-600" />
                            </div>
                        ) : hasNetworkDetails ? (
                            <dl className="space-y-4">
                                <div className="grid grid-cols-[140px_1fr] items-center text-sm">
                                    <dt className="text-gray-500 font-medium">IP Address</dt>
                                    <dd className="text-gray-800 font-medium">: {networkDetails?.ip_address || "—"}</dd>
                                </div>
                                <div className="grid grid-cols-[140px_1fr] items-center text-sm">
                                    <dt className="text-gray-500 font-medium">MAC Address</dt>
                                    <dd className="text-gray-800 font-medium">: {networkDetails?.mac_address || "—"}</dd>
                                </div>
                                <div className="grid grid-cols-[140px_1fr] items-center text-sm">
                                    <dt className="text-gray-500 font-medium">Host Name</dt>
                                    <dd className="text-gray-800 font-medium">: {networkDetails?.host_name || "—"}</dd>
                                </div>
                                <div className="grid grid-cols-[140px_1fr] items-center text-sm">
                                    <dt className="text-gray-500 font-medium">Subnet Mask</dt>
                                    <dd className="text-gray-800 font-medium">: {networkDetails?.subnet_mask || "—"}</dd>
                                </div>
                                <div className="grid grid-cols-[140px_1fr] items-center text-sm">
                                    <dt className="text-gray-500 font-medium">Gateway</dt>
                                    <dd className="text-gray-800 font-medium">: {networkDetails?.gateway || "—"}</dd>
                                </div>
                                <div className="grid grid-cols-[140px_1fr] items-center text-sm">
                                    <dt className="text-gray-500 font-medium">DNS</dt>
                                    <dd className="text-gray-800 font-medium">: {networkDetails?.dns || "—"}</dd>
                                </div>
                            </dl>
                        ) : (
                            <EmptyStateInfo
                                title="No network information recorded."
                                description="Click Add to add network details."
                            />
                        )}
                    </div>
                </div>
            </div>
            <div className="h-full">
                <div className="border border-gray-200 rounded-xl overflow-hidden bg-white shadow-sm h-full flex flex-col">
                    <div className="px-5 py-4 border-b border-gray-200 flex items-center gap-2 bg-white">
                        <SquarePen className="w-5 h-5 text-blue-500" />
                        <h3 className="font-semibold text-gray-800">History</h3>
                    </div>
                    <div className="p-6 flex-1">
                        <AssignmentHistory assetId={item.assetId} />
                    </div>
                </div>
            </div>

            <ReassignAssetModal
                isOpen={isAssignModalOpen}
                onClose={() => setIsAssignModalOpen(false)}
                mode={hasAssignment ? "reassign" : "assign"}
                item={item}
                onSuccess={() => {
                    loadCurrentAssignment();
                    onRefresh();
                }}
            />

            <NetworkDetailsModal
                isOpen={isNetworkModalOpen}
                onClose={() => setIsNetworkModalOpen(false)}
                mode={hasNetworkDetails ? "edit" : "add"}
                assetId={item.assetId}
                networkDetails={networkDetails}
                onSuccess={loadNetworkDetails}
            />
        </div>
    );
};

export default AssetAssignmentInfo;