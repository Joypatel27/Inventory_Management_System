import React, { useState, useEffect } from "react";
import { useDispatch, useSelector } from "react-redux";
import type { RootState } from "../../../app/store";
import emptyImg from "../../../assets/userfilterempty.svg";
import { getUsers, type UserResponse } from "../../../services/userApi";
import {
  setActiveTab,
  setSearchQuery,
  addSelectedName,
  removeSelectedName,
  toggleRole,
  removeRole,
  toggleDepartment,
  removeDepartment,
  toggleStatus,
  removeStatus,
  clearAllFilters,
  type User,
} from "../../../features/user/userSlice";
import {
  LayoutGrid,
  SquareUserRound,
  MonitorSpeaker,
  BadgeCheck,
  Search,
  X,
  Check,
} from "lucide-react";

const ROLES = ["Employee", "Support Engineer"];
const DEPARTMENTS = [
  "Sales",
  "Marketing",
  "Designing",
  "Accounts",
  "Developer",
];
const STATUSES = ["Active", "Inactive"];

interface UserFilterProps {
  onClose: () => void;
  onApply: (filters: {
    roles: string[];
    departments: string[];
    statuses: string[];
    names: User[];
  }) => void;
  departments?: { id: string; name: string }[];
}

const UserFilter = ({ onClose, onApply, departments }: UserFilterProps) => {
  const dispatch = useDispatch();

  const {
    activeTab,
    searchQuery,
    selectedNames,
    selectedRoles,
    selectedDepartments,
    selectedStatuses,
  } = useSelector((state: RootState) => state.userFilter);

  const [allUsers, setAllUsers] = useState<User[]>([]);
  const [debouncedSearch, setDebouncedSearch] = useState("");
  const [isSearching, setIsSearching] = useState(false);

  // Debounce the searchQuery
  useEffect(() => {
    if (activeTab !== "Name") return;
    const handler = setTimeout(() => {
      setDebouncedSearch(searchQuery);
    }, 300);
    return () => clearTimeout(handler);
  }, [searchQuery, activeTab]);

  // Fetch from backend when debouncedSearch changes
  useEffect(() => {
    if (activeTab !== "Name") return;

    if (debouncedSearch.trim() === "") {
      setAllUsers([]);
      return;
    }

    const fetchResults = async () => {
      setIsSearching(true);
      try {
        const res = await getUsers({
          page: 1,
          size: 50,
          search: debouncedSearch,
        });
        const converted = res.users.map((u: UserResponse) => {
          const names = u.name.trim().split(/\s+/);
          const initials =
            names.length > 1
              ? (names[0][0] + names[names.length - 1][0]).toUpperCase()
              : (names[0][0] || "").toUpperCase();
          return {
            id: u.id,
            name: u.name,
            role: u.role,
            email: u.email,
            initials,
          };
        });
        setAllUsers(converted);
      } catch (err) {
        console.error("Failed to search users:", err);
      } finally {
        setIsSearching(false);
      }
    };

    fetchResults();
  }, [debouncedSearch, activeTab]);

  const activeDepartments =
    departments && departments.length > 0
      ? departments.map((d) => d.name)
      : DEPARTMENTS;

  const filteredUsers = allUsers.filter((u) =>
    u.name.toLowerCase().includes(searchQuery.toLowerCase()),
  );

  // Computed state for active tab placeholder
  const getSearchPlaceholder = () => {
    switch (activeTab) {
      case "Name":
        return "Search developer...";
      case "Role":
        return "Search role...";
      case "Department":
        return "Search Brand...";
      case "Status":
        return "Search sub-categories...";
      default:
        return "Search...";
    }
  };

  const handleClearAll = () => {
    dispatch(clearAllFilters());
    onApply({
      roles: [],
      departments: [],
      statuses: [],
      names: [],
    });
  };

  const renderSidebarItem = (
    label: string,
    Icon: React.ComponentType<{ className?: string }>,
    tabName: "Name" | "Role" | "Department" | "Status",
  ) => {
    const isActive = activeTab === tabName;

    let tabCount = 0;
    if (tabName === "Name") tabCount = selectedNames.length;
    else if (tabName === "Role") tabCount = selectedRoles.length;
    else if (tabName === "Department") tabCount = selectedDepartments.length;
    else if (tabName === "Status") tabCount = selectedStatuses.length;

    return (
      <button
        onClick={() => dispatch(setActiveTab(tabName))}
        className={`w-full flex items-center justify-between px-4 py-3 rounded-lg text-[15px] font-medium transition-colors ${
          isActive
            ? "bg-[#f0f5ff] text-[#2563eb]"
            : "text-[#111827] hover:bg-gray-50"
        }`}
      >
        <div className="flex items-center gap-3">
          <Icon
            className={`w-5 h-5 ${isActive ? "text-[#2563eb]" : "text-gray-600"}`}
          />
          <span>{label}</span>
        </div>
        {tabCount > 0 && (
          <span
            className={`rounded-full w-5 h-5 text-[11px] flex items-center justify-center font-bold shrink-0 ${
              isActive ? "bg-[#2563eb] text-white" : "bg-gray-100 text-gray-600"
            }`}
          >
            {tabCount}
          </span>
        )}
      </button>
    );
  };

  const TopSelectedPills = ({
    items,
    onRemove,
  }: {
    items: string[];
    onRemove: (item: string) => void;
  }) => {
    if (items.length === 0) return null;
    return (
      <div className="flex flex-wrap gap-2 mb-4 px-6">
        {items.map((item) => (
          <div
            key={item}
            className="flex items-center gap-1.5 px-3 py-1 bg-[#f0f5ff] border border-[#dbeafe] text-[#2563eb] rounded-full text-sm font-medium"
          >
            {item}
            <button
              onClick={() => onRemove(item)}
              className="hover:bg-[#dbeafe] rounded-full p-0.5 transition-colors"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          </div>
        ))}
      </div>
    );
  };

  const SelectedUsersPills = () => {
    if (selectedNames.length === 0) return null;
    return (
      <div className="flex flex-wrap gap-2 mb-4 px-6">
        {selectedNames.map((user) => (
          <div
            key={user.id}
            className="flex items-center gap-1.5 px-3 py-1 bg-[#f0f5ff] border border-[#dbeafe] text-[#2563eb] rounded-full text-sm font-medium"
          >
            {user.name}
            <button
              onClick={() => dispatch(removeSelectedName(user.id))}
              className="hover:bg-[#dbeafe] rounded-full p-0.5 transition-colors"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          </div>
        ))}
      </div>
    );
  };

  const renderNamesList = () => {
    if (selectedNames.length === 0) {
      return (
        <div className="flex-1 flex flex-col items-center justify-center pt-10">
          <div className="relative w-[300px] h-[210px] flex items-center justify-center mb-0">
            {/* Central Blue Icon */}
            <div className="relative flex-1 flex items-center justify-center">
              <img
                src={emptyImg}
                alt="empty"
                className="max-w-[500px] w-full h-auto object-contain"
              />
            </div>
          </div>
        </div>
      );
    }

    return (
      <div className="flex flex-col gap-3 px-6 pb-4">
        {selectedNames.map((user) => {
          return (
            <div
              key={user.id}
              onClick={() => {
                dispatch(removeSelectedName(user.id));
              }}
              className="flex items-center justify-between p-3 border border-gray-200 hover:border-[#2563eb] rounded-lg cursor-pointer transition-all bg-white"
            >
              <div className="flex items-center gap-4">
                <div className="w-10 h-10 rounded-full bg-[#1e3a8a] text-white flex items-center justify-center text-sm font-medium shrink-0">
                  {user.initials}
                </div>
                <div className="text-left">
                  <h4 className="text-[15px] font-medium text-gray-900 leading-tight">
                    {user.name}
                  </h4>
                  <p className="text-[13px] text-gray-500">
                    {user.id} • {user.role}
                  </p>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    );
  };

  const CheckboxList = ({
    items,
    selectedItems,
    onToggle,
  }: {
    items: string[];
    selectedItems: string[];
    onToggle: (item: string) => void;
  }) => {
    const isAllSelected = selectedItems.length === 0;

    return (
      <div className="px-6 flex flex-col gap-4">
        <label className="flex items-center gap-3 cursor-pointer group">
          <div
            className={`w-5 h-5 rounded border flex items-center justify-center transition-colors ${
              isAllSelected
                ? "bg-[#2563eb] border-[#2563eb]"
                : "border-gray-300 group-hover:border-[#2563eb]"
            }`}
          >
            {isAllSelected && (
              <Check className="w-3.5 h-3.5 text-white" strokeWidth={3} />
            )}
          </div>
          <span className="text-[15px] text-[#374151]">All</span>
          <input
            type="checkbox"
            className="hidden"
            checked={isAllSelected}
            onChange={() => onToggle("All")}
          />
        </label>

        {items.map((item) => {
          const isSelected = selectedItems.includes(item);
          return (
            <label
              key={item}
              className="flex items-center gap-3 cursor-pointer group"
            >
              <div
                className={`w-5 h-5 rounded border flex items-center justify-center transition-colors ${
                  isSelected
                    ? "bg-[#2563eb] border-[#2563eb]"
                    : "border-gray-300 group-hover:border-[#2563eb]"
                }`}
              >
                {isSelected && (
                  <Check className="w-3.5 h-3.5 text-white" strokeWidth={3} />
                )}
              </div>
              <span className="text-[15px] text-[#374151]">{item}</span>
              <input
                type="checkbox"
                className="hidden"
                checked={isSelected}
                onChange={() => onToggle(item)}
              />
            </label>
          );
        })}
      </div>
    );
  };

  return (
    <div
      className="fixed inset-0 z-[100] flex items-center justify-center bg-black/60 p-4"
      onClick={onClose}
    >
      <div
        className="bg-white rounded-xl shadow-2xl w-[650px] h-[450px] flex overflow-hidden border border-gray-200"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Left Sidebar */}
        <div className="w-[200px] border-r border-gray-200 bg-white flex flex-col p-6">
          <h2 className="text-[21px] font-bold text-[#111827] mb-6">Filter</h2>
          <div className="flex flex-col gap-1">
            {renderSidebarItem("Name", LayoutGrid, "Name")}
            {renderSidebarItem("Role", SquareUserRound, "Role")}
            {renderSidebarItem("Department", MonitorSpeaker, "Department")}
            {renderSidebarItem("Status", BadgeCheck, "Status")}
          </div>
        </div>

        {/* Right Content */}
        <div className="flex-1 flex flex-col bg-[#fafafa]/50">
          {/* Header / Search */}
          <div className="p-5 pb-3 bg-white border-b border-white z-20 sticky top-0">
            <div className="relative w-full">
              <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                <Search className="w-4 h-5 text-gray-400" />
              </div>
              <input
                type="text"
                placeholder={getSearchPlaceholder()}
                value={searchQuery}
                onChange={(e) => dispatch(setSearchQuery(e.target.value))}
                className="w-full pl-10 pr-4 py-2.5 bg-white border border-gray-200 rounded-lg text-[14px] text-gray-900 placeholder-gray-400 focus:outline-none focus:ring-1 focus:ring-blue-500 focus:border-blue-500 shadow-sm transition-all"
              />
              {/* Absolute Search Dropdown overlay for Name tab */}
              {activeTab === "Name" && searchQuery.trim() !== "" && (
                <div className="absolute left-0 right-0 top-full mt-1.5 bg-white border border-gray-200 rounded-lg shadow-xl z-[60] max-h-60 overflow-y-auto">
                  {isSearching ? (
                    <div className="flex items-center justify-center p-4">
                      <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-[#2563eb]" />
                      <span className="ml-2 text-sm text-gray-500">
                        Searching...
                      </span>
                    </div>
                  ) : filteredUsers.length === 0 ? (
                    <div className="p-4 text-center text-sm text-gray-500">
                      No matching users found
                    </div>
                  ) : (
                    <div className="py-1">
                      {filteredUsers.map((user) => {
                        const isSelected = selectedNames.some(
                          (u) => u.id === user.id,
                        );
                        return (
                          <div
                            key={user.id}
                            onClick={() => {
                              if (isSelected) {
                                dispatch(removeSelectedName(user.id));
                              } else {
                                dispatch(addSelectedName(user));
                              }
                              dispatch(setSearchQuery("")); // Reset search input and close dropdown
                            }}
                            className="flex items-center justify-between px-4 py-2.5 hover:bg-[#f0f5ff]/40 cursor-pointer transition-colors border-b border-gray-50 last:border-0"
                          >
                            <div className="flex items-center gap-3">
                              <div className="w-8 h-8 rounded-full bg-[#1e3a8a] text-white flex items-center justify-center text-xs font-semibold shrink-0">
                                {user.initials}
                              </div>
                              <div className="text-left">
                                <p className="text-[14px] font-medium text-gray-900 leading-none">
                                  {user.name}
                                </p>
                                <p className="text-[12px] text-gray-500 mt-1">
                                  {user.role}
                                </p>
                              </div>
                            </div>
                            {isSelected && (
                              <Check
                                className="w-4 h-4 text-[#2563eb]"
                                strokeWidth={3}
                              />
                            )}
                          </div>
                        );
                      })}
                    </div>
                  )}
                </div>
              )}
            </div>
          </div>

          <div className="w-full bg-white border-b border-gray-100 flex-shrink-0">
            {activeTab === "Name" && <SelectedUsersPills />}
            {activeTab === "Role" && (
              <TopSelectedPills
                items={selectedRoles}
                onRemove={(role) => dispatch(removeRole(role))}
              />
            )}
            {activeTab === "Department" && (
              <TopSelectedPills
                items={selectedDepartments}
                onRemove={(dept) => dispatch(removeDepartment(dept))}
              />
            )}
            {activeTab === "Status" && (
              <TopSelectedPills
                items={selectedStatuses}
                onRemove={(status) => dispatch(removeStatus(status))}
              />
            )}
          </div>

          {/* Dynamic Content Area */}
          <div className="flex-1 overflow-y-auto bg-white pt-2">
            {activeTab === "Name" && renderNamesList()}

            {activeTab === "Role" && (
              <CheckboxList
                items={ROLES}
                selectedItems={selectedRoles}
                onToggle={(role) => dispatch(toggleRole(role))}
              />
            )}

            {activeTab === "Department" && (
              <CheckboxList
                items={activeDepartments}
                selectedItems={selectedDepartments}
                onToggle={(dept) => dispatch(toggleDepartment(dept))}
              />
            )}

            {activeTab === "Status" && (
              <CheckboxList
                items={STATUSES}
                selectedItems={selectedStatuses}
                onToggle={(status) => dispatch(toggleStatus(status))}
              />
            )}
          </div>

          {/* Footer Line separating lists from buttons */}
          <div className="h-px bg-gray-100 w-full" />

          {/* Bottom Actions */}
          <div className="p-6 bg-white flex items-center justify-between">
            <button
              onClick={handleClearAll}
              className="text-[14px] font-medium text-gray-500 hover:text-gray-900 transition-colors"
            >
              Clear all
            </button>
            <button
              onClick={() => {
                onApply({
                  roles: selectedRoles,
                  departments: selectedDepartments,
                  statuses: selectedStatuses,
                  names: selectedNames,
                });
                onClose();
              }}
              className="px-5 py-1.5 bg-[#2563eb] text-white text-[13px] font-medium rounded-lg hover:bg-blue-700 transition-colors shadow-sm"
            >
              Apply Filters
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default UserFilter;
