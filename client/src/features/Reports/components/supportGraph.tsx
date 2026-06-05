import Chart from "react-apexcharts";
import type { ApexOptions } from "apexcharts";
import type { EngineerPerformance } from "../reportsSlice";

interface Props {
  data: EngineerPerformance | null;
  loading?: boolean;
}

const SupportEngineerGraph = ({ data, loading }: Props) => {
  if (loading) {
    return (
      <div className="bg-white border border-gray-200 rounded-xl h-full animate-pulse" />
    );
  }

  const categories = ["opened", "in progress", "solved", "closed", "conflict"];

  const series =
    data?.items?.map((engineer) => ({
      name: engineer.engineer_name,
      data: [
        engineer.opened,
        engineer.in_progress,
        engineer.solved,
        engineer.closed,
        engineer.conflict,
      ],
    })) ?? [];

  const flatVals = data?.items?.flatMap((e) => [
    e.opened,
    e.in_progress,
    e.solved,
    e.closed,
    e.conflict,
  ]);
  const maxVal = flatVals && flatVals.length > 0 ? Math.max(...flatVals) : 0;
  const roundedMax = Math.ceil(maxVal / 4) * 4 || 4;

  const CHART_COLORS = [
    "#3b82f6",
    "#10b981",
    "#f59e0b",
    "#ef4444",
    "#8b5cf6",
    "#ec4899",
    "#06b6d4",
    "#14b8a6",
  ];

  const options: ApexOptions = {
    chart: {
      type: "area",

      toolbar: {
        show: false,
      },

      zoom: {
        enabled: false,
      },

      dropShadow: {
        enabled: false,
      },
    },

    colors: CHART_COLORS,

    stroke: {
      curve: "smooth",
      width: 1.5,
    },

    fill: {
      type: "gradient",

      gradient: {
        shadeIntensity: 1,
        opacityFrom: 0.5,
        opacityTo: 0.04,
      },
    },

    grid: {
      borderColor: "#e5e7eb",
      strokeDashArray: 4,

      xaxis: {
        lines: {
          show: true,
        },
      },

      yaxis: {
        lines: {
          show: true,
        },
      },

      padding: {
        left: 10,
        right: 10,
      },
    },

    markers: {
      size: 3,

      colors: ["#ffffff"],

      strokeColors: CHART_COLORS,

      strokeWidth: 1.5,

      hover: {
        size: 4,
      },
    },

    dataLabels: {
      enabled: false,
    },

    legend: {
      show: false,
    },

    xaxis: {
      categories,

      tickPlacement: "between",

      labels: {
        style: {
          colors: "#6b7280",
          fontSize: "12px",
        },
      },

      axisBorder: {
        show: true,
        color: "#9b9999",
      },

      axisTicks: {
        show: false,
      },
    },

    yaxis: {
      min: 0,
      max: roundedMax,
      tickAmount: 4,

      labels: {
        style: {
          colors: "#9ca3af",
          fontSize: "12px",
        },
      },
    },

    tooltip: {
      theme: "light",
      custom: function ({ series, dataPointIndex, w }) {
        const rows = w.globals.seriesNames
          .map(
            (name: string, i: number) => `
            <div class="flex items-center gap-2 text-[13px] mb-1">
              <span class="w-2 h-2 rounded-full" style="background-color: ${w.globals.colors[i]}"></span>
              <span class="text-gray-600">${name}:</span>
              <span class="font-semibold text-gray-800">${series[i][dataPointIndex]}</span>
            </div>
          `,
          )
          .join("");
        return `<div class="bg-white border border-gray-200 rounded-lg shadow-sm px-3 py-2">${rows}</div>`;
      },
    },
  };

  return (
    <div className="bg-white border border-gray-200 rounded-xl overflow-hidden h-full">
      {/* HEADER */}
      <div className="px-4 py-3 border-b border-gray-200">
        <h3 className="text-[15px] font-semibold text-gray-800">
          Tickets per Support Engineer
        </h3>
      </div>

      {/* CHART */}
      <div className="px-2 pt-3">
        <Chart options={options} series={series} type="area" height={240} />
      </div>
    </div>
  );
};

export default SupportEngineerGraph;
