import Chart from "react-apexcharts";
import type { ApexOptions } from "apexcharts";

interface Props {
  data: any;
  loading?: boolean;
}

const TicketCategoryAnalysis = ({ data, loading }: Props) => {
  if (loading) {
    return (
      <div className="bg-white border border-gray-200 rounded-xl h-full animate-pulse" />
    );
  }

  const categories = data?.items?.map((item: any) => item.category) || [];

  const chartData = data?.items?.map((item: any) => item.count) || [];

  // SAFE HIGHEST VALUE
  const highestValue = chartData.length > 0 ? Math.max(...chartData) : 0;

  const highestIndex = chartData.indexOf(highestValue);

  // KEEP ORIGINAL COLORS/DESIGN
  const colors =
    chartData.length > 0
      ? chartData.map((_: any, index: number) =>
          index === highestIndex ? "#5b8def" : "#d1d5db",
        )
      : ["#d1d5db"];

  const series = [
    {
      name: "Tickets",
      data: chartData,
    },
  ];

  const maxCount = chartData.length > 0 ? Math.max(...chartData) : 0;
  const roundedMax = Math.ceil(maxCount / 5) * 5 || 5;

  const options: ApexOptions = {
    chart: {
      type: "bar",
      toolbar: {
        show: false,
      },
    },

    plotOptions: {
      bar: {
        columnWidth: "30%",
        borderRadius: 6,

        // ONLY TOP ROUNDED
        borderRadiusApplication: "end",
        borderRadiusWhenStacked: "last",

        distributed: true,
      },
    },

    colors,

    dataLabels: {
      enabled: false,
    },

    legend: {
      show: false,
    },

    grid: {
      borderColor: "#d1d5db",
      strokeDashArray: 4,

      // ADD VERTICAL + HORIZONTAL LINES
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

    xaxis: {
      categories,

      labels: {
        style: {
          colors: "#6b7280",
          fontSize: "12px",
        },
      },

      axisBorder: {
        show: true,
        color: "#9ca3af",
      },

      axisTicks: {
        show: false,
      },
    },

    yaxis: {
      min: 0,
      max: roundedMax,
      tickAmount: 5,

      labels: {
        style: {
          colors: "#9ca3af",
          fontSize: "12px",
        },
      },
    },

    tooltip: {
      custom: function ({ dataPointIndex }) {
        return `
          <div class="bg-white px-3 py-2 rounded-xl border border-gray-200 shadow-sm">
            <p class="text-[12px] text-gray-500">
              ${categories[dataPointIndex]}
            </p>
            <p class="text-[13px] font-medium text-gray-700">
              Tickets: ${chartData[dataPointIndex]}
            </p>
          </div>
        `;
      },
    },
  };

  return (
    <div className="bg-white border border-gray-200 rounded-xl overflow-hidden h-full">
      {/* HEADER */}
      <div className="px-4 py-3 border-b border-gray-200">
        <h3 className="text-[15px] font-semibold text-gray-800">
          Ticket Category Analysis
        </h3>
      </div>

      {/* CHART */}
      <div className="px-3 pt-4 pb-2">
        <Chart options={options} series={series} type="bar" height={230} />
      </div>
    </div>
  );
};

export default TicketCategoryAnalysis;
