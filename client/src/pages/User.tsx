import { useState, useEffect } from "react";
import {
  getUsers,
  deleteUser,
  updateUser,
  createUser,
  getDepartments,
  type UserResponse,
} from "../services/userApi";

import AddUserButton from "../features/user/components/addUserbutton";
import FilterButton from "../features/user/components/filter";
import UserTable from "../features/user/components/userTable";
import DataDropdownButton from "../features/user/components/datadropdown";
import Pagination from "../features/user/components/pagination";
import UserSearch from "../features/user/components/userSearch";
import DeleteUserCard from "../features/user/components/deleteUserCard";
import UserFilter from "../features/user/components/userFilter";
import EditUserForm from "../features/user/components/useredit";
import AddUserForm from "../features/user/components/useradd";
import UserProfile from "../features/user/components/userprofile";

const User = () => {
  const [showFilter, setShowFilter] = useState(false);
  const [editingUser, setEditingUser] = useState<UserResponse | null>(null);
  const [isAddingUser, setIsAddingUser] = useState(false);
  const [viewUser, setViewUser] = useState<UserResponse | null>(null);
  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);
  const [searchVal, setSearchVal] = useState("");
  const [debouncedSearch, setDebouncedSearch] = useState("");
  const [appliedFilters, setAppliedFilters] = useState({
    roles: [] as string[],
    departments: [] as string[],
    statuses: [] as string[],
    names: [] as any[],
  });
  const [sortBy, setSortBy] = useState<string>("display_id");
  const [sortOrder, setSortOrder] = useState<"asc" | "desc">("asc");
  const [showToast, setShowToast] = useState(false);
  const [toastMessage, setToastMessage] = useState("");
  const [toastType, setToastType] = useState<"success" | "error">("success");
  const [users, setUsers] = useState<UserResponse[]>([]);
  const [totalUsers, setTotalUsers] = useState(0);
  const [selectedUser, setSelectedUser] = useState<UserResponse | null>(null);
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [departments, setDepartments] = useState<{ id: string; name: string }[]>([]);
  const [isLoading, setIsLoading] = useState(false);

  const activeFilterCount =
    appliedFilters.roles.length +
    appliedFilters.departments.length +
    appliedFilters.statuses.length +
    appliedFilters.names.length;

  useEffect(() => {
    const handler = setTimeout(() => {
      setDebouncedSearch(searchVal);
      setCurrentPage(1);
    }, 300);
    return () => clearTimeout(handler);
  }, [searchVal]);

  useEffect(() => {
    fetchUsers();
  }, [currentPage, pageSize, debouncedSearch, appliedFilters, sortBy, sortOrder]);

  useEffect(() => {
    fetchDepartments();
  }, []);

  const handleSort = (columnKey: string) => {
    if (sortBy === columnKey) {
      setSortOrder((prev) => (prev === "asc" ? "desc" : "asc"));
    } else {
      setSortBy(columnKey);
      setSortOrder("asc");
    }
    setCurrentPage(1);
  };

  const triggerToast = (message: string, type: "success" | "error") => {
    setToastMessage(message);
    setToastType(type);
    setShowToast(true);
    setTimeout(() => setShowToast(false), 4000);
  };

  const fetchUsers = async () => {
    setIsLoading(true);
    try {
      const { users: normalizedUsers, total } = await getUsers({
        page: currentPage,
        size: pageSize,
        search: debouncedSearch || undefined,
        departments: appliedFilters.departments.length > 0 ? appliedFilters.departments : undefined,
        statuses: appliedFilters.statuses.length > 0 ? appliedFilters.statuses : undefined,
        roles: appliedFilters.roles.length > 0 ? appliedFilters.roles : undefined,
        sort_by: sortBy || undefined,
        sort_order: sortOrder || undefined,
      });

      const displayedUsers = appliedFilters.names && appliedFilters.names.length > 0
        ? normalizedUsers.filter((u: UserResponse) => appliedFilters.names.some((n: any) => n.id === u.id))
        : normalizedUsers;

      setUsers(displayedUsers);
      setTotalUsers(appliedFilters.names && appliedFilters.names.length > 0 ? displayedUsers.length : total);
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : "Failed to load users";
      triggerToast(msg, "error");
    } finally {
      setIsLoading(false);
    }
  };

  const fetchDepartments = async () => {
    try {
      const res = await getDepartments();
      console.log("DEPARTMENTS API:", res);
      setDepartments(res);
    } catch (err) {
      console.error(err);
    }
  };

  const totalPages = Math.ceil(totalUsers / pageSize) || 1;

  const handleDeleteUser = async () => {
    if (!selectedUser) return;
    try {
      await deleteUser(selectedUser.id);
      await fetchUsers();
      triggerToast("User deleted successfully.", "success");
      setShowDeleteModal(false);
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : "Failed to delete user.";
      triggerToast(msg, "error");
    }
  };

  return (
    <>
      <div className="flex min-h-full flex-col">
        {isAddingUser ? (
          <AddUserForm
            user={{
              id: "",
              name: "",
              role: "Employee",
              role_id: "",
              dept: "",
              department_id: "",
              email: "",
              status: "Active",
            }}
            departments={departments}
            onUpdate={async (newUser: any) => {
              try {
                await createUser({
                  full_name: newUser.name,
                  email: newUser.email,
                  status: newUser.status,
                  role_id: newUser.role_id,
                  department_id: newUser.department_id,
                  profile_image: newUser.profileImageFile || null,
                });
                // Refetch to get server-normalized data
                await fetchUsers();
                triggerToast("User added successfully.", "success");
                setIsAddingUser(false);
              } catch (err: unknown) {
                const msg = err instanceof Error ? err.message : "Failed to add user.";
                triggerToast(msg, "error");
              }
            }}
            onBack={() => setIsAddingUser(false)}
          />
        ) : editingUser ? (
          <EditUserForm
            user={editingUser}
            departments={departments}
            onCancel={() => setEditingUser(null)}
            onUpdate={async (updatedUser: any) => {
              try {
                await updateUser(updatedUser.id, {
                  full_name: updatedUser.name,
                  email: updatedUser.email,
                  status: updatedUser.status,
                  role_id: updatedUser.role_id,
                  department_id: updatedUser.department_id,
                  is_deleted: false,
                  profile_image: updatedUser.profileImageFile || null,
                });

                await fetchUsers();
                setEditingUser(null);
                triggerToast("User updated successfully.", "success");
              } catch (err: unknown) {
                const msg = err instanceof Error ? err.message : "Failed to update user.";
                triggerToast(msg, "error");
              }
            }}
            onBack={() => setEditingUser(null)}
          />
        ) : viewUser ? (
          <UserProfile user={viewUser} onBack={() => setViewUser(null)} />
        ) : (
          <>
            {/* Header */}
            <div className="flex justify-between mb-4 flex-shrink-0">
              <h1 className="text-xl font-bold text-gray-700">Users</h1>
              <AddUserButton onClick={() => setIsAddingUser(true)} />
            </div>

            {/* Table */}
            <div className="border border-gray-200 rounded-xl p-4 flex flex-col">
              <div className="flex justify-between mb-4 flex-shrink-0">
                <UserSearch value={searchVal} onChange={setSearchVal} />
                <FilterButton onClick={() => setShowFilter(true)} activeFilterCount={activeFilterCount} />
              </div>

              <div className="min-w-0">
                {isLoading ? (
                  <div className="flex justify-center items-center py-16">
                    <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600" />
                  </div>
                ) : users.length === 0 ? (
                  <div className="text-center py-16 text-gray-400 text-sm">No users found.</div>
                ) : (
                  <UserTable
                    currentPage={currentPage}
                    users={users}
                    onDeleteClick={(user: UserResponse) => {
                      setSelectedUser(user);
                      setShowDeleteModal(true);
                    }}
                    onEditClick={(user: UserResponse) => setEditingUser(user)}
                    onRowClick={(user: UserResponse) => setViewUser(user)}
                    sortBy={sortBy}
                    sortOrder={sortOrder}
                    onSort={handleSort}
                  />
                )}
              </div>

              {/* Modals */}
              {showDeleteModal && (
                <DeleteUserCard
                  onDelete={handleDeleteUser}
                  onCancel={() => setShowDeleteModal(false)}
                />
              )}

              {showFilter && (
                <UserFilter
                  onClose={() => setShowFilter(false)}
                  onApply={(filters) => {
                    setAppliedFilters(filters);
                    setCurrentPage(1);
                  }}
                  departments={departments}
                />
              )}

              {/* Pagination */}
              <div className="flex justify-end mt-4 flex-shrink-0">
                <div className="flex items-center gap-3">
                  <DataDropdownButton
                    value={pageSize}
                    onChange={(val) => {
                      setPageSize(val);
                      setCurrentPage(1);
                    }}
                  />
                  <Pagination
                    currentPage={currentPage}
                    setCurrentPage={setCurrentPage}
                    totalPages={totalPages}
                  />
                </div>
              </div>
            </div>
          </>
        )}
      </div>

      {/* Toast */}
      <div
        className={`fixed top-8 right-8 z-[110] transition-all duration-400 ${showToast
          ? "opacity-100 translate-x-0"
          : "opacity-0 translate-x-10 pointer-events-none"
          }`}
      >
        <div
          className={`bg-white border w-[300px] px-5 py-3 rounded text-sm shadow-md flex items-center gap-3 font-medium ${toastType === "success"
            ? "border-green-500 text-green-500"
            : "border-red-500 text-red-500"
            }`}
        >
          {toastMessage}
        </div>
      </div>
    </>
  );
};

export default User;
