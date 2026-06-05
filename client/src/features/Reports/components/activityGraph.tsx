import { useEffect, useRef, useState } from "react";
import Chart from "react-apexcharts";
import type { ApexOptions } from "apexcharts";
import type { TicketActivityEntry } from "../reportsSlice";

interface ActivityGraphProps {
  data: TicketActivityEntry[];
  loading?: boolean;
}

const ActivityGraph = ({ data, loading }: ActivityGraphProps) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const [chartWidth, setChartWidth] = useState(0);

  useEffect(() => {
    const observer = new ResizeObserver((entries) => {
      const width = Math.floor(entries[0].contentRect.width);
      setChartWidth((prev) => (prev !== width ? width : prev));
    });
    if (containerRef.current) observer.observe(containerRef.current);
    return () => observer.disconnect();
  }, []);

  if (loading) {
    return (
      <div className="bg-white border border-gray-200 rounded-lg w-full h-[228px] animate-pulse" />
    );
  }

  const safeData = Array.isArray(data) ? data : [];
  const chartData = safeData;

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
      animations: { enabled: true },
      dropShadow: { enabled: true, top: 2, left: 0, blur: 4, opacity: 0.15 },
    },
    stroke: { curve: "smooth", width: 1.5 },
    colors: ["#3b82f6", "#10b981"],
    grid: {
      borderColor: "#e5e7eb",
      strokeDashArray: 4,
      xaxis: { lines: { show: true } },
      yaxis: { lines: { show: true } },
      padding: { left: 10, right: 10 },
    },
    markers: {
      size: 4,
      strokeWidth: 2,
      strokeColors: "#fff",
      hover: { size: 4 },
    },
    xaxis: {
      categories: chartData.map((d) => d.date),
      tickPlacement: "between",
      labels: {
        style: { colors: "#9ca3af", fontSize: "11px" },
      },
      axisBorder: { show: true, color: "#9b9999" },
      axisTicks: { show: false },
    },
    yaxis: {
      min: 0,
      max: roundedMax,
      tickAmount: 5,
      labels: { style: { colors: "#9ca3af", fontSize: "11px" } },
    },
    tooltip: { theme: "light", marker: { show: true } },
    legend: { show: false },
  };

  const series = [
    { name: "Assigned", data: chartData.map((d) => d.opened) },
    { name: "Solved", data: chartData.map((d) => d.solved) },
  ];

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

export default ActivityGraph;
