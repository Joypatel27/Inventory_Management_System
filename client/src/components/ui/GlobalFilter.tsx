import React, { useState, useEffect } from "react";
import { X, Search } from "lucide-react";
import DatePicker from "../../features/tickets/components/Calender";

export interface FilterOption {
  label: string;
  value: string;
}

export interface FilterSection {
  key: string;
  label: string;
  icon?: React.ReactNode;
  searchPlaceholder?: string;
  options?: any[];
  type: "checkbox" | "date" | "search" | "grouped-checkbox";
}

interface GlobalFilterProps {
  isOpen: boolean;
  onClose: () => void;
  sections: FilterSection[];
  onApply: (filters: Record<string, string[]>) => void;
  initialFilters?: Record<string, string[]>;
}

const GlobalFilter: React.FC<GlobalFilterProps> = ({
  isOpen,
  onClose,
  sections,
  onApply,
  initialFilters,
}) => {
  const [activeTab, setActiveTab] = useState(sections[0]?.key);
  const [filters, setFilters] = useState<Record<string, any>>(initialFilters || {});
  const [searchQuery, setSearchQuery] = useState("");

  useEffect(() => {
    setSearchQuery("");
  }, [activeTab]);

  // Re-seed internal filters from initialFilters whenever modal opens
  useEffect(() => {
    if (isOpen) {
      setFilters(initialFilters || {});
    }
  }, [isOpen]);

  if (!isOpen) return null;

  const handleToggle = (key: string, value: string) => {
    setFilters((prev) => {
      const current = prev[key] || [];
      if (value === "all") {
        return { ...prev, [key]: [] };
      }

      const exists = current.includes(value);
      return {
        ...prev,
        [key]: exists
          ? current.filter((v: string) => v !== value)
          : [...current, value],
      };
    });
  };

  const activeSection = sections.find((s) => s.key === activeTab);

  const getOptionLabel = (key: string, value: string) => {
    const sec = sections.find((s) => s.key === key);
    if (!sec) return value;
    if (sec.type === "grouped-checkbox") {
      for (const group of sec.options || []) {
        const item = group.items?.find((o: any) => o.value === value);
        if (item) return item.label;
      }
    }
    return sec.options?.find((o: any) => o.value === value)?.label || value;
  };

  return (
    <div
      className="fixed inset-0 z-[100] flex items-center justify-center bg-black/60 p-4"
      onClick={onClose}
    >
      <div
        className="bg-white rounded-xl shadow-2xl w-[600px] h-[450px] flex overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        {/* LEFT SIDEBAR */}
        <div className="w-[220px] border-r p-5 flex flex-col">
          <h2 className="text-xl font-bold mb-6 text-gray-900">Filter</h2>
          <div className="space-y-1.5 flex-1 overflow-y-auto">
            {sections.map((sec) => {
              const count = filters[sec.key]?.length || 0;
              return (
                <button
                  key={sec.key}
                  onClick={() => setActiveTab(sec.key)}
                  className={`w-full flex items-center justify-between px-3 py-2.5 rounded-lg transition-colors ${activeTab === sec.key
                      ? "bg-blue-50 text-blue-600"
                      : "text-gray-900 hover:bg-gray-50"
                    }`}
                >
                  <div className="flex items-center gap-3">
                    {sec.icon && (
                      <span className={`${activeTab === sec.key ? "text-blue-600" : "text-gray-900"}`}>
                        {sec.icon}
                      </span>
                    )}
                    <span className="font-medium text-[14px]">{sec.label}</span>
                  </div>
                  {count > 0 && (
                    <span
                      className={`text-[12px] font-medium flex items-center justify-center ${activeTab === sec.key
                          ? "bg-blue-600 text-white w-5 h-5 rounded-full"
                          : "text-gray-500 w-5 h-5"
                        }`}
                    >
                      {count}
                    </span>
                  )}
                </button>
              );
            })}
          </div>
        </div>

        {/* RIGHT CONTENT */}
        <div className="flex-1 flex flex-col bg-white">
          {activeSection && (
            <>
              {/* SEARCH BAR */}
              <div className="p-5 border-b border-gray-100">
                <div className="relative">
                  <Search className="w-4 h-4 text-gray-400 absolute left-3 top-1/2 -translate-y-1/2" />
                  <input
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder={activeSection.searchPlaceholder || "Search..."}
                    className="w-full border border-gray-200 pl-9 pr-3 py-2 rounded-lg text-[13px] focus:outline-none focus:ring-1 focus:ring-blue-500 focus:border-blue-500"
                  />
                </div>

                {/* PILLS */}
                {(filters[activeSection.key]?.length || 0) > 0 && (
                  <div className={`flex flex-col gap-2 ${activeSection.type === "grouped-checkbox" ? "mt-4" : "mt-7"}`}>
                    <div className="flex flex-wrap gap-2">
                      {filters[activeSection.key].map((val: string) => (
                        <span
                          key={val}
                          className="bg-blue-50 border border-blue-100 text-blue-600 px-3 py-1 rounded-full flex items-center gap-1.5 text-[12px] font-medium"
                        >
                          {getOptionLabel(activeSection.key, val)}
                          <X
                            className="w-3.5 h-3.5 cursor-pointer hover:text-blue-800"
                            onClick={() => handleToggle(activeSection.key, val)}
                          />
                        </span>
                      ))}
                    </div>
                    {activeSection.type === "grouped-checkbox" && (
                      <span className="text-[11px] text-gray-400 mt-1">
                        Showing sub-categories for selected categories
                      </span>
                    )}
                  </div>
                )}
              </div>

              {/* OPTIONS LIST */}
              <div className="flex-1 overflow-y-auto p-5">
                      {activeSection.type === "checkbox" && (
                        <div className="space-y-4">
                          {/* ALL Checkbox */}
                          <label className="flex items-center gap-3 cursor-pointer group">
                            <div className="relative flex items-center justify-center">
                              <input
                                type="checkbox"
                                checked={!filters[activeSection.key]?.length}
                                onChange={() => handleToggle(activeSection.key, "all")}
                                className="peer appearance-none w-4 h-4 border border-gray-300 rounded focus:outline-none focus:ring-2 focus:ring-blue-500/20 checked:bg-blue-600 checked:border-blue-600 transition-all cursor-pointer"
                              />
                              <svg className="absolute w-2.5 h-2.5 text-white pointer-events-none opacity-0 peer-checked:opacity-100" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={3}>
                                <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
                              </svg>
                            </div>
                            <span className="text-[13px] text-gray-700 font-medium group-hover:text-gray-900 transition-colors">
                              All
                            </span>
                          </label>

                          {activeSection.options
                            ?.filter(opt => opt.label.toLowerCase().includes(searchQuery.toLowerCase()))
                            .map((opt) => {
                              const selected = filters[activeSection.key]?.includes(opt.value);
                              return (
                                <label
                                  key={opt.value}
                                  className="flex items-center gap-3 cursor-pointer group"
                                >
                                  <div className="relative flex items-center justify-center">
                                    <input
                                      type="checkbox"
                                      checked={selected || false}
                                      onChange={() => handleToggle(activeSection.key, opt.value)}
                                      className="peer appearance-none w-4 h-4 border border-gray-300 rounded focus:outline-none focus:ring-2 focus:ring-blue-500/20 checked:bg-blue-600 checked:border-blue-600 transition-all cursor-pointer"
                                    />
                                    <svg className="absolute w-2.5 h-2.5 text-white pointer-events-none opacity-0 peer-checked:opacity-100" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={3}>
                                      <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
                                    </svg>
                                  </div>
                                  <span className="text-[13px] text-gray-700 font-medium group-hover:text-gray-900 transition-colors">
                                    {opt.label}
                                  </span>
                                </label>
                              );
                            })}
                        </div>
                      )}

                      {activeSection.type === "grouped-checkbox" && (
                        <div className="space-y-4">
                          {activeSection.options?.map((groupObj: any, idx: number) => {
                            const filteredItems = groupObj.items?.filter((opt: any) =>
                              opt.label.toLowerCase().includes(searchQuery.toLowerCase())
                            );

                            if (!filteredItems?.length) return null;

                            return (
                              <div
                                key={idx}
                                className="bg-gray-50/50 border border-gray-100 rounded-lg p-3"
                              >
                                <div className="flex justify-between items-center mb-3 px-1">
                                  <h4 className="text-[13px] font-semibold text-gray-800">
                                    {groupObj.group}
                                  </h4>
                                  <span className="text-[11px] text-gray-400">
                                    {groupObj.items.length} options
                                  </span>
                                </div>

                                <div className="grid grid-cols-2 gap-2">
                                  {filteredItems.map((opt: any) => {
                                    const selected = filters[activeSection.key]?.includes(
                                      opt.value
                                    );
                                    return (
                                      <label
                                        key={opt.value}
                                        className={`flex items-center gap-2 p-2 rounded-lg border cursor-pointer transition-colors ${selected
                                            ? "border-blue-500 bg-white"
                                            : "border-gray-200 bg-white hover:bg-gray-50"
                                          }`}
                                      >
                                        <div className="relative flex items-center justify-center shrink-0">
                                          <input
                                            type="checkbox"
                                            checked={selected || false}
                                            onChange={() =>
                                              handleToggle(activeSection.key, opt.value)
                                            }
                                            className="peer appearance-none w-4 h-4 border border-gray-300 rounded focus:outline-none focus:ring-2 focus:ring-blue-500/20 checked:bg-blue-600 checked:border-blue-600 transition-all cursor-pointer"
                                          />
                                          <svg
                                            className="absolute w-2.5 h-2.5 text-white pointer-events-none opacity-0 peer-checked:opacity-100"
                                            fill="none"
                                            viewBox="0 0 24 24"
                                            stroke="currentColor"
                                            strokeWidth={3}
                                          >
                                            <path
                                              strokeLinecap="round"
                                              strokeLinejoin="round"
                                              d="M5 13l4 4L19 7"
                                            />
                                          </svg>
                                        </div>
                                        <span className="text-[12px] text-gray-700 font-medium truncate">
                                          {opt.label}
                                        </span>
                                      </label>
                                    );
                                  })}
                                </div>
                              </div>
                            );
                          })}
                        </div>
                      )}

                      {activeSection.type === "date" && (
                        <div className="space-y-4">
                          {/* Simplified Date implementation for now, matching design with radio-like checkboxes */}
                          {activeSection.options?.map((opt) => {
                            const selected = filters[activeSection.key]?.includes(opt.value);
                            return (
                              <label
                                key={opt.value}
                                className="flex flex-col gap-2"
                              >
                                <div className="flex items-center gap-3 cursor-pointer group">
                                  <div className="relative flex items-center justify-center">
                                    <input
                                      type="checkbox"
                                      checked={selected || false}
                                      onChange={() => {
                                        // For date, it might act like a radio button (only one selected)
                                        setFilters(prev => ({ ...prev, [activeSection.key]: [opt.value] }));
                                      }}
                                      className="peer appearance-none w-4 h-4 border border-gray-300 rounded-full focus:outline-none focus:ring-2 focus:ring-blue-500/20 checked:bg-blue-600 checked:border-blue-600 transition-all cursor-pointer"
                                    />
                                    <div className="absolute w-2 h-2 bg-white rounded-full pointer-events-none opacity-0 peer-checked:opacity-100"></div>
                                  </div>
                                  <span className="text-[13px] text-gray-700 font-medium group-hover:text-gray-900 transition-colors">
                                    {opt.label}{opt.value === "custom" ? ":" : ""}
                                  </span>
                                </div>

                                {/* Render custom date inputs if 'custom' is selected */}
                                {opt.value === "custom" && selected && (
                                  <div className="ml-7 mt-1">
                                    <DatePicker />
                                  </div>
                                )}
                              </label>
                            );
                          })}
                        </div>
                      )}
                    </div>
                  </>
                )}

                <div className="flex justify-between items-center p-5 border-t border-gray-100">
                  <button
                    onClick={() => setFilters({})}
                    className="text-[13px] font-medium text-gray-500 hover:text-gray-800 transition-colors"
                  >
                    Clear all
                  </button>

                  <button
                    onClick={() => {
                      onApply(filters);
                      onClose();
                    }}
                    className="bg-blue-600 hover:bg-blue-700 transition-colors text-white px-6 py-2 rounded-lg text-[13px] font-medium"
                  >
                    Apply Filters
                  </button>
                </div>
              </div>
            </div>
        </div>
        );
};

        export default GlobalFilter;