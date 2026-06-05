import { useEffect, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import type { AppDispatch, RootState } from "../app/store";
import {
  fetchReportsSummary,
  fetchTicketActivity,
  fetchPriorityDistribution,
  fetchCategoryAnalysis,
  fetchEngineerPerformance,
  setReportsDateRange,
} from "../features/Reports/reportsSlice";

import exports from "../assets/export.svg";
import Button from "../components/ui/Button";
import DatePicker from "../features/dashboard/components/calendar";
import ReportsDataCard from "../features/Reports/components/ReportsDataCards";
import ActivityGraph from "../features/Reports/components/activityGraph";
import PriorityGraph from "../features/Reports/components/priorityGraph";
import TicketCategoryAnalysis from "../features/Reports/components/analysisBarGraph";
import SupportEngineerGraph from "../features/Reports/components/supportGraph";
import SupportDropdown from "../features/Reports/components/supportdropdown";
import { exportReports } from "../services/reportsApi";

import { MonitorSmartphone, CircleCheck, Repeat2, Timer } from "lucide-react";

const Reports = () => {
  const dispatch = useDispatch<AppDispatch>();

  const {
    summary,
    ticketActivity,
    priorityDistribution,
    categoryAnalysis,
    engineerPerformance,
    loading,
    error,
    dateRange,
  } = useSelector((state: RootState) => state.reports);

  const [engineerId, setEngineerId] = useState<string | undefined>(undefined);

  // Build shared params
  const params = {
    ...dateRange,
    ...(engineerId ? { engineer_id: engineerId } : {}),
  };

  useEffect(() => {
    if (dateRange.start_date && dateRange.end_date) {
      dispatch(fetchReportsSummary(params));
      dispatch(fetchTicketActivity(params));
      dispatch(fetchPriorityDistribution(params));
      dispatch(fetchCategoryAnalysis(params));
      dispatch(fetchEngineerPerformance(params));
    }
  }, [dateRange, engineerId, dispatch]);

  const handleExport = async () => {
    try {
      const blobData = await exportReports(params);
      const file = new Blob([blobData], {
        type: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
      });
      const fileURL = window.URL.createObjectURL(file);
      const link = document.createElement("a");
      link.href = fileURL;
      link.download = "Reports.xlsx";
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      window.URL.revokeObjectURL(fileURL);
    } catch (err) {
      console.error("Failed to export reports:", err);
    }
  };

  return (
    <div className="flex min-h-full flex-col">
      {/* HEADER */}
      <div className="flex items-center justify-between mb-4 flex-shrink-0">
        <h1 className="text-xl font-semibold text-gray-800">Reports</h1>
        <div className="flex items-center gap-3">
          <DatePicker
            initialStart={dateRange.start_date}
            initialEnd={dateRange.end_date}
            onChange={(start, end) => {
              if (
                start !== dateRange.start_date ||
                end !== dateRange.end_date
              ) {
                dispatch(
                  setReportsDateRange({ start_date: start, end_date: end }),
                );
              }
            }}
          />
          <SupportDropdown
            dateRange={dateRange}
            onSelect={(id) => setEngineerId(id)}
          />
          <Button
            text=" Export"
            variant="outline"
            className="text-sm h-[35px] px-3"
            icon={<img src={exports} className="w-[14px]" />}
            onClick={handleExport}
          />
        </div>
      </div>

      {/* STATS */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <ReportsDataCard
          title="Total Tickets Assigned"
          value={
            loading.summary ? "..." : (summary?.total_tickets_assigned ?? 0)
          }
          subtext={`${summary?.comparisons?.assigned_vs_previous_period ?? 0}% from last month`}
          trend={
            (summary?.comparisons?.assigned_vs_previous_period ?? 0) >= 0
              ? "up"
              : "down"
          }
          icon={<MonitorSmartphone size={16} />}
          colorClass="bg-blue-50 text-blue-600 border-blue-200"
          error={!!error.summary}
        />
        <ReportsDataCard
          title="Tickets Solved"
          value={loading.summary ? "..." : (summary?.tickets_solved ?? 0)}
          subtext={`${summary?.comparisons?.solved_vs_previous_period ?? 0}% from last week`}
          trend={
            (summary?.comparisons?.solved_vs_previous_period ?? 0) >= 0
              ? "up"
              : "down"
          }
          icon={<CircleCheck size={16} />}
          colorClass="bg-green-50 text-green-600 border-green-200"
          error={!!error.summary}
        />
        <ReportsDataCard
          title="Reopened Tickets"
          value={loading.summary ? "..." : (summary?.reopened_tickets ?? 0)}
          subtext={`${summary?.comparisons?.reopened_vs_previous_period ?? 0}% from previous period`}
          trend={
            (summary?.comparisons?.reopened_vs_previous_period ?? 0) >= 0
              ? "up"
              : "down"
          }
          icon={<Repeat2 size={16} />}
          colorClass="bg-lime-50 text-lime-600 border-lime-200"
          error={!!error.summary}
        />
        <ReportsDataCard
          title="Conflict Tickets Handled"
          value={
            loading.summary ? "..." : (summary?.conflict_tickets_handled ?? 0)
          }
          subtext={`${summary?.comparisons?.conflict_vs_previous_period ?? 0}% from previous period`}
          trend={
            (summary?.comparisons?.conflict_vs_previous_period ?? 0) >= 0
              ? "up"
              : "down"
          }
          icon={<Timer size={16} />}
          colorClass="bg-red-50 text-red-500 border-red-200"
          error={!!error.summary}
        />
      </div>

      {/* TOP GRAPHS */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 mt-4">
        <div className="lg:col-span-7">
          <ActivityGraph
            data={ticketActivity}
            loading={loading.ticketActivity}
          />
        </div>
        <div className="lg:col-span-5">
          <PriorityGraph
            data={priorityDistribution}
            error={!!error.priorityDistribution}
          />
        </div>
      </div>

      {/* BOTTOM GRAPHS */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 mt-4">
        <div className="lg:col-span-6">
          <TicketCategoryAnalysis
            data={categoryAnalysis}
            loading={loading.categoryAnalysis}
          />
        </div>
        <div className="lg:col-span-6">
          <SupportEngineerGraph
            data={engineerPerformance}
            loading={loading.engineerPerformance}
          />
        </div>
      </div>
    </div>
  );
};

export default Reports;
