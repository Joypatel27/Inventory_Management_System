import { useEffect, useMemo, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import type { AppDispatch, RootState } from "../../../app/store";
import Search from "../../../components/ui/Search";
import TableStructure from "../../../components/ui/Table";
import Pagination from "../../../components/ui/Pagination";
import ItemsPerPage from "../../../components/ui/ItemsPerPage";
import { fetchRecentActivitiesAsync } from "../settingsSlice";

const formatDate = (isoString: string) => {
  const date = new Date(isoString);
  if (isNaN(date.getTime())) return isoString;
  const options: Intl.DateTimeFormatOptions = {
    day: "2-digit",
    month: "short",
    hour: "numeric",
    minute: "2-digit",
    hour12: true,
  };
  return date.toLocaleString("en-GB", options).replace(",", "");
};

const formatAction = (action: string) => {
  return action
    .replace(/_/g, " ")
    .toLowerCase()
    .replace(/\b\w/g, (c) => c.toUpperCase());
};

const RecentActivitiesTab = () => {
  const dispatch = useDispatch<AppDispatch>();
  const { recentActivities, recentActivitiesTotal, recentActivitiesError } =
    useSelector((state: RootState) => state.settings);

  const [searchTerm, setSearchTerm] = useState("");
  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);

  useEffect(() => {
    dispatch(
      fetchRecentActivitiesAsync({
        page: currentPage,
        size: pageSize,
        search: searchTerm || undefined,
      }),
    );
  }, [dispatch, currentPage, pageSize, searchTerm]);

  const totalPages = Math.max(1, Math.ceil(recentActivitiesTotal / pageSize));

  // If currentPage exceeds totalPages due to search filtering, reset to page 1
  useEffect(() => {
    if (currentPage > totalPages && totalPages > 0) {
      setCurrentPage(1);
    }
  }, [currentPage, totalPages]);

  const mappedItems = useMemo(() => {
    return recentActivities.map((activity) => ({
      dateTime: formatDate(activity.date_time),
      user: activity.user_name,
      action: formatAction(activity.action_type),
      itemType: activity.entity_type,
      itemId: activity.entity_id,
      details: activity.details,
    }));
  }, [recentActivities]);

  const columns = [
    { key: "dateTime", label: "Date & Time" },
    { key: "user", label: "Users" },
    { key: "action", label: "Action" },
    { key: "itemType", label: "Item Type" },
    { key: "itemId", label: "Item ID" },
    { key: "details", label: "Details" },
  ];

  return (
    <div className="space-y-4">
      <div className="rounded-2xl border border-gray-200 bg-white p-5 shadow-sm">
        <div className="mb-5 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
            <Search
              value={searchTerm}
              onChange={(event) => {
                setSearchTerm(event.target.value);
                setCurrentPage(1);
              }}
              placeholder="Search..."
              variant="page"
              className="w-full sm:w-[260px]"
            />
          </div>
        </div>

        {recentActivitiesError ? (
          <div className="rounded-2xl border border-red-200 bg-red-50 px-4 py-4 text-sm text-red-700">
            {recentActivitiesError}
          </div>
        ) : (
          <TableStructure
            columns={columns}
            data={mappedItems}
            emptyMessage="No recent activity found"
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

export default RecentActivitiesTab;
