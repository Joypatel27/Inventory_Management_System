import React, { useState, useEffect } from "react";
import { X } from "lucide-react";
import Button from "../../../components/ui/Button";
import InputFeild from "../../../components/ui/InputFeild";
import {
  createNetworkDetailsApi,
  updateNetworkDetailsApi,
  type NetworkDetails
} from "../../../services/inventoryApi";
import { networkSchema } from "../inventorySchema";
import { showToast } from "../../../components/ui/Toast";

interface NetworkDetailsModalProps {
  isOpen: boolean;
  onClose: () => void;
  mode?: "add" | "edit";
  assetId: string;
  networkDetails: NetworkDetails | null;
  onSuccess: () => void;
}

const NetworkDetailsModal: React.FC<NetworkDetailsModalProps> = ({
  isOpen,
  onClose,
  mode = "edit",
  assetId,
  networkDetails,
  onSuccess,
}) => {
  if (!isOpen) return null;

  const isAdd = mode === "add";

  // Single form data state
  const [formData, setFormData] = useState({
    ip_address: "",
    mac_address: "",
    host_name: "",
    subnet_mask: "",
    gateway: "",
    dns: "",
  });

  const [validationErrors, setValidationErrors] = useState<Record<string, string>>({});

  // Sync inputs on open/mode change
  useEffect(() => {
    if (isOpen) {
      if (mode === "edit" && networkDetails) {
        setFormData({
          ip_address: networkDetails.ip_address || "",
          mac_address: networkDetails.mac_address || "",
          host_name: networkDetails.host_name || "",
          subnet_mask: networkDetails.subnet_mask || "",
          gateway: networkDetails.gateway || "",
          dns: networkDetails.dns || "",
        });
      } else {
        setFormData({
          ip_address: "",
          mac_address: "",
          host_name: "",
          subnet_mask: "",
          gateway: "",
          dns: "",
        });
      }
      setValidationErrors({});
    }
  }, [isOpen, mode, networkDetails]);

  // Standard handleChange handler requested by user
  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
  };

  const handleSubmit = async () => {
    setValidationErrors({});

    // Zod validation to find any remaining uncompleted fields
    const validationResult = networkSchema.safeParse(formData);
    if (!validationResult.success) {
      // Extract specific error messages for all failed fields
      const errors: Record<string, string> = {};
      validationResult.error.issues.forEach((issue) => {
        const path = issue.path[0] as string;
        errors[path] = issue.message;
      });
      setValidationErrors(errors);
      showToast({ message: mode === "add" ? "Failed to add network details. Please fill in all required fields." : "Failed to edit network details. Please fill in all required fields.", type: "error" });
      return;
    }

    try {
      if (mode === "add") {
        await createNetworkDetailsApi({
          asset_id: assetId,
          ...formData,
        });
        showToast({ message: "Network details added successfully", type: "success" });
      } else {
        if (!networkDetails?.network_id) {
          throw new Error("Missing Network ID for update.");
        }
        await updateNetworkDetailsApi(networkDetails.network_id, formData);
        showToast({ message: "Network details edited successfully", type: "success" });
      }
      onSuccess();
      onClose();
    } catch (err: any) {
      console.error("Failed to save network details:", err);
      showToast({ message: mode === "add" ? "Failed to add network details" : "Failed to edit network details", type: "error" });
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40">
      <div className="bg-white w-[600px] overflow-hidden rounded-lg shadow-lg flex flex-col relative font-inter">
        {/* Header */}
        <div className="p-5 border-b border-gray-200">
          <div className="flex justify-between items-start">
            <div>
              <h2 className="text-lg font-semibold text-gray-900 mb-1">
                {isAdd ? "Add Network Details" : "Edit Network Details"}
              </h2>
              <p className="text-[13px] text-gray-500">
                Enter your network details below to link it to inventory.
              </p>
            </div>
            <button onClick={onClose} className="text-gray-400 hover:text-gray-600 mt-1">
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Content */}
        <div className="p-5">
          <div className="grid grid-cols-2 gap-x-6 gap-y-2">
            <div>
              <InputFeild
                label="IP Address"
                type="text"
                placeholder="e.g. 192.168.1.25"
                value={formData.ip_address}
                onChange={(e) => {
                  e.target.name = "ip_address";
                  handleChange(e);
                }}
              />
              {validationErrors.ip_address && (
                <p className="text-sm text-red-600 mt-1">{validationErrors.ip_address}</p>
              )}
            </div>

            <div>
              <InputFeild
                label="MAC Address"
                type="text"
                placeholder="e.g. 00:1B:44:11:3A:B7"
                value={formData.mac_address}
                onChange={(e) => {
                  e.target.name = "mac_address";
                  handleChange(e);
                }}
              />
              {validationErrors.mac_address && (
                <p className="text-sm text-red-600 mt-1">{validationErrors.mac_address}</p>
              )}
            </div>

            <div>
              <InputFeild
                label="Host Name"
                type="text"
                placeholder="e.g. DEV-SERVER-01"
                value={formData.host_name}
                onChange={(e) => {
                  e.target.name = "host_name";
                  handleChange(e);
                }}
              />
              {validationErrors.host_name && (
                <p className="text-sm text-red-600 mt-1">{validationErrors.host_name}</p>
              )}
            </div>

            <div>
              <InputFeild
                label="Subnet Mask"
                type="text"
                placeholder="e.g. 255.255.255.0"
                value={formData.subnet_mask}
                onChange={(e) => {
                  e.target.name = "subnet_mask";
                  handleChange(e);
                }}
              />
              {validationErrors.subnet_mask && (
                <p className="text-sm text-red-600 mt-1">{validationErrors.subnet_mask}</p>
              )}
            </div>

            <div>
              <InputFeild
                label="Gateway"
                type="text"
                placeholder="e.g. 192.168.1.1"
                value={formData.gateway}
                onChange={(e) => {
                  e.target.name = "gateway";
                  handleChange(e);
                }}
              />
              {validationErrors.gateway && (
                <p className="text-sm text-red-600 mt-1">{validationErrors.gateway}</p>
              )}
            </div>

            <div>
              <InputFeild
                label="DNS"
                type="text"
                placeholder="e.g. 8.8.8.8"
                value={formData.dns}
                onChange={(e) => {
                  e.target.name = "dns";
                  handleChange(e);
                }}
              />
              {validationErrors.dns && (
                <p className="text-sm text-red-600 mt-1">{validationErrors.dns}</p>
              )}
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="p-4 flex justify-end gap-3 mt-4">
          <Button
            variant="outline"
            text="Cancel"
            onClick={onClose}
            className="h-9 px-6 text-sm !text-blue-600 !border-blue-600"
          />
          <Button
            variant="primary"
            text={isAdd ? "Add" : "Save"}
            className="h-9 px-6 text-sm"
            onClick={handleSubmit}
          />
        </div>
      </div>
    </div>
  );
};

export default NetworkDetailsModal;
