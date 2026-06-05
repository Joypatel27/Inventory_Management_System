import { useState, useEffect } from "react";
import { useDispatch, useSelector } from "react-redux";
import type { AppDispatch, RootState } from "../app/store";
import {
  getDashboardStats,
  getTicketActivity,
  getConflictStatus,
  getAssetDistribution,
  getRecentTickets,
  getRequiresAttention,
  getRecentActivities,
  getRecentlyDeleted,
  setDashboardDateRange,
} from "../features/dashboard/dashboardSlice";

import DatePicker from "../features/dashboard/components/calendar";
import DataCard from "../features/dashboard/components/DataCard";
import Graph from "../features/dashboard/components/graph";
import ConflictCard from "../features/dashboard/components/conflictgraph";
import Table from "../features/dashboard/components/table";
import TicketAddInventoryButton from "../features/dashboard/components/ticketaddinventory";
import AssetDistribution from "../features/dashboard/components/assetDistribution";
import RecentActivity from "../features/dashboard/components/recentActivities";
import RequiresAttention from "../features/dashboard/components/requiresAttention";
import RecentlyDeleted from "../features/dashboard/components/recentlyDeleted";
import {
  MonitorSmartphone,
  CircleCheck,
  TicketSlash,
  Timer,
  TicketCheck,
} from "lucide-react";
import { useNavigate } from "react-router-dom";

const Dashboard = () => {
  const dispatch = useDispatch<AppDispatch>();
  const navigate = useNavigate();

  const {
    stats,
    ticketActivity,
    conflictStatus,
    assetDistribution,
    recentTickets,
    requiresAttention,
    recentActivities,
    loading,
    recentlyDeleted,
    dateRange,
  } = useSelector((state: RootState) => state.dashboard);

  useEffect(() => {
    if (dateRange.start_date && dateRange.end_date) {
      dispatch(getDashboardStats(dateRange));
      dispatch(getTicketActivity(dateRange));
      dispatch(getConflictStatus(dateRange));
      dispatch(getAssetDistribution(dateRange));
      dispatch(getRecentTickets(dateRange));
      dispatch(getRequiresAttention(dateRange));
      dispatch(getRecentActivities(dateRange));
      dispatch(getRecentlyDeleted());
    }
  }, [dispatch, dateRange]);

  const tableData = recentTickets.map((t) => ({
    id: t.ticket_id,
    display_id: t.display_id || t.ticket_id,
    raisedBy: t.raised_by,
    issue: t.ticket_type,
    assignedTo: t.assigned_to,
    priority: t.ticket_priority,
  }));

  return (
    <div className="flex min-h-full flex-col">
      {/* Header */}
      <div className="flex items-center justify-between mb-4 flex-shrink-0">
        <h1 className="text-xl font-bold text-gray-700">Dashboard</h1>
        <DatePicker
          initialStart={dateRange.start_date}
          initialEnd={dateRange.end_date}
          onChange={(start, end) => {
            if (start !== dateRange.start_date || end !== dateRange.end_date) {
              dispatch(
                setDashboardDateRange({ start_date: start, end_date: end }),
              );
            }
          }}
        />
      </div>

      <div>
        {/* Stats */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
          <DataCard
            title="Total Assets"
            value={loading.stats ? "..." : String(stats?.total_assets ?? "—")}
            subtext="12% vs previous period"
            trend="up"
            icon={<MonitorSmartphone size={16} />}
            colorClass="bg-blue-50 text-blue-500 border-blue-200"
          />
          <DataCard
            title="Available Assets"
            value={
              loading.stats ? "..." : String(stats?.available_assets ?? "—")
            }
            subtext="3% compared to last period"
            trend="down"
            icon={<CircleCheck size={16} />}
            colorClass="bg-green-50 text-green-500 border-green-200"
          />
          <DataCard
            title="Open Tickets"
            value={loading.stats ? "..." : String(stats?.open_tickets ?? "—")}
            subtext={`${stats?.open_tickets_high_priority ?? 0} high priority`}
            icon={<TicketSlash size={16} />}
            colorClass="bg-orange-50 text-orange-500 border-orange-200"
            onClick={() => navigate("/tickets")}
          />
          <DataCard
            title="In Progress Tickets"
            value={
              loading.stats ? "..." : String(stats?.in_progress_tickets ?? "—")
            }
            subtext={`${stats?.in_progress_critical ?? 0} critical priority`}
            icon={<Timer size={16} />}
            colorClass="bg-red-50 text-red-500 border-red-200"
            onClick={() => navigate("/tickets")}
          />
          <DataCard
            title="Closed Tickets"
            value={loading.stats ? "..." : String(stats?.closed_tickets ?? "—")}
            subtext="10 tickets resolved"
            trend="up"
            icon={<TicketCheck size={16} />}
            colorClass="bg-gray-50 text-gray-500 border-gray-200"
            onClick={() => navigate("/tickets")}
          />
        </div>

        {/* Graphs */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 mt-4">
          <div className="lg:col-span-9">
            <Graph
              data={ticketActivity}
              loading={loading.ticketActivity}
              dateRange={dateRange}
            />
          </div>
          <div className="lg:col-span-3">
            <ConflictCard
              data={conflictStatus}
              loading={loading.conflictStatus}
            />
          </div>
        </div>

        {/* Table + Side */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 mt-4">
          <div className="lg:col-span-9">
            <Table data={tableData} loading={loading.recentTickets} />
          </div>
          <div className="lg:col-span-3 flex flex-col gap-2">
            <TicketAddInventoryButton />
            <AssetDistribution
              data={assetDistribution}
              loading={loading.assetDistribution}
            />
          </div>
        </div>

        {/* Bottom */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 mt-4">
          <RecentActivity
            data={recentActivities}
            loading={loading.recentActivities}
          />
          <RequiresAttention
            data={requiresAttention}
            loading={loading.requiresAttention}
          />
          <RecentlyDeleted
            data={recentlyDeleted}
            loading={loading.recentlyDeleted}
          />
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
