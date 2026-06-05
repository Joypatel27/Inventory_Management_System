import { useState } from "react";
import Button from "../../../components/ui/Button";
import { exportAssetsApi } from "../../../services/inventoryApi";
import { showToast } from "../../../components/ui/Toast";
import exports from "../../../assets/export.svg";

interface ExportButtonProps {
    onExport?: () => Promise<void>;
}

const ExportButton = ({ onExport }: ExportButtonProps = {}) => {
    const [isExporting, setIsExporting] = useState(false);

    const handleExport = async () => {
        try {
            setIsExporting(true);
            if (onExport) {
                await onExport();
            } else {
                await exportAssetsApi();
            }
            showToast({ message: "Exported successfully", type: "success" });
        } catch {
            showToast({ message: "Failed to export assets", type: "error" });
        } finally {
            setIsExporting(false);
        }
    };

    return (
        <Button
            text={isExporting ? " Exporting..." : " Export"}
            variant="outline"
            className="text-sm h-[33px] px-3"
            icon={<img src={exports} className="w-[14px]" />}
            onClick={handleExport}
        />
    );
};

export default ExportButton;