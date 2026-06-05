import { useState, useRef, useEffect } from "react";
import AddClientAssetBreadcrumbs from "./addClientBreadcrumbs";
import EditClientAssetBreadcrumbs from "./editClientBreadcrumbs";
import assetUploadImg from "../../../assets/assetupload.png";
import dropDownIcon from "../../../assets/dropDown.svg";
import InputFeild from "../../../components/ui/InputFeild";
import Button from "../../../components/ui/Button";
import DatePicker from "../../../components/ui/DatePicker";
import CustomDropdown from "../../../components/ui/CustomDropdown";
import Search from "../../../components/ui/Search";
import {
  fetchCategoriesApi,
  fetchSubcategoriesApi,
} from "../../../services/settingsApi";
import { getUsers } from "../../../services/userApi";
import { deleteClientAssetAttachment } from "../../../services/clientAssetsApi";

import { Pencil, Eye, Download, Trash2 } from "lucide-react";

interface ClientAssetFormProps {
  mode: "add" | "edit";
  asset?: any;
  onBack: () => void;
  onSubmit: (formData: FormData) => void;
}

interface FormDataType {
  asset_name: string;
  status: string;
  category: string;
  subCategory: string;
  brand: string;
  model: string;
  serial: string;
  condition: string;
  client: string;
  clientPOC: string;
  salesPOC: string;
  assignTo: string;
  assignedDate: string;
  expectedReturn: string;
  actualReturn: string;
  location: string;
  table: string;
}

const formatDateForInput = (dateStr?: string) => {
  if (!dateStr || dateStr === "-") return "";
  try {
    const date = new Date(dateStr);
    if (isNaN(date.getTime())) return "";
    return date.toISOString().split("T")[0];
  } catch {
    return "";
  }
};

const ClientAssetForm = ({
  mode,
  asset,
  onBack,
  onSubmit,
}: ClientAssetFormProps) => {
  const isEdit = mode === "edit";

  const [formData, setFormData] = useState<FormDataType>({
    asset_name: isEdit
      ? asset?.asset_name || asset?.display_id || asset?.asset_id || ""
      : "",
    status: isEdit ? asset?.status || "Available" : "Available",
    category: isEdit ? asset?.category_name || asset?.category || "" : "",
    subCategory: isEdit
      ? asset?.sub_category_name || asset?.sub_category || ""
      : "",
    brand: isEdit ? asset?.brand || "" : "",
    model: isEdit ? asset?.model || "" : "",
    serial: isEdit ? asset?.serial_no || asset?.serial || "" : "",
    condition: isEdit
      ? asset?.asset_condition || asset?.condition || "Good"
      : "Good",
    client: isEdit ? asset?.client_name || asset?.client || "" : "",
    clientPOC: isEdit ? asset?.client_poc || "" : "",
    salesPOC: isEdit ? asset?.sales_poc || "" : "",
    assignTo: isEdit
      ? asset?.assigned_to_user_name || asset?.developer || ""
      : "",
    assignedDate: isEdit
      ? formatDateForInput(asset?.assigned_date || asset?.date)
      : "",
    expectedReturn: isEdit
      ? formatDateForInput(
          asset?.expected_return_date || asset?.expected_return,
        )
      : "",
    actualReturn: isEdit
      ? formatDateForInput(asset?.return_date || asset?.actual_return)
      : "",
    location: isEdit ? String(asset?.location || "") : "",
    table: isEdit ? asset?.table_location || asset?.table || "" : "",
  });

  const [categories, setCategories] = useState<any[]>([]);
  const [subCategories, setSubCategories] = useState<any[]>([]);
  const [usersList, setUsersList] = useState<any[]>([]);

  const [showUsersDropdown, setShowUsersDropdown] = useState(false);
  const [usersSearchQuery, setUsersSearchQuery] = useState("");
  const usersDropdownRef = useRef<HTMLDivElement | null>(null);

  const [attachments, setAttachments] = useState<
    Array<{
      name: string;
      url: string;
      size: string;
      date: string;
      isServerFile?: boolean;
      attachment_id?: string;
    }>
  >([]);
  const [attachmentFiles, setAttachmentFiles] = useState<File[]>([]);
  const [dragActive, setDragActive] = useState(false);

  const imageFileInputRef = useRef<HTMLInputElement | null>(null);
  const attachmentsInputRef = useRef<HTMLInputElement | null>(null);
  const [imagePreview, setImagePreview] = useState<string | null>(null);
  const [selectedImage, setSelectedImage] = useState<File | null>(null);

  useEffect(() => {
    if (isEdit && asset) {
      if (asset.primary_image?.file_path || asset.primary_image?.filePath) {
        const pathRaw = (
          asset.primary_image.file_path || asset.primary_image.filePath
        ).replace(/\\/g, "/");
        if (pathRaw.startsWith("http://") || pathRaw.startsWith("https://")) {
          setImagePreview(pathRaw);
        } else {
          const baseUrl = import.meta.env.VITE_BASE_URL || "";
          const trimmedBase = baseUrl.endsWith("/")
            ? baseUrl.slice(0, -1)
            : baseUrl;
          const filePath = pathRaw.startsWith("/") ? pathRaw : `/${pathRaw}`;
          setImagePreview(`${trimmedBase}${filePath}`);
        }
      }

      if (asset.attachments) {
        const formattedAttachments = asset.attachments.map((att: any) => {
          const pathRaw = (att.file_path || att.filePath || "").replace(
            /\\/g,
            "/",
          );
          let url = "#";
          if (pathRaw) {
            if (
              pathRaw.startsWith("http://") ||
              pathRaw.startsWith("https://")
            ) {
              url = pathRaw;
            } else {
              const baseUrl = import.meta.env.VITE_BASE_URL || "";
              const trimmedBase = baseUrl.endsWith("/")
                ? baseUrl.slice(0, -1)
                : baseUrl;
              const filePath = pathRaw.startsWith("/")
                ? pathRaw
                : `/${pathRaw}`;
              url = `${trimmedBase}${filePath}`;
            }
          }

          return {
            name: att.file_name || att.fileName || "attachment",
            url: url,
            size: "Server File",
            date: asset.assigned_date
              ? new Date(asset.assigned_date).toLocaleDateString()
              : "-",
            isServerFile: true,
            attachment_id: att.attachment_id,
          };
        });
        setAttachments(formattedAttachments);
      }
    }
  }, [isEdit, asset]);

  useEffect(() => {
    const loadMeta = async () => {
      try {
        const cats = await fetchCategoriesApi();
        setCategories(cats || []);
        const subs = await fetchSubcategoriesApi();
        setSubCategories(subs || []);
        const users = await getUsers({ page: 1, size: 100 });
        if (users?.users) {
          setUsersList(users.users);
        } else if (Array.isArray(users)) {
          setUsersList(users);
        }
      } catch (err) {
        console.error("Failed to load meta info:", err);
      }
    };
    loadMeta();
  }, []);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (
        usersDropdownRef.current &&
        !usersDropdownRef.current.contains(event.target as Node)
      ) {
        setShowUsersDropdown(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const handleFieldChange = (name: keyof FormDataType, value: string) => {
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setSelectedImage(file);
      const imageUrl = URL.createObjectURL(file);
      setImagePreview(imageUrl);
    }
  };

  const handleDrag = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === "dragenter" || e.type === "dragover") {
      setDragActive(true);
    } else if (e.type === "dragleave") {
      setDragActive(false);
    }
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      handleFiles(e.dataTransfer.files);
    }
  };

  const handleAttachmentChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      handleFiles(e.target.files);
    }
  };

  const handleFiles = (files: FileList) => {
    const newFiles = Array.from(files);
    setAttachmentFiles((prev) => [...prev, ...newFiles]);

    const newAttachments = newFiles.map((file) => {
      const url = URL.createObjectURL(file);
      const dateStr = new Date()
        .toLocaleDateString("en-GB", {
          day: "2-digit",
          month: "short",
          year: "numeric",
        })
        .replace(/ /g, "-");

      return {
        name: file.name,
        url: url,
        size: `${(file.size / 1024).toFixed(0)} KB`,
        date: dateStr,
      };
    });
    setAttachments((prev) => [...prev, ...newAttachments]);
  };

  const handleFormSubmit = () => {
    const fd = new FormData();

    if (selectedImage) {
      fd.append("item_image", selectedImage);
    }
    attachmentFiles.forEach((file) => {
      fd.append("attachments", file);
    });

    fd.append("asset_name", formData.asset_name);
    fd.append("status", formData.status);

    const cat = categories.find(
      (c) => (c.name || c.category_name) === formData.category,
    );
    fd.append(
      "category_id",
      cat ? String(cat.id || cat.category_id || "") : "",
    );

    const sub = subCategories.find(
      (s) => (s.name || s.sub_category_name) === formData.subCategory,
    );
    fd.append(
      "sub_category_id",
      sub ? String(sub.id || sub.sub_category_id || "") : "",
    );

    fd.append("brand", formData.brand);
    fd.append("model", formData.model);
    fd.append("serial_no", formData.serial);
    fd.append("asset_condition", formData.condition);
    fd.append("client_name", formData.client);
    fd.append("client_poc", formData.clientPOC);
    fd.append("sales_poc", formData.salesPOC);

    const user = usersList.find(
      (u) => (u.full_name || u.name) === formData.assignTo,
    );
    fd.append("assigned_to_user_id", user ? String(user.id || "") : "");
    if (formData.assignedDate) {
      fd.append("assigned_date", formData.assignedDate);
    }
    if (formData.expectedReturn) {
      fd.append("expected_return_date", formData.expectedReturn);
    }
    if (formData.actualReturn) {
      fd.append("return_date", formData.actualReturn);
    }

    const parsedLocation = parseInt(formData.location, 10);
    fd.append("location", String(isNaN(parsedLocation) ? 0 : parsedLocation));
    fd.append("table_location", formData.table);

    if (isEdit && asset?.client_asset_id) {
      fd.append("client_asset_id", asset.client_asset_id);
    }

    onSubmit(fd);
  };

  const categoryOptions = categories.map((c) => ({
    label: c.name || c.category_name || "",
    value: c.name || c.category_name || "",
  }));

  const selectedCategoryObj = categories.find(
    (c) => (c.name || c.category_name) === formData.category,
  );
  const selectedCategoryId = selectedCategoryObj
    ? selectedCategoryObj.id || selectedCategoryObj.category_id
    : null;

  const filteredSubCategories = selectedCategoryId
    ? subCategories.filter(
        (sub) => String(sub.category_id) === String(selectedCategoryId),
      )
    : [];

  const subCategoryOptions = filteredSubCategories.map((s) => ({
    label: s.name || s.sub_category_name || "",
    value: s.name || s.sub_category_name || "",
  }));

  return (
    <div className="flex-1 w-full text-left">
      {isEdit ? (
        <>
          <EditClientAssetBreadcrumbs
            assetId={asset?.display_id || asset?.client_asset_id || ""}
            onBack={() => window.location.reload()}
            onOverview={onBack}
          />
        </>
      ) : (
        <>
          <h1 className="text-xl font-semibold text-gray-800 mb-2">
            Add Client Asset
          </h1>
          <AddClientAssetBreadcrumbs onBack={onBack} />
        </>
      )}

      <div className="bg-white border border-gray-200 rounded-xl p-6 shadow-sm mt-4">
        <div className="mb-6">
          <p className="text-sm font-semibold text-gray-700 mb-2">
            Item Picture<span className="text-red-500">*</span>
          </p>

          <div className="relative w-[70px] h-[70px]">
            <div
              className="w-full h-full border rounded-lg flex items-center justify-center cursor-pointer overflow-hidden bg-gray-50 hover:bg-gray-100 transition-colors"
              onClick={() => imageFileInputRef.current?.click()}
            >
              {imagePreview ? (
                <img
                  src={imagePreview}
                  alt="uploaded"
                  className="w-full h-full object-cover"
                />
              ) : (
                <span className="text-xs text-gray-400">IMG</span>
              )}
            </div>

            {imagePreview && (
              <div className="absolute bottom-4 right-0 translate-x-1/2 translate-y-1/2 bg-white rounded-full p-1 shadow border cursor-pointer">
                <Pencil className="w-2.5 h-2.5 text-gray-600" />
              </div>
            )}

            <input
              type="file"
              ref={imageFileInputRef}
              onChange={handleImageUpload}
              className="hidden"
            />
          </div>
        </div>

        <h2 className="text-[15px] font-bold text-gray-800 mb-4">
          Basic Information
        </h2>

        <div className="grid grid-cols-2 gap-x-8 gap-y-4 mb-6">
          <InputFeild
            label="Asset name"
            type="text"
            placeholder="Lenovo ThinkPad P16"
            value={formData.asset_name}
            onChange={(e) => handleFieldChange("asset_name", e.target.value)}
            required
          />

          <CustomDropdown
            label="Status"
            placeholder="Select Status"
            options={["Assigned", "Returned"]}
            value={formData.status}
            onChange={(val) => handleFieldChange("status", val)}
            dropdownIcon={dropDownIcon}
            required
          />

          <CustomDropdown
            label="Category"
            placeholder="Select Category"
            options={categoryOptions}
            value={formData.category}
            onChange={(val) => {
              handleFieldChange("category", val);
              handleFieldChange("subCategory", "");
            }}
            dropdownIcon={dropDownIcon}
            required
          />

          <CustomDropdown
            label="Sub-Category"
            placeholder="Select Sub-Category"
            options={subCategoryOptions}
            value={formData.subCategory}
            onChange={(val) => handleFieldChange("subCategory", val)}
            dropdownIcon={dropDownIcon}
            required
          />

          <InputFeild
            label="Brand"
            type="text"
            placeholder="Lenovo"
            value={formData.brand}
            onChange={(e) => handleFieldChange("brand", e.target.value)}
            required
          />

          <InputFeild
            label="Model"
            type="text"
            placeholder="ThinkPad P16 Gen 4"
            value={formData.model}
            onChange={(e) => handleFieldChange("model", e.target.value)}
            required
          />

          <InputFeild
            label="Serial No."
            type="text"
            placeholder="PF2DFR72Y"
            value={formData.serial}
            onChange={(e) => handleFieldChange("serial", e.target.value)}
            required
          />

          <CustomDropdown
            label="Condition"
            placeholder="Select Condition"
            options={["Good", "Fair", "Critical"]}
            value={formData.condition}
            onChange={(val) => handleFieldChange("condition", val)}
            dropdownIcon={dropDownIcon}
            required
          />
        </div>
        <h2 className="text-[15px] font-bold text-gray-800 mb-4">
          Project Details
        </h2>

        <div className="mb-6 space-y-4">
          <InputFeild
            label="Client / Project name"
            type="text"
            placeholder="Lenovo/ThinkPad"
            value={formData.client}
            onChange={(e) => handleFieldChange("client", e.target.value)}
            required
          />

          <div className="grid grid-cols-2 gap-x-8 gap-y-4">
            <InputFeild
              label="Client POC"
              type="text"
              placeholder="Robert Brown"
              value={formData.clientPOC}
              onChange={(e) => handleFieldChange("clientPOC", e.target.value)}
              required
            />

            <InputFeild
              label="Sales POC"
              type="text"
              placeholder="Rishabh Patel"
              value={formData.salesPOC}
              onChange={(e) => handleFieldChange("salesPOC", e.target.value)}
              required
            />
          </div>
        </div>
        <div className="mb-6">
          <label className="text-[13px] font-semibold text-gray-700">
            Attachments<span className="text-red-500">*</span>
          </label>

          <div
            className={`mt-2 border-2 border-dashed rounded-lg p-6 flex flex-col items-center justify-center text-center cursor-pointer transition-colors ${
              dragActive
                ? "border-blue-500 bg-blue-50/20"
                : "border-gray-300 hover:border-gray-400"
            }`}
            onClick={() => attachmentsInputRef.current?.click()}
            onDragEnter={handleDrag}
            onDragOver={handleDrag}
            onDragLeave={handleDrag}
            onDrop={handleDrop}
          >
            <img
              src={assetUploadImg}
              alt="upload"
              className="w-[65px] h-[64px] mb-3 object-contain"
            />

            <p className="text-sm font-medium text-gray-600">
              Click to upload or drag and drop
            </p>
            <p className="text-xs text-gray-400 mt-1">
              You can upload up to 5 files(max. 10MB)
            </p>
          </div>

          <input
            type="file"
            ref={attachmentsInputRef}
            onChange={handleAttachmentChange}
            multiple
            className="hidden"
          />
          <div className="mt-3 space-y-2">
            {attachments.map((item, idx) => (
              <div
                key={idx}
                className="flex items-center justify-between border rounded-lg px-4 py-2 bg-white"
              >
                <div className="flex items-center gap-3">
                  <div className="w-8 h-8 bg-gray-100 rounded flex items-center justify-center">
                    <span className="text-gray-400 text-xs font-semibold">
                      IMG
                    </span>
                  </div>
                  <div className="text-left">
                    <p className="text-sm text-gray-700 font-medium">
                      {item.name}
                    </p>
                    <p className="text-xs text-gray-400">
                      Uploaded on : {item.date} ({item.size})
                    </p>
                  </div>
                </div>

                <div className="flex gap-3 text-gray-500">
                  <Eye
                    className="w-4 h-4 cursor-pointer hover:text-blue-500 transition-colors"
                    onClick={(e) => {
                      e.stopPropagation();
                      if (item.url && item.url !== "#") {
                        window.open(item.url, "_blank");
                      } else {
                        alert("Preview not available for this file.");
                      }
                    }}
                  />
                  <Download
                    className="w-4 h-4 cursor-pointer hover:text-blue-500 transition-colors"
                    onClick={(e) => {
                      e.stopPropagation();
                      if (item.url && item.url !== "#") {
                        const link = document.createElement("a");
                        link.href = item.url;
                        link.download = item.name;
                        document.body.appendChild(link);
                        link.click();
                        document.body.removeChild(link);
                      } else {
                        alert("Download not available for this file.");
                      }
                    }}
                  />
                  <Trash2
                    className="w-4 h-4 cursor-pointer hover:text-red-500 transition-colors"
                    onClick={async (e) => {
                      e.stopPropagation();
                      if (item.isServerFile && item.attachment_id) {
                        const confirmed = window.confirm(
                          "Are you sure you want to delete this attachment from the server?",
                        );
                        if (!confirmed) return;
                        try {
                          await deleteClientAssetAttachment(item.attachment_id);
                          alert("Attachment deleted from server successfully.");
                        } catch (err) {
                          console.error("Failed to delete attachment:", err);
                          alert("Failed to delete attachment from server.");
                          return;
                        }
                      }
                      setAttachments((prev) =>
                        prev.filter((_, i) => i !== idx),
                      );
                      setAttachmentFiles((prev) =>
                        prev.filter((_, i) => i !== idx),
                      );
                    }}
                  />
                </div>
              </div>
            ))}
          </div>
        </div>

        <h2 className="text-[15px] font-bold text-gray-800 mb-4">
          Assignment Details
        </h2>

        <div className="grid grid-cols-2 gap-x-8 gap-y-4 mb-6">
          <div
            className="flex flex-col gap-1.5 text-left relative"
            ref={usersDropdownRef}
          >
            <label className="block text-sm font-medium text-gray-900 mb-1 font-inter">
              Assign To <span className="text-red-500">*</span>
            </label>
            <Search
              value={showUsersDropdown ? usersSearchQuery : formData.assignTo}
              onChange={(e) => {
                setUsersSearchQuery(e.target.value);
                setShowUsersDropdown(true);
              }}
              placeholder="Search employee..."
              variant="page"
              className="w-full"
            />
            {showUsersDropdown && (
              <div className="absolute top-[62px] left-0 z-50 w-full bg-white border border-gray-200 rounded-lg shadow-lg max-h-48 overflow-y-auto">
                {usersList
                  .filter((user) => {
                    const userName = user.full_name || user.name || "";
                    return userName
                      .toLowerCase()
                      .includes(usersSearchQuery.toLowerCase());
                  })
                  .map((user) => {
                    const userName = user.full_name || user.name || "";
                    return (
                      <div
                        key={user.id}
                        onClick={() => {
                          handleFieldChange("assignTo", userName);
                          setShowUsersDropdown(false);
                        }}
                        className="px-4 py-2 hover:bg-blue-50 cursor-pointer text-sm text-gray-700 font-inter text-left animate-fadeIn"
                      >
                        {userName}
                      </div>
                    );
                  })}
                {usersList.filter((user) => {
                  const userName = user.full_name || user.name || "";
                  return userName
                    .toLowerCase()
                    .includes(usersSearchQuery.toLowerCase());
                }).length === 0 && (
                  <div className="px-4 py-2 text-sm text-gray-400 font-inter text-left">
                    No employees found
                  </div>
                )}
              </div>
            )}
          </div>

          <DatePicker
            label="Assigned Date"
            placeholder="Pick a date"
            value={formData.assignedDate}
            onChange={(e) => handleFieldChange("assignedDate", e.target.value)}
            required
          />
          <DatePicker
            label="Expected Return Date"
            placeholder="Pick a date"
            value={formData.expectedReturn}
            onChange={(e) =>
              handleFieldChange("expectedReturn", e.target.value)
            }
            required
          />
          <DatePicker
            label="Actual Return Date"
            placeholder="Pick a date"
            value={formData.actualReturn}
            onChange={(e) => handleFieldChange("actualReturn", e.target.value)}
          />

          <InputFeild
            label="Location"
            type="text"
            placeholder="Office no. 1, 2, 3"
            value={formData.location}
            onChange={(e) => handleFieldChange("location", e.target.value)}
            required
          />

          <InputFeild
            label="Table"
            type="text"
            placeholder="T-13"
            value={formData.table}
            onChange={(e) => handleFieldChange("table", e.target.value)}
            required
          />
        </div>

        <div className="flex justify-end mt-6">
          <Button
            onclick={handleFormSubmit}
            className="bg-blue-600 text-white px-6 py-2 rounded-lg hover:bg-blue-700 transition-colors font-medium text-sm"
            text={isEdit ? "Update" : "Add"}
          />
        </div>
      </div>
    </div>
  );
};

export default ClientAssetForm;
