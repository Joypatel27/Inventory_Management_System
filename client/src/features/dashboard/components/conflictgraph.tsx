import { useState, useEffect } from "react";
import Chart from "react-apexcharts";
import type { ApexOptions } from "apexcharts";
import type { ConflictStatus } from "../../../services/dashboardApi";

interface ConflictGraphProps {
  data: ConflictStatus | null;
  loading?: boolean;
}

const ConflictGraph = ({ data, loading }: ConflictGraphProps) => {
  const highestPct =
    !data || data.total === 0
      ? 0
      : Math.round(
          (data.breakdown[
            (["critical", "high", "medium", "low"] as const).reduce((a, b) =>
              data.breakdown[a] >= data.breakdown[b] ? a : b,
            )
          ] /
            data.total) *
            100,
        );

  const [centerPct, setCenterPct] = useState(highestPct);

  useEffect(() => {
    setCenterPct(highestPct);
  }, [highestPct]);

  if (loading || !data) {
    return (
      <div className="bg-white border border-gray-200 rounded-lg w-[260px] h-[260px] animate-pulse" />
    );
  }

  const series = [
    data.breakdown.critical,
    data.breakdown.high,
    data.breakdown.medium,
    data.breakdown.low,
  ];

  const options: ApexOptions = {
    chart: {
      type: "donut",
      events: {
        dataPointMouseEnter: (
          _event: MouseEvent,
          _chartCtx: unknown,
          opts?: { dataPointIndex?: number },
        ) => {
          if (opts?.dataPointIndex === undefined) return;
          const total = series.reduce((a, b) => a + b, 0);
          if (total === 0) return;
          const hovered = series[opts.dataPointIndex];
          setCenterPct(Math.round((hovered / total) * 100));
        },
        dataPointMouseLeave: () => {
          setCenterPct(highestPct);
        },
      },
    },
    colors: ["#dc2626", "#ef4444", "#f87171", "#e5e7eb"],
    labels: ["Critical", "High", "Medium", "Low"],
    legend: {
      show: false,
    },
    dataLabels: {
      enabled: false,
    },
    stroke: {
      width: 0,
    },
    plotOptions: {
      pie: {
        donut: {
          size: "70%",
        },
      },
    },
  };

  return (
    <div className="bg-white border border-gray-200 rounded-lg w-[260] shrink-0">
      {/* HEADER */}
      <div className="px-4 py-3 border-b border-gray-200">
        <h3 className="text-sm font-semibold text-gray-800">Conflict Status</h3>
      </div>

      {/* CONTENT */}
      <div className="flex flex-col items-center p-1.5">
        {/* DONUT */}
        <div className="relative w-[80px] h-[91px] flex items-center justify-center">
          <Chart options={options} series={series} type="donut" width={110} />

          {/* CENTER TEXT */}
          <div className="absolute text-center">
            <span className="text-base font-bold text-gray-800">
              {centerPct}%
            </span>
          </div>
        </div>

        {/* LEGEND */}
        <div className="w-full mt-4 flex flex-col gap-1.5 text-xs">
          <div className="flex justify-between items-center">
            <div className="flex items-center gap-2 text-gray-600">
              <span className="w-2 h-2 rounded-full bg-red-600"></span>
              Critical
            </div>
            <span className="font-semibold text-gray-800">
              {data.breakdown.critical}
            </span>
          </div>

          <div className="flex justify-between items-center">
            <div className="flex items-center gap-2 text-gray-600">
              <span className="w-2 h-2 rounded-full bg-red-500"></span>
              High
            </div>
            <span className="font-semibold text-gray-800">
              {data.breakdown.high}
            </span>
          </div>

          <div className="flex justify-between items-center">
            <div className="flex items-center gap-2 text-gray-600">
              <span className="w-2 h-2 rounded-full bg-red-400"></span>
              Medium
            </div>
            <span className="font-semibold text-gray-800">
              {data.breakdown.medium}
            </span>
          </div>

          <div className="flex justify-between items-center">
            <div className="flex items-center gap-2 text-gray-600">
              <span className="w-2 h-2 rounded-full bg-gray-300"></span>
              Low
            </div>
            <span className="font-semibold text-gray-800">
              {data.breakdown.low}
            </span>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ConflictGraph;
