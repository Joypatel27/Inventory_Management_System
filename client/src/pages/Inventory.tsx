import { useState, useEffect, useCallback } from "react";
import { ListFilter } from "lucide-react";
import { useLocation } from "react-router-dom";

import EmptyState from "../components/ui/EmptyState";
import Button from "../components/ui/Button";
import Pagination from "../components/ui/Pagination";
import ItemsPerPage from "../components/ui/ItemsPerPage";
import InventoryEmptyState from "../assets/InventoryEmptState.svg";
import InventoryTable, {
  type InventoryItem,
} from "../features/inventory/components/InventoryTable";
import AssetInfo from "../features/inventory/components/AssetInfo";
import AddInventory from "../features/inventory/components/AddInventory";
import InventoryFilter from "../features/inventory/components/InventoryFilter";
import AssignedToModal from "../features/inventory/components/AssignedToModal";
import ExportButton from "../features/inventory/components/Export";
import ImportButton from "../features/inventory/components/Import";
import { showToast } from "../components/ui/Toast";

import { useSelector, useDispatch } from "react-redux";
import type { RootState, AppDispatch } from "../app/store";

import {
  setSearch,
  deleteInventoryThunk,
  fetchInventoryThunk,
} from "../features/inventory/inventorySlice";

const Inventory = () => {
  const dispatch = useDispatch<AppDispatch>();
  const location = useLocation();
  const [isFilterOpen, setIsFilterOpen] = useState(false);
  const [activeFilters, setActiveFilters] = useState<Record<string, string[]>>(
    {},
  );

  const activeFilterCount = Object.values(activeFilters).reduce(
    (count, arr) => count + (arr?.length || 0),
    0,
  );

  const [currentPage, setCurrentPage] = useState(1);
  const [itemsPerPage, setItemsPerPage] = useState(10);
  const [sortColumn, setSortColumn] = useState<string>("assetId");
  const [sortDirection, setSortDirection] = useState<"asc" | "desc" | null>(
    "asc",
  );

  const [selectedAssetId, setSelectedAssetId] = useState<string | null>(null);
  const [isAdding, setIsAdding] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  const [isAssignOpen, setIsAssignOpen] = useState(false);
  const [selectedItem, setSelectedItem] = useState<InventoryItem | null>(null);
  const { data, total, search, loading, error } = useSelector(
    (state: RootState) => state.inventory,
  );

  const refreshData = useCallback(() => {
    const statusFilter = activeFilters.status?.length
      ? activeFilters.status.join(",")
      : undefined;
    const categoryFilter = activeFilters.category?.length
      ? activeFilters.category.join(",")
      : undefined;
    const subCategoryFilter = activeFilters.subCategory?.length
      ? activeFilters.subCategory.join(",")
      : undefined;

    dispatch(
      fetchInventoryThunk({
        skip: (currentPage - 1) * itemsPerPage,
        limit: itemsPerPage,
        search: search || undefined,
        sortBy: sortColumn || undefined,
        sortOrder: sortDirection || undefined,
        status: statusFilter,
        categoryId: categoryFilter,
        subCategoryId: subCategoryFilter,
      }),
    );
  }, [
    dispatch,
    currentPage,
    itemsPerPage,
    search,
    sortColumn,
    sortDirection,
    activeFilters,
  ]);
  useEffect(() => {
    refreshData();
  }, [refreshData]);

  useEffect(() => {
    if (location.state?.openAddInventory) {
      setIsAdding(true);
      window.history.replaceState({}, document.title);
    }
  }, [location]);

  const handleSort = (key: string) => {
    if (sortColumn === key) {
      setSortDirection((prev) => (prev === "asc" ? "desc" : "asc"));
    } else {
      setSortColumn(key);
      setSortDirection("asc");
    }
    setCurrentPage(1);
  };

  const paginatedData = data;
  const totalPages = Math.ceil(total / itemsPerPage) || 1;
  if (selectedAssetId) {
    if (isEditing) {
      return (
        <AddInventory
          mode="edit"
          assetId={selectedAssetId}
          onBack={() => {
            setIsEditing(false);
            refreshData();
          }}
        />
      );
    }

    return (
      <AssetInfo
        assetId={selectedAssetId}
        onBack={() => {
          setSelectedAssetId(null);
          setIsEditing(false);
          refreshData();
        }}
        onEdit={() => setIsEditing(true)}
      />
    );
  }
  if (isAdding) {
    return (
      <AddInventory
        onBack={() => {
          setIsAdding(false);
          refreshData();
        }}
      />
    );
  }

  return (
    <div className="flex min-h-full flex-col">
      <div className="flex items-center justify-between mb-4 flex-shrink-0">
        <h1 className="text-xl font-bold text-gray-700">Inventory</h1>
        <div className="flex gap-2">
          <ImportButton onImportSuccess={refreshData} />
          <ExportButton />
          <Button
            variant="primary"
            className="text-sm h-[33px] px-4"
            text=" + Add Inventory"
            onClick={() => setIsAdding(true)}
          />
        </div>
      </div>

      <div className="border border-gray-200 rounded-xl p-4 flex flex-col bg-white">
        <div className="flex justify-between items-center mb-4 flex-shrink-0">
          <div className="relative">
            <svg
              className="w-4 h-4 text-gray-400 absolute left-3 top-1/2 -translate-y-1/2"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"
              />
            </svg>

            <input
              type="text"
              placeholder="Search..."
              className="border border-gray-200 pl-9 pr-3 py-2 rounded-lg text-sm w-[250px] outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500"
              value={search}
              onChange={(e) => {
                dispatch(setSearch(e.target.value));
                setCurrentPage(1);
              }}
            />
          </div>

          <button
            onClick={() => setIsFilterOpen(true)}
            className={`text-sm h-[38px] px-4 flex items-center gap-2 font-semibold rounded-md border transition-all ${
              activeFilterCount > 0
                ? "bg-blue-50 text-blue-600 border-blue-200 hover:bg-blue-100/70"
                : "border-gray-300 text-gray-700 hover:bg-gray-50 bg-white"
            }`}
          >
            <ListFilter className="w-4 h-4" />
            <span>Filter</span>
            {activeFilterCount > 0 && (
              <span className="bg-blue-600 text-white rounded-full w-5 h-5 text-[11px] flex items-center justify-center font-bold font-inter">
                {activeFilterCount}
              </span>
            )}
          </button>
        </div>
        <div
          className={
            !loading && !error && data.length === 0
              ? "flex justify-center items-center py-10"
              : "min-w-0"
          }
        >
          {loading && (
            <div className="flex justify-center items-center py-10">
              <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600" />
            </div>
          )}

          {!loading && error && (
            <div className="text-center py-10 text-red-500 text-sm">
              Failed to load inventory: {error}
            </div>
          )}

          {!loading &&
            !error &&
            (data.length === 0 ? (
              <EmptyState
                icon={<img src={InventoryEmptyState} className="w-[250px]" />}
                title="No items found"
                description="Start by adding assets to Inventory."
              />
            ) : (
              <>
                <div className="min-w-0">
                  <InventoryTable
                    data={paginatedData}
                    onSort={handleSort}
                    sortColumn={sortColumn}
                    sortDirection={sortDirection}
                    onRowClick={setSelectedAssetId}
                    onAssign={(item) => {
                      setSelectedItem(item);
                      setIsAssignOpen(true);
                    }}
                    onEdit={(item) => {
                      setSelectedAssetId(item.assetId);
                      setIsEditing(true);
                    }}
                    onDelete={async (item) => {
                      try {
                        await dispatch(
                          deleteInventoryThunk(item.assetId),
                        ).unwrap();
                        showToast({
                          message: "asset deleted successfully",
                          type: "success",
                        });
                        refreshData();
                      } catch (err: any) {
                        showToast({
                          message:
                            typeof err === "string"
                              ? err
                              : "Failed to delete asset",
                          type: "error",
                        });
                      }
                    }}
                  />
                </div>
                <div className="flex justify-end mt-4 flex-shrink-0">
                  <div className="flex items-center gap-3">
                    <ItemsPerPage
                      value={itemsPerPage}
                      onChange={(value: number) => {
                        setItemsPerPage(value);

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
              </>
            ))}
        </div>
      </div>
      <InventoryFilter
        isOpen={isFilterOpen}
        onClose={() => setIsFilterOpen(false)}
        onApply={(filters) => {
          console.log("APPLY FILTERS", filters);

          setActiveFilters(filters);
          setCurrentPage(1);
          setIsFilterOpen(false);
        }}
      />
      <AssignedToModal
        isOpen={isAssignOpen}
        onClose={() => setIsAssignOpen(false)}
        item={selectedItem}
        onAssignSuccess={() => {
          refreshData();
        }}
      />
    </div>
  );
};
export default Inventory;
