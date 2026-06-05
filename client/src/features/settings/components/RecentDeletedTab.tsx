import { useEffect, useMemo, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { MoreVertical } from "lucide-react";
import type { AppDispatch, RootState } from "../../../app/store";
import Search from "../../../components/ui/Search";
import TableStructure from "../../../components/ui/Table";
import Pagination from "../../../components/ui/Pagination";
import ItemsPerPage from "../../../components/ui/ItemsPerPage";
import { showToast } from "../../../components/ui/Toast";
import { fetchRecentlyDeletedAsync, restoreItemAsync, type DeletedItemType } from "../settingsSlice";

const formatDate = (isoString: string | null) => {
  if (!isoString) return "-";
  const date = new Date(isoString);
  if (isNaN(date.getTime())) return isoString;
  const options: Intl.DateTimeFormatOptions = { day: "2-digit", month: "short", hour: "numeric", minute: "2-digit", hour12: true };
  return date.toLocaleString("en-GB", options).replace(",", "");
};

const RecentDeletedTab = () => {
  const dispatch = useDispatch<AppDispatch>();
  const { recentDeleted, recentDeletedTotal, recentDeletedError } = useSelector((state: RootState) => state.settings);

  const [searchTerm, setSearchTerm] = useState("");
  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);
  const [restoreTargetId, setRestoreTargetId] = useState<string | null>(null);

  useEffect(() => {
    dispatch(fetchRecentlyDeletedAsync({
      page: currentPage,
      size: pageSize,
      search: searchTerm || undefined,
    }));
  }, [dispatch, currentPage, pageSize, searchTerm]);

  const totalPages = Math.max(1, Math.ceil(recentDeletedTotal / pageSize));

  // If currentPage exceeds totalPages due to search filtering, reset to page 1
  useEffect(() => {
    if (currentPage > totalPages && totalPages > 0) {
      setCurrentPage(1);
    }
  }, [currentPage, totalPages]);

  const pageItems = useMemo(() => {
    return recentDeleted.map((item) => ({
      id: item.entity_id, // unique key for actions
      dateTime: formatDate(item.deleted_at),
      deletedBy: item.deleted_by || "System",
      title: item.name,
      itemType: item.entity_type,
      itemId: item.entity_id,
      _original: item, // keep original reference to get entity_type during restore
    }));
  }, [recentDeleted]);

  const columns = [
    { key: "dateTime", label: "Date & Time" },
    { key: "deletedBy", label: "Deleted By" },
    { key: "title", label: "Name/Title" },
    { key: "itemType", label: "Item Type" },
    { key: "itemId", label: "Item ID" },
  ];

  const formatEntityType = (entityType: string) => {
    return entityType
      .replace(/_/g, " ")
      .split(" ")
      .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
      .join(" ");
  };

  const handleRestore = (item: any) => {
    const entityType = item._original.entity_type;

    dispatch(restoreItemAsync({ entity_type: entityType, entity_id: item.itemId }))
      .unwrap()
      .then(() => {
        showToast({
          message: `${formatEntityType(entityType)} successfully restored`,
          type: "success",
        });
      })
      .catch(() => {
        showToast({
          message: `Failed to restore ${formatEntityType(entityType)}`,
          type: "error",
        });
      });

    setRestoreTargetId(null);
  };

  return (
    <div className="space-y-4">
      <div className="rounded-2xl border border-gray-200 bg-white p-5 shadow-sm">
        <div className="mb-4 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <Search
            value={searchTerm}
            onChange={(event) => {
              setSearchTerm(event.target.value);
              setCurrentPage(1);
            }}
            placeholder="Search..."
            variant="page"
            className="w-full sm:w-[300px]"
          />
        </div>

        {recentDeletedError ? (
          <div className="rounded-2xl border border-red-200 bg-red-50 px-4 py-4 text-sm text-red-700">
            {recentDeletedError}
          </div>
        ) : (
          <TableStructure
            columns={columns}
            data={pageItems}
            emptyMessage="No recently deleted items found"
            actions={(row: any) => (
              <div className="relative flex justify-end">
                <button
                  type="button"
                  onClick={(event) => {
                    event.stopPropagation();
                    setRestoreTargetId((prev) => (prev === row.id ? null : row.id));
                  }}
                  className="inline-flex h-9 w-9 items-center justify-center text-gray-600 "
                  aria-label="Restore options"
                >
                  <MoreVertical className="w-4 h-4" />
                </button>

                {restoreTargetId === row.id && (
                  <div className="absolute right-0 top-12 z-10 w-40 rounded-2xl border border-gray-200 bg-white p-2 shadow-lg text-gray-900">
                    <button
                      type="button"
                      onClick={() => handleRestore(row)}
                      className="flex w-full items-center gap-2 rounded-2xl px-2 py-1 text-left text-sm font-medium transition hover:bg-gray-900 hover:text-white"
                    >
                      Restore
                    </button>
                  </div>
                )}
              </div>
            )}
          />
        )}

        <div className="mt-4 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-end">
          <ItemsPerPage
            value={pageSize}
            onChange={(value) => {
              setPageSize(value);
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
  );
};

export default RecentDeletedTab;