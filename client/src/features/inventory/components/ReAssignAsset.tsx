import React, { useState, useEffect, useRef } from "react";
import { X, Search } from "lucide-react";
import Button from "../../../components/ui/Button";
import InputFeild from "../../../components/ui/InputFeild";
import { getUsers } from "../../../services/userApi";
import { assignAssetApi, reassignAssetApi } from "../../../services/inventoryApi";
import { showToast } from "../../../components/ui/Toast";

interface ReassignAssetModalProps {
  isOpen: boolean;
  onClose: () => void;
  mode?: "assign" | "reassign";
  item: any;
  onSuccess?: () => void;
}

const ReassignAssetModal: React.FC<ReassignAssetModalProps> = ({
  isOpen,
  onClose,
  mode = "reassign",
  item,
  onSuccess,
}) => {
  if (!isOpen) return null;

  const isAssign = mode === "assign";

  const [usersList, setUsersList] = useState<any[]>([]);
  const [searchQuery, setSearchQuery] = useState("");
  const [showDropdown, setShowDropdown] = useState(false);
  const [selectedUser, setSelectedUser] = useState<{ id: string; name: string } | null>(null);

  const [assignedDate, setAssignedDate] = useState(() => new Date().toISOString().split("T")[0]);
  const [location, setLocation] = useState("");
  const [tableNo, setTableNo] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const dropdownRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const fetchUsers = async () => {
      try {
        const res = await getUsers({ page: 1, size: 100 });
        if (res && res.users) {
          setUsersList(res.users);
        }
      } catch (err) {
        console.error("Failed to fetch users:", err);
      }
    };
    fetchUsers();
  }, [isOpen]);

  useEffect(() => {
    if (isOpen && item) {
      if (mode === "reassign") {
        if (item.assignedTo) {
          setSelectedUser({
            id: item.assignedTo,
            name: item.assignedUserName || "",
          });
        }
        setLocation(item.location || "");
        setTableNo(item.tableNo || "");
      } else {
        setSelectedUser(null);
        setLocation("");
        setTableNo("");
      }
      setAssignedDate(new Date().toISOString().split("T")[0]);
    }
  }, [isOpen, item, mode]);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setShowDropdown(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, []);

  const handleSubmit = async () => {
    if (!selectedUser) {
      showToast({ message: "Please select an employee", type: "error" });
      return;
    }
    if (!location.trim()) {
      showToast({ message: "Please enter Office No.", type: "error" });
      return;
    }
    if (!tableNo.trim()) {
      showToast({ message: "Please enter Table No.", type: "error" });
      return;
    }

    try {
      setSubmitting(true);
      const payload = {
        asset_id: item.assetId,
        assigned_to: selectedUser.id,
        assigned_date: assignedDate,
        location: location,
        table_no: tableNo,
      };

      if (isAssign) {
        await assignAssetApi(payload);
        showToast({ message: "Asset assigned successfully", type: "success" });
      } else {
        await reassignAssetApi(payload);
        showToast({ message: "Asset reassigned successfully", type: "success" });
      }
      onSuccess?.();
      onClose();
    } catch (err) {
      console.error(err);
      showToast({
        message: isAssign ? "Failed to assign asset" : "Failed to reassign asset",
        type: "error",
      });
    } finally {
      setSubmitting(false);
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
                {isAssign ? "Assign Asset" : "Reassign Asset"}
              </h2>
              <p className="text-[13px] text-gray-500">
                Enter target employee details below to {isAssign ? "assign" : "reassign"} this asset.
              </p>
            </div>
            <button onClick={onClose} className="text-gray-400 hover:text-gray-600 mt-1">
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Content */}
        <div className="p-5">
          <div className="grid grid-cols-2 gap-x-6 gap-y-4">
            {/* Assigned To - User Search Dropdown */}
            <div ref={dropdownRef} className="flex flex-col gap-1 relative">
              <label className="text-sm font-medium text-gray-700 font-inter">
                Assigned To<span className="text-red-500">*</span>
              </label>
              <div className="relative">
                <Search className="w-4 h-4 text-gray-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  type="text"
                  placeholder="Search employee..."
                  value={showDropdown ? searchQuery : (selectedUser?.name || "")}
                  onChange={(e) => {
                    setSearchQuery(e.target.value);
                    setShowDropdown(true);
                  }}
                  onFocus={() => {
                    setSearchQuery("");
                    setShowDropdown(true);
                  }}
                  className="w-full border border-gray-200 rounded-lg pl-9 pr-3 py-2 text-sm text-gray-700 outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500 font-inter"
                />
              </div>
              {showDropdown && (
                <div className="absolute top-[62px] left-0 z-50 w-full bg-white border border-gray-200 rounded-lg shadow-lg max-h-48 overflow-y-auto">
                  {usersList
                    .filter((user) => {
                      const userName = user.full_name || user.name || "";
                      return userName
                        .toLowerCase()
                        .includes(searchQuery.toLowerCase());
                    })
                    .map((user) => {
                      const userName = user.full_name || user.name || "";
                      return (
                        <div
                          key={user.id}
                          onClick={() => {
                            setSelectedUser({
                              id: user.id, // real user_id for API calls
                              name: userName,
                            });
                            setShowDropdown(false);
                          }}
                          className="px-4 py-2 hover:bg-blue-50 cursor-pointer text-sm text-gray-700 font-inter"
                        >
                          {userName}
                        </div>
                      );
                    })}
                  {usersList.filter((user) => {
                    const userName = user.full_name || user.name || "";
                    return userName
                      .toLowerCase()
                      .includes(searchQuery.toLowerCase());
                  }).length === 0 && (
                    <div className="px-4 py-2 text-sm text-gray-400 font-inter">
                      No users found
                    </div>
                  )}
                </div>
              )}
            </div>

            <InputFeild
              label="Assigned Date"
              type="date"
              placeholder="Pick a date"
              value={assignedDate}
              onChange={(e) => setAssignedDate(e.target.value)}
              required
            />

            <InputFeild
              label="Office No."
              type="text"
              placeholder="Office no. 1,2,3"
              value={location}
              onChange={(e) => setLocation(e.target.value)}
              required
            />

            <InputFeild
              label="Table No"
              type="text"
              placeholder="Enter table no."
              value={tableNo}
              onChange={(e) => setTableNo(e.target.value)}
              required
            />
          </div>
        </div>

        {/* Footer */}
        <div className="p-4 flex justify-end gap-3 mt-4">
          <Button
            variant="outline"
            text="Cancel"
            onClick={onClose}
            disabled={submitting}
            className="h-9 px-6 text-sm !text-blue-600 !border-blue-600"
          />
          <Button
            variant="primary"
            text={isAssign ? "Assign" : "Reassign"}
            onClick={handleSubmit}
            disabled={submitting}
            className="h-9 px-6 text-sm"
          />
        </div>
      </div>
    </div>
  );
};

export default ReassignAssetModal;
