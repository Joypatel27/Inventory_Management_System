import React from "react";
import { Table } from "flowbite-react";
import { ArrowUpDown, ArrowUp, ArrowDown } from "lucide-react";

export interface Column<T> {
  key: keyof T | string;
  label: string;
  sortable?: boolean;
  render?: (value: any, row: T) => React.ReactNode;
}

interface TableProps<T> {
  columns: Column<T>[];
  data: T[];
  actions?: (row: T) => React.ReactNode;
  isLoading?: boolean;
  emptyMessage?: string;
  onRowClick?: (row: T) => void;
  onSort?: (key: string) => void;
  sortColumn?: string;
  sortDirection?: "asc" | "desc" | null;
}

function TableStructure<T extends Record<string, any>>({
  columns,
  data,
  actions,
  isLoading = false,
  emptyMessage = "No data found",
  onRowClick,
  onSort,
  sortColumn,
  sortDirection,
}: TableProps<T>) {
  return (
    <div className="bg-white border border-gray-200 rounded-xl shadow-sm overflow-hidden">
      <div className="overflow-x-auto [&>div>div]:!overflow-visible">
        <Table hoverable className="w-full text-left text-sm text-gray-500">
          <thead className="bg-[#eef2f7]">
            <tr>
              {columns.map((col) => {
                const isSorted = sortColumn === String(col.key);
                return (
                  <th
                    key={String(col.key)}
                    className={`bg-transparent font-medium text-gray-600 py-4 px-6 ${
                      col.sortable ? "cursor-pointer select-none" : ""
                    }`}
                    onClick={() => col.sortable && onSort?.(String(col.key))}
                  >
                    <div className="flex items-center gap-1.5">
                      {col.label}
                      {col.sortable &&
                        (isSorted ? (
                          sortDirection === "asc" ? (
                            <ArrowUp className="w-3.5 h-3.5 text-blue-600 font-bold" />
                          ) : (
                            <ArrowDown className="w-3.5 h-3.5 text-blue-600 font-bold" />
                          )
                        ) : (
                          <ArrowUpDown className="w-3.5 h-3.5 opacity-60" />
                        ))}
                    </div>
                  </th>
                );
              })}
              {actions && (
                <th className="bg-transparent font-medium text-gray-600 py-4 px-6 text-center w-16">
                  <span className="sr-only">Actions</span>
                </th>
              )}
            </tr>
          </thead>

          <tbody className="divide-y divide-gray-100">
            {isLoading ? (
              <tr>
                <td
                  colSpan={columns.length + (actions ? 1 : 0)}
                  className="py-4 px-6 text-center"
                >
                  Loading...
                </td>
              </tr>
            ) : data.length === 0 ? (
              <tr>
                <td
                  colSpan={columns.length + (actions ? 1 : 0)}
                  className="py-4 px-6 text-center"
                >
                  {emptyMessage}
                </td>
              </tr>
            ) : (
              data.map((row, rowIndex) => (
                <tr
                  key={rowIndex}
                  className={`bg-white hover:bg-gray-50 ${
                    onRowClick ? "cursor-pointer" : ""
                  }`}
                  onClick={() => onRowClick?.(row)}
                >
                  {columns.map((col) => (
                    <td
                      key={String(col.key)}
                      className="py-4 px-6 text-gray-800 whitespace-nowrap"
                    >
                      {col.render
                        ? col.render(row[col.key], row)
                        : String(row[col.key] ?? "-")}
                    </td>
                  ))}
                  {actions && (
                    <td
                      className="py-4 px-6 text-right relative"
                      onClick={(e) => e.stopPropagation()}
                    >
                      {actions(row)}
                    </td>
                  )}
                </tr>
              ))
            )}
          </tbody>
        </Table>
      </div>
    </div>
  );
}

export default TableStructure;
