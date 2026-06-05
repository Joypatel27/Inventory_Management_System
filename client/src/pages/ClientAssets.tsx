import { useEffect, useState, useCallback } from "react";
import { useSelector, useDispatch } from "react-redux";
import type { RootState, AppDispatch } from "../app/store";
import {
  fetchClientAssets,
  deleteClientAssetThunk,
  createClientAssetThunk,
  updateClientAssetThunk,
  fetchClientAssetByIdThunk,
  setCurrentPage,
  setLimit,
  setShowFilter,
  setEditingAsset,
  setDeletingAsset,
  setAddingAsset,
  setSelectedAsset,
  applyClientAssetFilters,
  setSearchQuery,
  returnClientAssetThunk,
} from "../features/Clientassets/clientAssetsSlice";
import {
  exportClientAssets,
  importClientAssets,
} from "../services/clientAssetsApi";

import { showToast } from "../components/ui/Toast";
import ClientTable from "../features/Clientassets/components/clientTable";
import ClientSearch from "../features/Clientassets/components/clientSearch";
import EditAssetForm from "../features/Clientassets/components/editAssetForm";
import DeleteAssetCard from "../features/Clientassets/components/deleteclientasset";
import AddAssetForm from "../features/Clientassets/components/addAssetForm";
import Button from "../components/ui/Button";
import ImportButton from "../features/inventory/components/Import";
import ExportButton from "../features/inventory/components/Export";

import ClientFilter from "../features/Clientassets/components/clientFilter";
import Pagination from "../components/ui/Pagination";
import ItemsPerPage from "../components/ui/ItemsPerPage";
import FilterButton from "../features/user/components/filter";
import AssetOverview from "../features/Clientassets/components/assetoverview";

const ClientAssets = () => {
  const dispatch = useDispatch<AppDispatch>();
  const {
    assets,
    totalAssets,
    showFilter,
    editingAsset,
    deletingAsset,
    addingAsset,
    selectedAsset,
    appliedFilters,
    selectedDevelopers,
    selectedClientProjects,
    selectedBrands,
    selectedStatuses,
    dateFilterMode,
    searchQuery,
  } = useSelector((state: RootState) => state.clientAssets);

  const [currentPage, setCurrentPage] = useState(1);
  const [itemsPerPage, setItemsPerPage] = useState(10);
  const [localSearch, setLocalSearch] = useState(searchQuery || "");

  const [sortBy, setSortBy] = useState<string>("");
  const [sortOrder, setSortOrder] = useState<"asc" | "desc" | "">("");

  useEffect(() => {
    const delayDebounceFn = setTimeout(() => {
      dispatch(setSearchQuery(localSearch));
      setCurrentPage(1);
    }, 400);

    return () => clearTimeout(delayDebounceFn);
  }, [localSearch, dispatch]);

  const refreshData = useCallback(() => {
    dispatch(
      fetchClientAssets({
        skip: (currentPage - 1) * itemsPerPage,
        limit: itemsPerPage,
        page: currentPage,
        size: itemsPerPage,
        search: searchQuery,
        sort_by: sortBy,
        sort_order: sortOrder,
        ...appliedFilters,
      }),
    );
  }, [dispatch, currentPage, itemsPerPage, searchQuery, sortBy, sortOrder, appliedFilters]);

  useEffect(() => {
    refreshData();
  }, [refreshData]);

  const handleSort = (key: string) => {
    if (sortBy === key) {
      if (sortOrder === "asc") setSortOrder("desc");
      else if (sortOrder === "desc") {
        setSortBy("");
        setSortOrder("");
      } else setSortOrder("asc");
    } else {
      setSortBy(key);
      setSortOrder("asc");
    }
    setCurrentPage(1);
  };

  const tableData = assets.map((item: any) => ({
    client_asset_id: item.client_asset_id,
    display_id: item.display_id,
    developer: item.developer_name,
    client: item.client_name,
    brand: item.brand,

    date: item.assigned_date
      ? new Date(item.assigned_date).toLocaleDateString()
      : "-",

    status: item.status,
    type: item.asset_type,
    model: item.model,
    serial_no: item.serial_no,
  }));

  const totalPages = Math.ceil(totalAssets / itemsPerPage) || 1;

  const activeFilterCount =
    selectedDevelopers.length +
    selectedClientProjects.length +
    selectedBrands.length +
    selectedStatuses.length +
    (dateFilterMode ? 1 : 0);

  const handleDeleteAsset = async () => {
    if (!deletingAsset) return;
    try {
      await dispatch(
        deleteClientAssetThunk(deletingAsset.client_asset_id),
      ).unwrap();
      dispatch(setDeletingAsset(null));
      showToast({
        message: "Client asset deleted successfully.",
        type: "success",
      });
    } catch (err) {
      console.error("Delete failed:", err);
      showToast({ message: "Failed to delete client asset.", type: "error" });
    }
  };

  const handleReturnAsset = async (item: any) => {
    try {
      await dispatch(returnClientAssetThunk(item.client_asset_id)).unwrap();
      showToast({
        message: "Asset returned successfully.",
        type: "success",
      });
    } catch (err) {
      console.error("Return failed:", err);
      showToast({ message: "Failed to return client asset.", type: "error" });
    }
  };

  const handleFilterApply = (filters: {
    developer_name?: string;
    client_project?: string;
    brand?: string;
    status?: string;
    start_date?: string;
    end_date?: string;
  }) => {
    dispatch(applyClientAssetFilters(filters));
    setCurrentPage(1);
  };

  return (
    <div className="flex h-full flex-col flex-1 min-h-0">
      {selectedAsset ? (
        <AssetOverview
          asset={selectedAsset}
          onBack={() => dispatch(setSelectedAsset(null))}
        />
      ) : addingAsset ? (
        <AddAssetForm
          onBack={() => dispatch(setAddingAsset(false))}
          onCreate={async (formData: FormData) => {
            try {
              await dispatch(createClientAssetThunk(formData)).unwrap();
              dispatch(setAddingAsset(false));
              showToast({
                message: "Client asset created successfully.",
                type: "success",
              });
            } catch (err) {
              console.error("Create failed:", err);
              showToast({
                message: "Failed to create client asset.",
                type: "error",
              });
            }
          }}
        />
      ) : editingAsset ? (
        <EditAssetForm
          asset={editingAsset}
          onBack={() => dispatch(setEditingAsset(null))}
          onUpdate={async (formData: FormData) => {
            try {
              const assetId = editingAsset.client_asset_id;
              await dispatch(
                updateClientAssetThunk({
                  id: assetId,
                  formData: formData,
                }),
              ).unwrap();
              dispatch(setEditingAsset(null));
              const fullAsset = await dispatch(
                fetchClientAssetByIdThunk(assetId),
              ).unwrap();
              dispatch(setSelectedAsset(fullAsset));

              showToast({
                message: "Client asset updated successfully.",
                type: "success",
              });
            } catch (err) {
              console.error("Update failed:", err);
              showToast({
                message: "Failed to update client asset.",
                type: "error",
              });
            }
          }}
        />
      ) : (
        <>
          <div className="flex justify-between mb-4 flex-shrink-0">
            <h1 className="text-xl font-bold text-gray-700">Client Assets</h1>

            <div className="flex gap-2">
              <ImportButton
                onImport={importClientAssets}
                onImportSuccess={refreshData}
              />
              <ExportButton onExport={exportClientAssets} />

              <Button
                variant="primary"
                className="text-sm h-[33px] px-4"
                text="+ Add Assets"
                onClick={() => dispatch(setAddingAsset(true))}
              />
            </div>
          </div>

          <div className="border border-gray-200 rounded-xl p-4 flex flex-col flex-1 min-h-0 bg-white">
            <div className="flex flex-col flex-1 min-h-0 gap-4">
              <div className="flex justify-between mb-4 flex-shrink-0">
                <ClientSearch value={localSearch} onChange={setLocalSearch} />
                <FilterButton
                  onClick={() => dispatch(setShowFilter(true))}
                  activeFilterCount={activeFilterCount}
                />
              </div>

              <div className="flex-1 min-h-0 overflow-auto">
                <ClientTable
                  data={tableData}
                  currentPage={currentPage}
                  onReturnClick={handleReturnAsset}
                  onEditClick={async (item: any) => {
                    try {
                      const fullAsset = await dispatch(
                        fetchClientAssetByIdThunk(item.client_asset_id),
                      ).unwrap();
                      dispatch(setEditingAsset(fullAsset));
                    } catch (err) {
                      console.error("Failed to load asset details:", err);
                      showToast({
                        message: "Failed to load asset details.",
                        type: "error",
                      });
                    }
                  }}
                  onDeleteClick={(item: any) =>
                    dispatch(setDeletingAsset(item))
                  }
                  onRowClick={async (item: any) => {
                    try {
                      const fullAsset = await dispatch(
                        fetchClientAssetByIdThunk(item.client_asset_id),
                      ).unwrap();
                      dispatch(setSelectedAsset(fullAsset));
                    } catch (err) {
                      console.error("Failed to load asset details:", err);
                      showToast({
                        message: "Failed to load asset details.",
                        type: "error",
                      });
                    }
                  }}
                  onSort={handleSort}
                  sortColumn={sortBy}
                  sortDirection={sortOrder}
                />
              </div>

              {showFilter && (
                <ClientFilter
                  onClose={() => dispatch(setShowFilter(false))}
                  onApply={handleFilterApply}
                />
              )}

              {deletingAsset && (
                <DeleteAssetCard
                  asset={deletingAsset}
                  onDelete={handleDeleteAsset}
                  onCancel={() => dispatch(setDeletingAsset(null))}
                />
              )}

              <div className="flex justify-end items-center border-t border-gray-100 pt-4 mt-auto flex-shrink-0">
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
            </div>
          </div>
        </>
      )}
    </div>
  );
};

export default ClientAssets;
