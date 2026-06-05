import React from "react";
import { Search } from "lucide-react";
import InputFeild from "../../../components/ui/InputFeild";
import { type FormState } from "./useAddInventory";

interface AssignmentDetailsSectionProps {
  formData: FormState;
  validationErrors: Record<string, string>;
  handleChange: (field: keyof FormState, value: string) => void;
  setFormData: React.Dispatch<React.SetStateAction<FormState>>;
  dropdownRef: React.RefObject<HTMLDivElement | null>;
  searchQuery: string;
  setSearchQuery: (query: string) => void;
  showDropdown: boolean;
  setShowDropdown: (show: boolean) => void;
  usersList: any[];
}

export const AssignmentDetailsSection: React.FC<
  AssignmentDetailsSectionProps
> = ({
  formData,
  validationErrors,
  handleChange,
  setFormData,
  dropdownRef,
  searchQuery,
  setSearchQuery,
  showDropdown,
  setShowDropdown,
  usersList,
}) => {
  return (
    <div>
      <h3 className="font-semibold text-gray-800 mb-4 font-inter text-[15px]">
        Assignment Details
      </h3>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-x-8 gap-y-3">
        <div ref={dropdownRef} className="flex flex-col gap-1 relative">
          <label className="text-sm font-medium text-gray-700 font-inter">
            Assign to
          </label>
          <div className="relative">
            <Search className="w-4 h-4 text-gray-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="text"
              placeholder="Search Employee"
              value={showDropdown ? searchQuery : formData.assignTo}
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
                        setFormData((prev) => ({
                          ...prev,
                          assignTo: userName,
                          assignedToUserId: user.id, // real user_id for API calls
                        }));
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
          value={formData.assignedDate}
          onChange={(e) => handleChange("assignedDate", e.target.value)}
        />

        <div>
          <InputFeild
            label="Location"
            type="text"
            placeholder="Office no. 1,2,3"
            value={formData.location}
            onChange={(e) => handleChange("location", e.target.value)}
          />
          {validationErrors.location && (
            <p className="text-sm text-red-600 mt-1">
              {validationErrors.location}
            </p>
          )}
        </div>

        <div>
          <InputFeild
            label="Table"
            type="text"
            placeholder="T-ST-27-3"
            value={formData.table}
            onChange={(e) => handleChange("table", e.target.value)}
          />
          {validationErrors.table && (
            <p className="text-sm text-red-600 mt-1">
              {validationErrors.table}
            </p>
          )}
        </div>
      </div>
    </div>
  );
};

export default AssignmentDetailsSection;
