import React, { useEffect, useState } from "react";
import { X } from "lucide-react";
import { categoryNameSchema } from "../settingSchema";
import Button from "../../../components/ui/Button";
import InputFeild from "../../../components/ui/InputFeild";

interface Props {
  isOpen: boolean;
  mode: "category" | "subcategory";
  isEdit?: boolean;
  initialValue?: string;
  categoryName?: string;
  isSaving?: boolean;
  onClose: () => void;
  onSave: (name: string) => void;
}

const AddCategoryForm: React.FC<Props> = ({
  isOpen,
  mode,
  isEdit = false,
  initialValue = "",
  categoryName,
  isSaving = false,
  onClose,
  onSave,
}) => {
  const [name, setName] = useState("");
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  useEffect(() => {
    if (isOpen) {
      setName(initialValue || "");
      setErrorMessage(null);
    }
  }, [isOpen, mode, initialValue]);

  if (!isOpen) return null;

  const title = isEdit 
    ? (mode === "category" ? "Edit Category" : "Edit Sub-category") 
    : (mode === "category" ? "Add Category" : "Add Sub-category");

  const description = isEdit
    ? (mode === "category" ? "Update category details." : `Update sub-category inside ${categoryName || "selected category"}.`)
    : (mode === "category" ? "Enter category details to classify items." : `Add sub-category inside ${categoryName || "selected category"}.`);

  const placeholder = mode === "category" ? "Storage Devices" : "Laptop Bag";

  const label = mode === "category" ? "Category Name" : "Sub-Category Name";

  const handleSubmit = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    const trimmedName = name.trim();
    const validation = categoryNameSchema.safeParse({ name: trimmedName });

    if (!validation.success) {
      setErrorMessage(validation.error.issues[0]?.message ?? "Invalid name.");
      return;
    }

    setErrorMessage(null);
    onSave(trimmedName);
    setName("");
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 px-4 py-6">
      <div className="w-full max-w-md overflow-hidden rounded-xl bg-white shadow-2xl">
        <div className="flex items-start justify-between gap-4 border-b border-gray-200 px-6 pb-4 pt-5">
          <div className="min-w-0">
            <h2 className="text-lg font-semibold text-gray-900">{title}</h2>

            <p className="mt-1 text-sm text-gray-500">{description}</p>
          </div>

          <button
            type="button"
            onClick={onClose}
            disabled={isSaving}
            className="shrink-0 rounded-md p-1 text-gray-400 transition hover:bg-gray-100 hover:text-gray-600 disabled:cursor-not-allowed disabled:opacity-50"
            aria-label="Close"
          >
            <X size={20} />
          </button>
        </div>

        <form onSubmit={handleSubmit} noValidate className="space-y-4 px-6 py-5">
          <InputFeild
            label={label}
            type="text"
            placeholder={placeholder}
            value={name}
            onChange={(event) => setName(event.target.value)}
          />
          {errorMessage && (
            <p className="text-sm text-red-600 mt-1">{errorMessage}</p>
          )}

          <div className="flex justify-end gap-3 pt-2">
            <Button
              variant="outline"
              text="Cancel"
              onclick={onClose}
              className="px-5 py-2"
              type="button"
            />

            <Button
              variant="primary"
              text={isSaving ? "Saving..." : isEdit ? "Save Changes" : "Add"}
              type="submit"
              className="px-5 py-2"
              disabled={isSaving}
            />
          </div>
        </form>
      </div>
    </div>
  );
};

export default AddCategoryForm;
