import { useState, useEffect } from "react";
import { Paperclip, Plus, Eye, Download, Trash2 } from "lucide-react";
import AddAttachmentMenu from "./addattachmentmenu";
import DeleteAttachmentCard from "./deleteattachments";
import { useDispatch } from "react-redux";
import type { AppDispatch } from "../../../app/store";
import {
  fetchClientAssetByIdThunk,
  setSelectedAsset,
} from "../clientAssetsSlice";
import { showToast } from "../../../components/ui/Toast";
import {
  deleteClientAssetAttachment,
  uploadClientAssetAttachment,
} from "../../../services/clientAssetsApi";

const formatDate = (dateStr: string | null | undefined) => {
  if (!dateStr) return "—";
  try {
    const d = new Date(dateStr);
    if (isNaN(d.getTime())) return dateStr;
    const day = String(d.getDate()).padStart(2, "0");
    const months = [
      "Jan",
      "Feb",
      "Mar",
      "Apr",
      "May",
      "Jun",
      "Jul",
      "Aug",
      "Sep",
      "Oct",
      "Nov",
      "Dec",
    ];
    const month = months[d.getMonth()];
    const year = d.getFullYear();
    return `${day}-${month}-${year}`;
  } catch (e) {
    return dateStr;
  }
};

const Attachments = ({ asset }: any) => {
  const dispatch = useDispatch<AppDispatch>();
  const [showModal, setShowModal] = useState(false);
  const [attachments, setAttachments] = useState<any[]>([]);

  useEffect(() => {
    if (asset?.attachments) {
      setAttachments(asset.attachments);
    }
  }, [asset]);

  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [deleteIndex, setDeleteIndex] = useState<number | null>(null);

  const getAttachmentUrl = (filePath: string) => {
    if (!filePath) return "";
    const pathRaw = filePath.replace(/\\/g, "/");
    if (pathRaw.startsWith("http://") || pathRaw.startsWith("https://")) {
      return pathRaw;
    }
    const baseUrl = import.meta.env.VITE_BASE_URL || "";
    const trimmedBase = baseUrl.endsWith("/") ? baseUrl.slice(0, -1) : baseUrl;
    const fp = pathRaw.startsWith("/") ? pathRaw : `/${pathRaw}`;
    return `${trimmedBase}${fp}`;
  };

  const getPreviewUrl = (item: any) => {
    if (item.preview) return item.preview;
    if (item.file_type?.startsWith("image/") && item.file_path) {
      return getAttachmentUrl(item.file_path);
    }
    return "/src/assets/file.png";
  };

  const handleView = (item: any) => {
    const url = item.preview || getAttachmentUrl(item.file_path);
    if (url) window.open(url, "_blank");
  };

  const handleDownload = (item: any) => {
    const url = item.preview || getAttachmentUrl(item.file_path);
    const name = item.file_name || item.name || "attachment";
    if (!url) return;
    const link = document.createElement("a");
    link.href = url;
    link.setAttribute("download", name);
    link.setAttribute("target", "_blank");
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const handleAddAttachment = async (files: File[]) => {
    if (!asset?.client_asset_id || files.length === 0) return;
    try {
      for (const file of files) {
        await uploadClientAssetAttachment(asset.client_asset_id, file);
      }
      const fullAsset = await dispatch(
        fetchClientAssetByIdThunk(asset.client_asset_id),
      ).unwrap();
      dispatch(setSelectedAsset(fullAsset));

      showToast({
        message: `${files.length} attachment${files.length > 1 ? "s" : ""} added successfully.`,
        type: "success",
      });
      setShowModal(false);
    } catch (err) {
      console.error("Upload failed:", err);
      showToast({ message: "Failed to add attachments .", type: "error" });
    }
  };

  const confirmDelete = async () => {
    if (deleteIndex !== null) {
      const itemToDelete = attachments[deleteIndex];
      if (itemToDelete.attachment_id) {
        try {
          await deleteClientAssetAttachment(itemToDelete.attachment_id);
          showToast({
            message: "Attachment deleted successfully.",
            type: "success",
          });
        } catch (err) {
          console.error("Failed to delete attachment:", err);
          showToast({
            message: "Failed to delete attachment.",
            type: "error",
          });
          setShowDeleteModal(false);
          setDeleteIndex(null);
          return;
        }
      }

      setAttachments((prev) => prev.filter((_, i) => i !== deleteIndex));
    }

    setShowDeleteModal(false);
    setDeleteIndex(null);
  };

  return (
    <>
      <div className="bg-white border border-gray-200 rounded-xl shadow-sm">
        <div className="flex items-center justify-between p-3 border-b border-gray-100">
          <div className="flex items-center gap-2">
            <Paperclip className="w-4 h-4 text-blue-500" />
            <h2 className="text-[14px] font-semibold text-gray-800">
              Attachments
            </h2>
          </div>

          {asset?.status?.toLowerCase() !== "returned" && (
            <button
              onClick={() => setShowModal(true)}
              className="bg-blue-600 text-white p-1 rounded"
            >
              <Plus className="w-4 h-4" />
            </button>
          )}
        </div>
        <div className="p-3 space-y-2">
          {attachments.length === 0 ? (
            <p className="text-gray-500 text-[13px] text-center py-4">
              No attachments uploaded
            </p>
          ) : (
            attachments.map((item, i) => {
              const name = item.file_name || item.name || "Attachment";
              const dateStr =
                item.date ||
                (asset?.assigned_date ? formatDate(asset.assigned_date) : "—");
              return (
                <div
                  key={i}
                  className="flex justify-between items-center border rounded-lg p-3"
                >
                  <div className="flex items-center gap-3">
                    <img
                      src={getPreviewUrl(item)}
                      alt={name}
                      className="w-8 h-8 rounded-lg object-cover border border-gray-200"
                    />

                    <div>
                      <p className="text-[13px] text-gray-800">{name}</p>

                      <p className="text-[11px] text-gray-400">
                        Uploaded on : {dateStr}
                      </p>
                    </div>
                  </div>

                  <div className="flex gap-3 text-gray-500">
                    <Eye
                      onClick={() => handleView(item)}
                      className="w-4 h-4 cursor-pointer hover:text-blue-600"
                    />
                    <Download
                      onClick={() => handleDownload(item)}
                      className="w-4 h-4 cursor-pointer hover:text-blue-600"
                    />
                    {asset?.status?.toLowerCase() !== "returned" && (
                      <Trash2
                        onClick={() => {
                          setDeleteIndex(i);
                          setShowDeleteModal(true);
                        }}
                        className="w-4 h-4 cursor-pointer hover:text-red-500"
                      />
                    )}
                  </div>
                </div>
              );
            })
          )}
        </div>
      </div>

      {showModal && (
        <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50">
          <AddAttachmentMenu
            onClose={() => setShowModal(false)}
            onAdd={handleAddAttachment}
          />
        </div>
      )}

      {showDeleteModal && (
        <DeleteAttachmentCard
          onCancel={() => setShowDeleteModal(false)}
          onDelete={confirmDelete}
        />
      )}
    </>
  );
};

export default Attachments;
