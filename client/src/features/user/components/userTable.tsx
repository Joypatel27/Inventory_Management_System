import React from "react";
import { Table, Dropdown, DropdownItem } from "flowbite-react";
import { MoreVertical, ArrowUpDown, ArrowUp, ArrowDown } from "lucide-react";
import type { UserResponse } from "../../../services/userApi";

interface UserTableProps {
  currentPage: number;
  users: UserResponse[];
  onDeleteClick: (user: UserResponse) => void;
  onEditClick: (user: UserResponse) => void;
  onRowClick: (user: UserResponse) => void;
  sortBy?: string;
  sortOrder?: "asc" | "desc";
  onSort?: (colKey: string) => void;
}

const UserTable = ({
  users,
  onDeleteClick,
  onEditClick,
  onRowClick,
  sortBy,
  sortOrder,
  onSort,
}: UserTableProps) => {

  const renderSortIcon = (colKey: string) => {
    if (sortBy !== colKey) {
      return <ArrowUpDown className="w-3.5 h-3.5 opacity-60" />;
    }
    return sortOrder === "asc" ? (
      <ArrowUp className="w-3.5 h-3.5 text-[#2563eb]" />
    ) : (
      <ArrowDown className="w-3.5 h-3.5 text-[#2563eb]" />
    );
  };

  return (
    <div className="bg-white border border-gray-200 rounded-xl shadow-sm overflow-hidden">
      <div className="overflow-x-auto [&>div>div]:!overflow-visible">
        <Table hoverable className="w-full text-left text-sm text-gray-500">
          {/* HEAD */}
          <thead className="bg-[#eef2f7]">
            <tr>
              <th
                onClick={() => onSort?.("display_id")}
                className="bg-transparent font-medium text-gray-600 py-4 px-6 cursor-pointer hover:bg-gray-100/50 transition-colors"
              >
                <div className="flex items-center gap-2">
                  Emp ID {renderSortIcon("display_id")}
                </div>
              </th>

              <th
                onClick={() => onSort?.("name")}
                className="bg-transparent font-medium text-gray-600 py-4 px-6 cursor-pointer hover:bg-gray-100/50 transition-colors"
              >
                <div className="flex items-center gap-1.5">
                  Name {renderSortIcon("name")}
                </div>
              </th>

              <th
                onClick={() => onSort?.("role")}
                className="bg-transparent font-medium text-gray-600 py-4 px-6 cursor-pointer hover:bg-gray-100/50 transition-colors"
              >
                <div className="flex items-center gap-1.5">
                  Role {renderSortIcon("role")}
                </div>
              </th>

              <th
                onClick={() => onSort?.("department")}
                className="bg-transparent font-medium text-gray-600 py-4 px-6 cursor-pointer hover:bg-gray-100/50 transition-colors"
              >
                <div className="flex items-center gap-1.5">
                  Department {renderSortIcon("department")}
                </div>
              </th>

              <th className="bg-transparent font-medium text-gray-600 py-4 px-6">
                Email
              </th>

              <th className="bg-transparent font-medium text-gray-600 py-4 px-6">
                Status
              </th>

              <th className="bg-transparent font-medium text-gray-600 py-4 px-6 text-center w-16">
                <span className="sr-only">Actions</span>
              </th>
            </tr>
          </thead>

          {/* BODY */}
          <tbody className="divide-y divide-gray-100">
            {users.map((user: UserResponse, idx: number) => (
              <tr
                key={idx}
                className="bg-white hover:bg-gray-50 cursor-pointer"
                onClick={() => onRowClick(user)}
              >
                <td className="py-4 px-6 text-gray-800 font-medium whitespace-nowrap">
                  {user.display_id || user.id}
                </td>

                <td className="py-4 px-6 text-gray-800">{user.name}</td>

                <td className="py-4 px-6 text-gray-800">{user.role}</td>

                <td className="py-4 px-6 text-gray-800">{user.dept}</td>

                <td className="py-4 px-6 text-gray-800">{user.email}</td>

                <td className="py-4 px-6 whitespace-nowrap">
                  <span
                    className={`px-3 py-1.5 text-xs font-semibold rounded-full ${
                      user.status === "Active"
                        ? "bg-green-100 text-green-500"
                        : "bg-gray-200 text-gray-600"
                    }`}
                  >
                    {user.status}
                  </span>
                </td>

                <td
                  className="py-4 px-6 text-right relative"
                  onClick={(e) => e.stopPropagation()}
                >
                  <Dropdown
                    arrowIcon={false}
                    inline
                    label={
                      <MoreVertical className="w-5 h-5 text-gray-500 hover:text-gray-700 cursor-pointer" />
                    }
                    className="w-60 rounded-xl shadow-lg border border-gray-200 p-0 "
                  >
                    <DropdownItem
                      onClick={() => onEditClick(user)}
                      className="rounded-lg px-4 py-2 text-gray-800 hover:bg-gray-100"
                    >
                      Edit
                    </DropdownItem>

                    <DropdownItem
                      onClick={() => onDeleteClick(user)}
                      className="rounded-lg px-4 py-2 text-red-600 hover:bg-gray-100"
                    >
                      Delete
                    </DropdownItem>
                  </Dropdown>
                </td>
              </tr>
            ))}
          </tbody>
        </Table>
      </div>
    </div>
  );
};

export default UserTable;
