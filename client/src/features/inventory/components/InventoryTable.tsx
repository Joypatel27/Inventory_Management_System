import React, { useState } from "react";
import Table from "../../../components/ui/Table";
import type { Column } from "../../../components/ui/Table";
import { Dropdown, DropdownItem } from "flowbite-react";
import { MoreVertical } from "lucide-react";
import AssetDeleteModal from "./AssetDeleteModal";

export interface InventoryItem {
  assetId: string;    // real DB asset_id — used for API calls
  displayId?: string; // IT-002 style — displayed in UI only
  category: string;
  subCategory: string;
  serialNo: string;
  assignedTo: string;
  status: string;
}

interface Props {
  data: InventoryItem[];

  // Row click for details/navigation
  onRowClick: (assetId: string) => void;

  // Assign action
  onAssign: (item: InventoryItem) => void;

  // Optional actions
  onEdit?: (item: InventoryItem) => void;
  onDelete?: (item: InventoryItem) => void;

  onSort?: (key: string) => void;
  sortColumn?: string;
  sortDirection?: "asc" | "desc" | null;
}

const getStatusConfig = (status: string) => {
  switch (status) {
    case "Assigned":
      return {
        bg: "bg-blue-100",
        text: "text-blue-600",
        dot: "bg-blue-600",
      };

    case "Available":
      return {
        bg: "bg-green-100",
        text: "text-green-600",
        dot: "bg-green-600",
      };

    case "Under repair":
      return {
        bg: "bg-orange-100",
        text: "text-orange-600",
        dot: "bg-orange-600",
      };

    case "Scrap":
      return {
        bg: "bg-red-100",
        text: "text-red-600",
        dot: "bg-red-600",
      };

    default:
      return {
        bg: "bg-gray-100",
        text: "text-gray-600",
        dot: "bg-gray-600",
      };
  }
};

const InventoryTable: React.FC<Props> = ({
  data,
  onRowClick,
  onAssign,
  onEdit,
  onDelete,
  onSort,
  sortColumn,
  sortDirection,
}) => {
  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);

  const [itemToDelete, setItemToDelete] =
    useState<InventoryItem | null>(null);

  // OPEN DELETE MODAL
  const handleDeleteClick = (
    item: InventoryItem
  ) => {
    setItemToDelete(item);
    setIsDeleteModalOpen(true);
  };


  const confirmDelete = () => {
    if (itemToDelete && onDelete) {
      onDelete(itemToDelete);
    }

    setIsDeleteModalOpen(false);
    setItemToDelete(null);
  };

  const columns: Column<InventoryItem>[] = [
    {
      key: "assetId",
      label: "Asset ID",
      sortable: true,
      render: (_value: string, row?: any) => (
        <span className="text-gray-700 font-medium">
          {row?.displayId || _value}
        </span>
      ),
    },

    {
      key: "category",
      label: "Category",
      sortable: true,
    },

    {
      key: "subCategory",
      label: "Sub-Category",
      sortable: true,
    },

    {
      key: "serialNo",
      label: "Serial No.",
      sortable: true,
    },

    {
      key: "assignedTo",
      label: "Assigned To",

      render: (value: string) => (
        <span className="text-gray-700">
          {value || "-"}
        </span>
      ),
    },

    {
      key: "status",
      label: "Status",

      render: (value: string) => {
        const { bg, text, dot } =
          getStatusConfig(value);

        return (
          <span
            className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium ${bg} ${text}`}
          >
            <span
              className={`w-1.5 h-1.5 rounded-full ${dot}`}
            />

            {value}
          </span>
        );
      },
    },
  ];

  return (
    <>
      <Table
        columns={columns}
        data={data}
        onSort={onSort}
        sortColumn={sortColumn}
        sortDirection={sortDirection}

        onRowClick={(row) =>
          onRowClick(row.assetId)
        }

        actions={(row) => {
          const isAvailable =
            row.status === "Available";

          return (
            <div
              onClick={(e) =>
                e.stopPropagation()
              }
            >
              <Dropdown
                arrowIcon={false}
                inline
                label={
                  <MoreVertical className="w-5 h-5 text-gray-500 hover:text-gray-700 cursor-pointer" />
                }
                className="w-44 rounded-xl shadow-lg border border-gray-200 overflow-hidden"
              >
                {/* ASSIGN */}
                {isAvailable && (
                  <DropdownItem
                    onClick={() => {
                      onAssign(row);
                    }}
                    className="px-4 py-2 text-sm text-gray-700 hover:bg-gray-100"
                  >
                    Assign To
                  </DropdownItem>
                )}

                {/* EDIT */}
                <DropdownItem
                  onClick={() => {
                    onEdit?.(row);
                  }}
                  className="px-4 py-2 text-sm text-gray-700 hover:bg-gray-100"
                >
                  Edit
                </DropdownItem>

                {/* DELETE */}
                <DropdownItem
                  onClick={() =>
                    handleDeleteClick(row)
                  }
                  className="px-4 py-2 text-sm text-red-600 hover:bg-red-50"
                >
                  Delete
                </DropdownItem>
              </Dropdown>
            </div>
          );
        }}
      />

      {/* DELETE MODAL */}
      <AssetDeleteModal
        isOpen={isDeleteModalOpen}
        onClose={() => {
          setIsDeleteModalOpen(false);
          setItemToDelete(null);
        }}
        onDelete={confirmDelete}
        title="Delete Asset?"
        description="Are you sure you want to delete this inventory entry? This action cannot be undone."
      />
    </>
  );
};

export default InventoryTable;