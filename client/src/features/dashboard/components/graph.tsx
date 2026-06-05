import { useEffect, useRef, useState } from "react";
import Chart from "react-apexcharts";
import type { ApexOptions } from "apexcharts";

import type { TicketActivityEntry } from "../../../services/dashboardApi";

interface GraphProps {
  data: TicketActivityEntry[];
  loading: boolean;
  dateRange: { start_date?: string; end_date?: string };
}

const toISO = (date: Date) => {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");

  return `${year}-${month}-${day}`;
};

const parseDate = (value: string) => {
  const [year, month, day] = value.split("-").map(Number);
  return new Date(year, month - 1, day, 12, 0, 0);
};

const Graph = ({ data, loading, dateRange }: GraphProps) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const [chartWidth, setChartWidth] = useState(0);

  useEffect(() => {
    const observer = new ResizeObserver((entries) => {
      const width = Math.floor(entries[0].contentRect.width);
      setChartWidth((prev) => (prev !== width ? width : prev));
    });

    if (containerRef.current) {
      observer.observe(containerRef.current);
    }

    return () => observer.disconnect();
  }, []);

  const isFullMonthSelection = () => {
    if (!dateRange.start_date || !dateRange.end_date) return false;

    const start = parseDate(dateRange.start_date);
    const end = parseDate(dateRange.end_date);
    const lastDayOfMonth = new Date(
      start.getFullYear(),
      start.getMonth() + 1,
      0,
    ).getDate();

    return (
      start.getDate() === 1 &&
      end.getDate() === lastDayOfMonth &&
      start.getMonth() === end.getMonth() &&
      start.getFullYear() === end.getFullYear()
    );
  };

  const isCurrentWeekSelection = () => {
    if (!dateRange.start_date || !dateRange.end_date) return false;

    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const day = today.getDay();
    const diffToMonday = day === 0 ? -6 : 1 - day;
    const monday = new Date(today);
    monday.setDate(today.getDate() + diffToMonday);

    return (
      dateRange.start_date === toISO(monday) &&
      dateRange.end_date === toISO(today)
    );
  };

  const getDateRangeData = () => {
    if (!dateRange.start_date || !dateRange.end_date) return data;

    const start = parseDate(dateRange.start_date);
    const end = parseDate(dateRange.end_date);
    const dataByDate = data.reduce<Record<string, TicketActivityEntry>>(
      (acc, item) => {
        acc[item.date] = item;
        return acc;
      },
      {},
    );

    const result: TicketActivityEntry[] = [];
    const current = new Date(start);

    while (current <= end) {
      const key = toISO(current);

      result.push(
        dataByDate[key] || {
          date: key,
          opened: 0,
          solved: 0,
        },
      );

      current.setDate(current.getDate() + 1);
    }

    return result;
  };

  const rangedData = getDateRangeData();

  const chartData = isFullMonthSelection()
    ? Object.values(
        rangedData.reduce<Record<string, TicketActivityEntry>>((acc, item) => {
          const date = parseDate(item.date);
          const weekNumber = Math.ceil(date.getDate() / 7);
          const key = `Week ${weekNumber}`;

          if (!acc[key]) {
            acc[key] = {
              date: key,
              opened: 0,
              solved: 0,
            };
          }

          acc[key].opened += item.opened;
          acc[key].solved += item.solved;

          return acc;
        }, {}),
      )
    : rangedData;

  const maxValue = Math.max(
    ...chartData.map((d) => Math.max(d.opened, d.solved)),
    0,
  );
  const roundedMax = Math.ceil(maxValue / 5) * 5 || 5;

  const options: ApexOptions = {
    chart: {
      type: "line",
      toolbar: { show: false },
      zoom: { enabled: false },
      animations: {
        enabled: true,
      },
      dropShadow: {
        enabled: true,
        top: 2,
        left: 0,
        blur: 4,
        opacity: 0.15,
      },
    },

    stroke: {
      curve: "smooth",
      width: 1.5,
    },

    colors: ["#3b82f6", "#10b981"],

    grid: {
      borderColor: "#e5e7eb",
      strokeDashArray: 4,
      xaxis: {
        lines: { show: true },
      },
      yaxis: {
        lines: { show: true },
      },
      padding: {
        left: 10,
        right: 10,
      },
    },

    markers: {
      size: 4,
      strokeWidth: 2,
      strokeColors: "#fff",
      hover: {
        size: 4,
      },
    },

    xaxis: {
      categories: chartData.map((d) => {
        if (isFullMonthSelection()) {
          return d.date;
        }

        const date = parseDate(d.date);

        if (isCurrentWeekSelection()) {
          return date.toLocaleDateString("en-US", { weekday: "short" });
        }

        return date.toLocaleDateString("en-US", {
          month: "short",
          day: "numeric",
        });
      }),
      tickPlacement: "between",
      labels: {
        style: {
          colors: "#9ca3af",
          fontSize: "11px",
        },
      },
      axisBorder: {
        show: true,
        color: "#9b9999",
      },
      axisTicks: { show: false },
    },

    yaxis: {
      min: 0,
      max: roundedMax,
      tickAmount: 5,
      labels: {
        style: {
          colors: "#9ca3af",
          fontSize: "11px",
        },
      },
    },

    tooltip: {
      theme: "light",
      marker: { show: true },
    },

    legend: {
      show: false,
    },
  };

  const series = [
    { name: "Opened", data: chartData.map((d) => d.opened) },
    { name: "Solved", data: chartData.map((d) => d.solved) },
  ];

  if (loading) {
    return (
      <div className="bg-white border border-gray-200 rounded-lg w-full h-[228px] animate-pulse" />
    );
  }

  return (
    <div
      ref={containerRef}
      className="bg-white border border-gray-200 rounded-lg w-full overflow-hidden"
    >
      <div className="px-5 py-3 border-b border-gray-200">
        <h3 className="text-sm font-semibold text-gray-800">
          Ticket Activity Overview
        </h3>
      </div>

      <div className="p-1 overflow-hidden">
        {chartWidth > 0 && (
          <Chart
            options={options}
            series={series}
            type="line"
            height={180}
            width={chartWidth - 16}
          />
        )}
      </div>
    </div>
  );
};

export default Graph;
