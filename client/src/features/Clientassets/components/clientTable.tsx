import { Table, Dropdown, DropdownItem } from "flowbite-react";
import { MoreVertical, ArrowUpDown } from "lucide-react";
import EmptyState from "../../../components/ui/EmptyState";
import InventoryEmptyState from "../../../assets/InventoryEmptState.svg";

const ClientTable = ({
  data,
  onEditClick,
  onDeleteClick,
  onReturnClick,
  onRowClick,
  onSort,
  sortColumn,
  sortDirection,
}: any) => {
  //  EMPTY STATE
  if (!data || data.length === 0) {
    return (
      <EmptyState
        icon={<img src={InventoryEmptyState} className="w-[260px]" />}
        title="No client assets found"
        description="Start by adding client assets."
      />
    );
  }

  const renderSortIcon = (key: string) => {
    if (sortColumn !== key) return <ArrowUpDown className="w-3.5 h-3.5 opacity-40" />;
    return sortDirection === "asc" ? (
      <ArrowUpDown className="w-3.5 h-3.5 text-blue-600" />
    ) : (
      <ArrowUpDown className="w-3.5 h-3.5 text-blue-600 transform rotate-180" />
    );
  };

  const handleSortClick = (key: string) => {
    if (onSort) onSort(key);
  };

  return (
    <div className="bg-white border border-gray-200 rounded-xl shadow-sm overflow-hidden">
      <div className="overflow-x-auto [&>div>div]:!overflow-visible">
        <Table hoverable className="w-full text-left text-sm text-gray-500">
          <thead className="bg-[#eef2f7]">
            <tr>
              <th 
                className="bg-transparent font-medium text-gray-600 py-4 px-6 cursor-pointer hover:bg-gray-100 transition-colors"
                onClick={() => handleSortClick("display_id")}
              >
                <div className="flex items-center gap-2">
                  Asset ID {renderSortIcon("display_id")}
                </div>
              </th>

              <th 
                className="bg-transparent font-medium text-gray-600 py-4 px-6 cursor-pointer hover:bg-gray-100 transition-colors"
                onClick={() => handleSortClick("developer_name")}
              >
                <div className="flex items-center gap-2">
                  Developer {renderSortIcon("developer_name")}
                </div>
              </th>

              <th 
                className="bg-transparent font-medium text-gray-600 py-4 px-6 cursor-pointer hover:bg-gray-100 transition-colors"
                onClick={() => handleSortClick("client_name")}
              >
                <div className="flex items-center gap-2">
                  Client / Project {renderSortIcon("client_name")}
                </div>
              </th>

              <th 
                className="bg-transparent font-medium text-gray-600 py-4 px-6 cursor-pointer hover:bg-gray-100 transition-colors"
                onClick={() => handleSortClick("brand")}
              >
                <div className="flex items-center gap-2">
                  Brand {renderSortIcon("brand")}
                </div>
              </th>

              <th 
                className="bg-transparent font-medium text-gray-600 py-4 px-6 cursor-pointer hover:bg-gray-100 transition-colors"
                onClick={() => handleSortClick("assigned_date")}
              >
                <div className="flex items-center gap-2">
                  Assigned Date {renderSortIcon("assigned_date")}
                </div>
              </th>

              <th 
                className="bg-transparent font-medium text-gray-600 py-4 px-6 cursor-pointer hover:bg-gray-100 transition-colors"
                onClick={() => handleSortClick("status")}
              >
                <div className="flex items-center gap-2">
                  Status {renderSortIcon("status")}
                </div>
              </th>

              <th className="bg-transparent font-medium text-gray-600 py-4 px-6 text-center w-16">
                <span className="sr-only">Actions</span>
              </th>
            </tr>
          </thead>

          <tbody className="divide-y divide-gray-100">
            {data.map((item: any, index: number) => (
              <tr
                key={index}
                className="bg-white hover:bg-gray-50 cursor-pointer"
                onClick={() => onRowClick && onRowClick(item)}
              >
                <td className="py-4 px-6 text-gray-800 font-medium whitespace-nowrap">
                  {item.display_id}
                </td>

                <td className="py-4 px-6 text-gray-800">{item.developer}</td>

                <td className="py-4 px-6 text-gray-800">{item.client}</td>

                <td className="py-4 px-6 text-gray-800">{item.brand}</td>

                <td className="py-4 px-6 text-gray-800">{item.date}</td>

                <td className="py-4 px-6 whitespace-nowrap">
                  <span
                    className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-full ${
                      item.status === "Assigned"
                        ? "bg-blue-100 text-blue-600"
                        : "bg-gray-100 text-gray-600"
                    }`}
                  >
                    <span
                      className={`w-1.5 h-1.5 rounded-full ${item.status === "Assigned" ? "bg-blue-600" : "bg-gray-500"}`}
                    ></span>
                    {item.status}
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
                    className="w-60 rounded-xl shadow-lg border border-gray-200 p-0"
                  >
                    {item.status?.toLowerCase() !== "returned" && (
                      <DropdownItem
                        onClick={() => onEditClick && onEditClick(item)}
                        className="rounded-lg px-4 py-2 text-gray-800 hover:bg-gray-100"
                      >
                        Edit
                      </DropdownItem>
                    )}

                    {item.status === "Assigned" && (
                      <DropdownItem
                        onClick={() => onReturnClick && onReturnClick(item)}
                        className="rounded-lg px-4 py-2 text-gray-800 hover:bg-gray-100"
                      >
                        Return
                      </DropdownItem>
                    )}

                    <DropdownItem
                      onClick={() => onDeleteClick && onDeleteClick(item)}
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

export default ClientTable;
