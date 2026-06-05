import React, { useState, useEffect } from "react";
import { useDispatch } from "react-redux";
import type { AppDispatch } from "../../../app/store";
import InputFeild from "../../../components/ui/InputFeild";
import CustomDropdown from "../../../components/ui/CustomDropdown";
import select from "../../../assets/select.svg";
import dropDown from "../../../assets/dropDown.svg";
import TextArea from "../../../components/ui/TeaxtArea";
import Button from "../../../components/ui/Button";
import FileUpload from "./FileUpload";
import { useSelector } from "react-redux";
import type { RootState } from "../../../app/store";
import {
  createTicket,
  fetchTickets,
  fetchCategories,
  fetchSubCategories,
  fetchSupportEngineers,
  fetchUserAssets,
} from "../ticketsSlice";
import type { CreateTicketApiPayload } from "../types/ticket";
import { uploadAttachmentApi } from "../../../services/ticketApi";
import {
  existingAssetTicketSchema,
  newAssetTicketSchema,
} from "../ticketSchema";

interface Props {
  isOpen: boolean;
  onClose: () => void;
}

const CreateTicket: React.FC<Props> = ({ isOpen, onClose }) => {
  const dispatch = useDispatch<AppDispatch>();
  const [activeTab, setActiveTab] = useState<"existing" | "new">("existing");
  const [files, setFiles] = useState<File[]>([]);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [formData, setFormData] = useState({
    type: "existing",
    title: "",
    ticketType: "",
    priority: "",
    assignTo: "",
    assetId: "",
    category: "",
    subCategory: "",
    description: "",
  });

  const categories = useSelector(
    (state: RootState) => state.tickets.categories,
  );

  const subCategories = useSelector(
    (state: RootState) => state.tickets.subCategories,
  );

  const supportEngineers = useSelector(
    (state: RootState) => state.tickets.supportEngineers,
  );

  const userAssets = useSelector(
    (state: RootState) => state.tickets.userAssets,
  );
  useEffect(() => {
    if (!isOpen) {
      dispatch(fetchCategories());
      dispatch(fetchSubCategories());
      dispatch(fetchSupportEngineers());
      dispatch(fetchUserAssets());
    }
  }, [dispatch, isOpen]);
  // useEffect(() => {
  //   console.log(" Categories:", categories);
  // }, [categories]);

  // useEffect(() => {
  //   console.log(" SubCategories:", subCategories);
  // }, [subCategories]);

  if (!isOpen) return null;

  const handleChange = (field: string, value: string) => {
    setFormData((prev) => ({
      ...prev,
      [field]: value,
      ...(field === "category" ? { subCategory: "" } : {}),
    }));
    setErrors((prev) => ({ ...prev, [field]: "" }));
  };
  const categoryOptions = categories.map((cat: any) => ({
    label: cat.name,
    value: cat.category_id,
  }));
  const filteredSubCategories = subCategories.filter(
    (sub: any) => sub.category_id === formData.category,
  );

  const subCategoryOptions = filteredSubCategories.map((sub: any) => ({
    label: sub.name,
    value: sub.sub_category_id,
  }));

  const userAssetOptions = userAssets.map((a) => ({
    label: a.label,
    value: a.value,
  }));

  const handleSubmit = async () => {
    try {
      setErrors({});
      if (activeTab === "existing") {
        const result = existingAssetTicketSchema.safeParse(formData);
        if (!result.success) {
          const newErrors: Record<string, string> = {};
          result.error.issues.forEach(
            (err) => (newErrors[err.path[0] as string] = err.message),
          );
          setErrors(newErrors);
          return;
        }
      } else {
        const result = newAssetTicketSchema.safeParse(formData);
        if (!result.success) {
          const newErrors: Record<string, string> = {};
          result.error.issues.forEach(
            (err) => (newErrors[err.path[0] as string] = err.message),
          );
          setErrors(newErrors);
          return;
        }
      }
      const payload: CreateTicketApiPayload =
        activeTab === "new"
          ? {
              ticket_title: formData.title.trim(),
              request_type: "NEW_ASSET_REQUEST",
              ticket_priority: formData.priority,
              assigned_to: formData.assignTo,
              description: formData.description,
              category_id: formData.category,
              subcategory_id: formData.subCategory,
            }
          : {
              ticket_title: formData.title.trim(),
              request_type: "ISSUE_WITH_EXISTING_ASSET",
              ticket_priority: formData.priority,
              assigned_to: formData.assignTo,
              description: formData.description,
              ticket_type: formData.ticketType,
              asset_id: formData.assetId,
            };

      const res = await dispatch(
        createTicket({ data: payload, activeTab }),
      ).unwrap();

      const ticketId = res?.ticket_id;

      if (files.length > 0 && ticketId) {
        await uploadAttachmentApi(ticketId, files);
      }

      // Immediately re-fetch so the new ticket appears in the list
      // (WebSocket may also trigger this, but this ensures instant feedback)
      dispatch(fetchTickets());

      onClose();
    } catch (error) {
      console.error("Error in handleSubmit:", error);
    }
  };
  return (
    <div
      className={`fixed inset-0 z-50 flex items-center justify-center transition-all duration-300 ${
        isOpen ? "bg-black/40 opacity-100" : "opacity-0 pointer-events-none"
      }`}
    >
      <div
        className={`bg-white w-[650px] max-h-[94vh] overflow-hidden rounded-lg shadow-lg p-4 transform transition-all duration-300 ${
          isOpen
            ? "scale-100 opacity-100 translate-y-0"
            : "scale-95 opacity-0 -translate-y-4"
        }`}
      >
        <div className="flex justify-between items-center mb-4">
          <div>
            <h2 className="text-lg font-semibold">Create Ticket</h2>
            <p className="text-sm text-gray-500">
              Provide detailed information about the issue.
            </p>
          </div>
          <button onClick={onClose}>✕</button>
        </div>

        {/* Toggle */}
        <div className="flex bg-gray-100 p-1 rounded-lg mb-4">
          <button
            onClick={() => setActiveTab("existing")}
            className={`flex-1 py-2 rounded-lg text-sm ease-in-out overflow-hidden ${
              activeTab === "existing"
                ? "bg-white shadow font-medium"
                : "text-gray-500"
            }`}
          >
            Issue with existing assets
          </button>

          <button
            onClick={() => setActiveTab("new")}
            className={`flex-1 py-2 rounded-md text-sm transition-all ${
              activeTab === "new"
                ? "bg-white shadow font-medium"
                : "text-gray-500"
            }`}
          >
            Request new assets
          </button>
        </div>
        <InputFeild
          label="Ticket Title"
          type="text"
          placeholder="Eg: Mouse is not working"
          value={formData.title}
          onChange={(e) => handleChange("title", e.target.value)}
          required
          error={errors.title}
        />
        <div className="transition-all duration-500">
          <div
            className={`w-full transition-all duration-500 ease-in-out ${
              activeTab === "existing"
                ? "opacity-100 max-h-[calc(80vh-240px)] overflow-y-auto styled-scrollbar pr-2"
                : "opacity-0 max-h-0 overflow-hidden"
            }`}
          >
            <div className="grid grid-cols-2 gap-4">
              <CustomDropdown
                label="Ticket Type"
                placeholder="Hardware"
                options={[
                  "Hardware",
                  "Software",
                  "Website",
                  "Server",
                  "Others",
                ]}
                value={formData.ticketType}
                onChange={(val) => handleChange("ticketType", val)}
                dropdownIcon={dropDown}
                selectedIcon={select}
                required={true}
                error={errors.ticketType}
              />

              <CustomDropdown
                label="Ticket Priority"
                placeholder="Low"
                options={["Low", "Medium", "High", "Critical"]}
                value={formData.priority}
                onChange={(val) => handleChange("priority", val)}
                dropdownIcon={dropDown}
                selectedIcon={select}
                required={true}
                error={errors.priority}
              />
            </div>

            <div className="grid grid-cols-2 gap-4 mt-2">
              <CustomDropdown
                label="Assign To"
                placeholder="Select Engineer"
                options={supportEngineers}
                value={formData.assignTo}
                onChange={(val) => handleChange("assignTo", val)}
                dropdownIcon={dropDown}
                selectedIcon={select}
                required={true}
                error={errors.assignTo}
              />

              <CustomDropdown
                label="Asset ID"
                placeholder="Select Asset"
                options={userAssetOptions}
                value={formData.assetId}
                onChange={(val) => handleChange("assetId", val)}
                dropdownIcon={dropDown}
                selectedIcon={select}
                required={true}
                error={errors.assetId}
              />
            </div>

            <TextArea
              label="Issue Description"
              placeholder="Enter the issue here"
              value={formData.description}
              onChange={(e) => handleChange("description", e.target.value)}
              rows={4}
              error={errors.description}
            />
            <FileUpload files={files} setFiles={setFiles} />
          </div>

          <div
            className={`w-full transition-all duration-500 ease-in-out overflow-hidden ${
              activeTab === "new"
                ? "opacity-100 max-h-[1000px]"
                : "opacity-0 max-h-0"
            }`}
          >
            <div className="grid grid-cols-2 gap-4">
              <CustomDropdown
                label="Category"
                placeholder="Peripheral"
                options={categoryOptions}
                value={formData.category}
                onChange={(val) => handleChange("category", val)}
                dropdownIcon={dropDown}
                selectedIcon={select}
                required={true}
                error={errors.category}
              />
              <CustomDropdown
                label="Sub-Category"
                placeholder="Mouse"
                options={subCategoryOptions}
                value={formData.subCategory}
                onChange={(val) => handleChange("subCategory", val)}
                dropdownIcon={dropDown}
                selectedIcon={select}
                required={true}
                error={errors.subCategory}
              />
            </div>
            <div className="grid grid-cols-2 gap-4 mt-2">
              <CustomDropdown
                label="Assign To"
                placeholder="Select Engineer"
                options={supportEngineers}
                value={formData.assignTo}
                onChange={(val) => handleChange("assignTo", val)}
                dropdownIcon={dropDown}
                selectedIcon={select}
                required={true}
                error={errors.assignTo}
              />
              <CustomDropdown
                label="Ticket Priority"
                placeholder="Low"
                options={["Low", "Medium", "High", "Critical"]}
                value={formData.priority}
                onChange={(val) => handleChange("priority", val)}
                dropdownIcon={dropDown}
                selectedIcon={select}
                required={true}
                error={errors.priority}
              />
            </div>
            <TextArea
              label="Issue Description"
              placeholder="Enter the issue here"
              value={formData.description}
              onChange={(e) => handleChange("description", e.target.value)}
              rows={4}
              error={errors.description}
            />
          </div>
        </div>

        <div className="flex justify-end gap-2 mt-3">
          <Button
            className="bg-blue-600 text-white rounded-md text-sm w-[70px] h-[33px]"
            onClick={handleSubmit}
            text="Create"
          />
          <Button
            className="w-[70px] h-[33px] rounded-md text-sm"
            variant="outline"
            onClick={onClose}
            text="Cancel"
          />
        </div>
      </div>
    </div>
  );
};

export default CreateTicket;
