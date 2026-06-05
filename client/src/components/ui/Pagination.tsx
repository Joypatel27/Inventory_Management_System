import React from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";

interface PaginationProps {
  currentPage: number;
  setCurrentPage: (page: number) => void;
  totalPages: number;
}
const Pagination = ({
  currentPage,
  setCurrentPage,
  totalPages,
}: PaginationProps) => {
  const getVisiblePages = () => {
    if (totalPages <= 3) {
      return Array.from({ length: Math.max(1, totalPages) }, (_, i) => i + 1);
    }

    if (currentPage <= 2) {
      return [1, 2, 3];
    }

    if (currentPage >= totalPages - 1) {
      return [totalPages - 2, totalPages - 1, totalPages];
    }

    return [currentPage - 1, currentPage, currentPage + 1];
  };

  const pages = getVisiblePages();

  return (
    <div className="flex items-center border border-gray-200 rounded-lg overflow-hidden bg-white">
      {/* LEFT */}
      <button
        onClick={() => currentPage > 1 && setCurrentPage(currentPage - 1)}
        className="px-3 py-1.5 text-gray-500 hover:bg-gray-50 border-r border-gray-200 disabled:opacity-50"
        disabled={currentPage <= 1}
      >
        <ChevronLeft className="w-4 h-4" />
      </button>

      {/* FIRST PAGE */}
      {pages[0] > 1 && (
        <>
          <button
            onClick={() => setCurrentPage(1)}
            className="px-3 py-1.5 text-sm border-r border-gray-200 hover:bg-gray-50"
          >
            1
          </button>
          <span className="px-2 text-gray-500 border-r border-gray-200">
            ...
          </span>
        </>
      )}

      {/* DYNAMIC PAGES */}
      {pages.map((page) => (
        <button
          key={page}
          onClick={() => setCurrentPage(page)}
          className={`px-3 py-1.5 text-sm border-r border-gray-200 ${
            currentPage === page
              ? "bg-gray-100 font-semibold text-gray-900"
              : "text-gray-500 hover:bg-gray-50"
          }`}
        >
          {page}
        </button>
      ))}

      {/* LAST PAGE */}
      {pages[pages.length - 1] < totalPages && (
        <>
          <span className="px-2 text-gray-500 border-r border-gray-200">
            ...
          </span>
          <button
            onClick={() => setCurrentPage(totalPages)}
            className="px-3 py-1.5 text-sm border-r border-gray-200 hover:bg-gray-50"
          >
            {totalPages}
          </button>
        </>
      )}

      {/* RIGHT */}
      <button
        onClick={() =>
          currentPage < totalPages && setCurrentPage(currentPage + 1)
        }
        className="px-3 py-1.5 text-gray-500 hover:bg-gray-50 disabled:opacity-50"
        disabled={currentPage >= totalPages}
      >
        <ChevronRight className="w-4 h-4" />
      </button>
    </div>
  );
};

export default Pagination;
