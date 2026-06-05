import { useState, useEffect } from "react";
import Chart from "react-apexcharts";
import type { ApexOptions } from "apexcharts";

interface Props {
  data: any;
  error?: boolean;
}

const PriorityGraph = ({ data, error }: Props) => {
  const priorityMap: Record<string, number> = {
    Critical: 0,
    High: 0,
    Medium: 0,
    Low: 0,
  };

  data?.items?.forEach((item: any) => {
    priorityMap[item.priority] = item.count;
  });

  const series = [
    priorityMap.Critical,
    priorityMap.High,
    priorityMap.Medium,
    priorityMap.Low,
  ];

  const total = series.reduce((a, b) => a + b, 0);
  const highestPct =
    total === 0 ? 0 : Math.round((Math.max(...series) / total) * 100);

  const [centerPct, setCenterPct] = useState(highestPct);

  useEffect(() => {
    setCenterPct(highestPct);
  }, [highestPct]);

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
          if (total === 0) return;
          const hovered = series[opts.dataPointIndex];
          setCenterPct(Math.round((hovered / total) * 100));
        },
        dataPointMouseLeave: () => {
          setCenterPct(highestPct);
        },
      },
      animations: {
        enabled: true,
        speed: 800,

        animateGradually: {
          enabled: true,
          delay: 150,
        },

        dynamicAnimation: {
          enabled: true,
          speed: 350,
        },
      },
    },

    // UPDATED COLORS TO MATCH IMAGE
    colors: ["#f43f3f", "#ff7a00", "#eab308", "#22c55e"],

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

    states: {
      hover: {
        filter: {
          type: "none",
        },
      },
      active: {
        filter: {
          type: "none",
        },
      },
    },

    plotOptions: {
      pie: {
        expandOnClick: false,

        donut: {
          size: "74%",
        },
      },
    },
  };

  return (
    <div className="bg-white border border-gray-200 rounded-lg overflow-hidden h-full">
      {/* HEADER */}
      <div className="px-4 py-3 border-b border-gray-200">
        <h3 className="text-sm font-semibold text-gray-800">
          Tickets by Priority
        </h3>
      </div>

      {/* ERROR */}
      {error ? (
        <div className="flex items-center justify-center h-[250px]">
          <p className="text-sm text-red-500 font-medium">
            Failed to load data
          </p>
        </div>
      ) : (
        /* BODY */
        <div className="flex items-center justify-between px-6 py-0">
          {/* DONUT */}
          <div className="relative flex items-center justify-center">
            <Chart
              key={JSON.stringify(series)}
              options={options}
              series={series}
              type="donut"
              width={215}
            />

            <div className="absolute text-center">
              <h2 className="text-[25px] font-bold text-gray-900">
                {centerPct}%
              </h2>
            </div>
          </div>

          {/* LEGEND */}
          <div className="flex flex-col gap-2 min-w-[140px]">
            <div className="flex items-center justify-between gap-6 text-sm">
              <div className="flex items-center gap-2 text-gray-600">
                <span className="w-2 h-2 rounded-full bg-[#f43f3f]"></span>
                Critical
              </div>

              <span className="font-semibold text-gray-800">
                {priorityMap.Critical}
              </span>
            </div>

            <div className="flex items-center justify-between gap-6 text-sm">
              <div className="flex items-center gap-2 text-gray-600">
                <span className="w-2 h-2 rounded-full bg-[#ff7a00]"></span>
                High
              </div>

              <span className="font-semibold text-gray-800">
                {priorityMap.High}
              </span>
            </div>

            <div className="flex items-center justify-between gap-6 text-sm">
              <div className="flex items-center gap-2 text-gray-600">
                <span className="w-2 h-2 rounded-full bg-[#eab308]"></span>
                Medium
              </div>

              <span className="font-semibold text-gray-800">
                {priorityMap.Medium}
              </span>
            </div>

            <div className="flex items-center justify-between gap-6 text-sm">
              <div className="flex items-center gap-2 text-gray-600">
                <span className="w-2 h-2 rounded-full bg-[#22c55e]"></span>
                Low
              </div>

              <span className="font-semibold text-gray-800">
                {priorityMap.Low}
              </span>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default PriorityGraph;
