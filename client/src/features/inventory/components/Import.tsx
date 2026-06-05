import { useRef, useState } from "react";
import Button from "../../../components/ui/Button";
import { showToast } from "../../../components/ui/Toast";
import imports from "../../../assets/import.svg";
import { importAssetsApi } from "../../../services/inventoryApi";
import { useDispatch } from "react-redux";
import type { AppDispatch } from "../../../app/store";
import { fetchInventoryThunk } from "../inventorySlice";

interface ImportButtonProps {
    onImportSuccess?: () => void;
    onImport?: (file: File) => Promise<void>;
}

const ImportButton: React.FC<ImportButtonProps> = ({ onImportSuccess, onImport }) => {
    const fileInputRef = useRef<HTMLInputElement>(null);
    const [isImporting, setIsImporting] = useState(false);
    const dispatch = useDispatch<AppDispatch>();

    const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (!file) return;

        // Reset input so same file can be re-selected
        e.target.value = "";

        try {
            setIsImporting(true);

            if (onImport) {
                await onImport(file);
            } else {
                await importAssetsApi(file);
            }

            showToast({ message: "Assets imported successfully", type: "success" });
            if (onImportSuccess) {
                onImportSuccess();
            } else {
                dispatch(fetchInventoryThunk()); // refresh table
            }
        } catch (error: unknown) {
            const detail = (error as { response?: { data?: { detail?: string } } })
                ?.response?.data?.detail;
            showToast({
                message: detail || "Failed to import assets",
                type: "error",
            });
        } finally {
            setIsImporting(false);
        }
    };

    return (
        <>
            <input
                ref={fileInputRef}
                type="file"
                accept=".csv,.xlsx,.xls"
                className="hidden"
                onChange={handleFileChange}
            />
            <Button
                text={isImporting ? " Importing..." : " Import"}
                variant="outline"
                className="text-sm h-[33px] px-3"
                icon={<img src={imports} className="w-[14px]" />}
                onClick={() => fileInputRef.current?.click()}
            />
        </>
    );
};

export default ImportButton;