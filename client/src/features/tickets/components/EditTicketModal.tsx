import React, { useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import type { AppDispatch, RootState } from "../../../app/store";
import InputFeild from "../../../components/ui/InputFeild";
import CustomDropdown from "../../../components/ui/CustomDropdown";
import select from "../../../assets/select.svg";
import dropDown from "../../../assets/dropDown.svg";
import TextArea from "../../../components/ui/TeaxtArea";
import Button from "../../../components/ui/Button";
import {
  updateTicket,
  fetchCategories,
  fetchSubCategories,
  fetchSupportEngineers,
  fetchUserAssets,
} from "../ticketsSlice";
import type { Ticket } from "../types/ticket";
import { X } from "lucide-react";
import { showToast } from "../../../components/ui/Toast";
import {
  existingAssetTicketSchema,
  newAssetTicketSchema,
} from "../ticketSchema";

interface Props {
  isOpen: boolean;
  onClose: () => void;
  ticket: Ticket;
}

const EditTicketModal: React.FC<Props> = ({ isOpen, onClose, ticket }) => {
  const dispatch = useDispatch<AppDispatch>();

  const isNewAsset = ticket?.type === "new";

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

  React.useEffect(() => {
    if (isOpen) {
      dispatch(fetchCategories());
      dispatch(fetchSubCategories());
      dispatch(fetchSupportEngineers());
      dispatch(fetchUserAssets());
    }
  }, [dispatch, isOpen]);

  React.useEffect(() => {
    if (ticket?.assignedTo && supportEngineers.length > 0) {
      const match = supportEngineers.find(
        (eng) =>
          eng.label.toLowerCase() === (ticket.assignedTo as string).toLowerCase() ||
          eng.value === ticket.assignedTo
      );
      if (match) {
        setFormData((prev) => ({
          ...prev,
          assignTo: match.value,
        }));
      }
    }
  }, [ticket?.assignedTo, supportEngineers]);

  const capitalize = (s: string) =>
    s ? s.charAt(0).toUpperCase() + s.slice(1).toLowerCase() : "";

  const [formData, setFormData] = useState({
    title: ticket?.title || "",
    ticketType: ticket?.issueType || "",
    priority: capitalize(ticket?.priority) || "",
    assignTo: ticket?.assignedTo || "",
    assetId: ticket?.assetId || "",
    category: ticket?.category || "",
    subCategory: ticket?.subCategory || "",
  });
  const [description, setDescription] = useState(ticket?.description || "");
  const [errors, setErrors] = useState<Record<string, string>>({});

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

  const handleUpdate = () => {
    const dataToValidate = { ...formData, description };
    setErrors({});
    if (isNewAsset) {
      const result = newAssetTicketSchema.safeParse(dataToValidate);
      if (!result.success) {
        const newErrors: Record<string, string> = {};
        result.error.issues.forEach(
          (err) => (newErrors[err.path[0] as string] = err.message),
        );
        setErrors(newErrors);
        return;
      }
    } else {
      const result = existingAssetTicketSchema.safeParse(dataToValidate);
      if (!result.success) {
        const newErrors: Record<string, string> = {};
        result.error.issues.forEach(
          (err) => (newErrors[err.path[0] as string] = err.message),
        );
        setErrors(newErrors);
        return;
      }
    }

    dispatch(
      updateTicket({
        id: ticket.id as string,
        data: {
          title: formData.title,
          priority: formData.priority as Ticket["priority"],
          assignedTo: formData.assignTo,
          description,
          ...(isNewAsset
            ? {
                category: formData.category,
                subCategory: formData.subCategory,
              }
            : {
                assetId: formData.assetId,
                issueType: formData.ticketType,
              }),
        },
      }),
    );
    onClose();
  };

  return (
    <div
      className={`fixed inset-0 z-50 flex items-center justify-center transition-all ${
        isOpen ? "bg-black/40 opacity-100" : "opacity-0 pointer-events-none"
      }`}
    >
      <div
        className={`bg-white w-[650px] max-h-[94vh] overflow-hidden rounded-xl shadow-2xl flex flex-col transform transition-all ${
          isOpen ? "scale-100 opacity-100" : "scale-95 opacity-0"
        }`}
      >
        <div className="flex justify-between items-start px-6 pt-5 pb-4 border-b border-gray-100">
          <div>
            <h2 className="text-[17px] font-semibold text-slate-800">
              Edit Ticket
            </h2>
            <p className="text-[12px] text-gray-500 mt-1">
              Provide detailed information about the issue.
            </p>
          </div>
          <button
            onClick={onClose}
            className="text-gray-400 hover:text-gray-700 transition-colors mt-0.5"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto px-6 py-3 styled-scrollbar flex flex-col gap-1">
          <InputFeild
            label="Ticket title"
            type="text"
            placeholder="Eg: Mouse is not working"
            value={formData.title}
            onChange={(e) => handleChange("title", e.target.value)}
            required
            error={errors.title}
          />

          {isNewAsset ? (
            <>
              <div className="grid grid-cols-2 gap-5 mt-1">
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

              <div className="grid grid-cols-2 gap-5 mt-1">
                <CustomDropdown
                  label="Assign To"
                  placeholder="Select Engineer"
                  options={supportEngineers}
                  value={formData.assignTo as string}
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
            </>
          ) : (
            <>
              <div className="grid grid-cols-2 gap-5 mt-1">
                <CustomDropdown
                  label="Ticket type"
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

              <div className="grid grid-cols-2 gap-5 mt-1">
                <CustomDropdown
                  label="Assign To"
                  placeholder="Select Engineer"
                  options={supportEngineers}
                  value={formData.assignTo as string}
                  onChange={(val) => handleChange("assignTo", val)}
                  dropdownIcon={dropDown}
                  selectedIcon={select}
                  required={true}
                  error={errors.assignTo}
                />
                <CustomDropdown
                  label="Asset Id"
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
            </>
          )}

          <div className="mt-1">
            <TextArea
              label="Description"
              placeholder="Enter the issue here"
              value={description}
              onChange={(e) => {
                setDescription(e.target.value);
                setErrors((prev) => ({ ...prev, description: "" }));
              }}
              rows={4}
              required
              error={errors.description}
            />
          </div>
        </div>

        <div className="flex justify-end gap-3 px-6 py-4 border-t border-gray-100 bg-white">
          <Button
            className="px-6 h-[40px] rounded-lg text-sm font-semibold bg-[#0066FF] hover:bg-blue-700 text-white"
            onClick={handleUpdate}
            text="Update"
          />
          <Button
            className="px-6 h-[40px] rounded-lg text-sm font-semibold border-slate-200 text-slate-700"
            variant="outline"
            onClick={onClose}
            text="Cancel"
          />
        </div>
      </div>
    </div>
  );
};

export default EditTicketModal;
