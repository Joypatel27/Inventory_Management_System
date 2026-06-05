import React, { useState, useEffect, useMemo } from "react";
import { useDispatch, useSelector } from "react-redux";
import type { RootState } from "../../../app/store";
import emptyImg from "../../../assets/userfilterempty.svg";
import DatePicker from "../../../components/ui/DatePicker";
import Button from "../../../components/ui/Button";
import Search from "../../../components/ui/Search";
import { getClientAssets } from "../../../services/clientAssetsApi";
import {
  LayoutGrid,
  SquareUserRound,
  MonitorSpeaker,
  CalendarDays,
  BadgeCheck,
  X,
  Check,
} from "lucide-react";
import {
  setFilterActiveTab,
  setFilterSearchQuery,
  addSelectedDeveloper,
  removeSelectedDeveloper,
  toggleClientProject,
  removeClientProject,
  toggleBrand,
  removeBrand,
  toggleAssetStatus,
  removeAssetStatus,
  setDateFilterMode,
  setStartDate,
  setEndDate,
  applyClientAssetFilters,
  clearClientAssetFilters,
  type FilterTabType,
  type DeveloperItem,
} from "../clientAssetsSlice";

const STATUSES = ["Assigned", "Returned"];

interface ClientFilterProps {
  onClose: () => void;
  onApply: (filters: {
    developer_name?: string;
    client_project?: string;
    brand?: string;
    status?: string;
    start_date?: string;
    end_date?: string;
  }) => void;
}

const ClientFilter = ({ onClose, onApply }: ClientFilterProps) => {
  const dispatch = useDispatch();
  const {
    filterActiveTab,
    filterSearchQuery,
    selectedDevelopers,
    selectedClientProjects,
    selectedBrands,
    selectedStatuses,
    dateFilterMode,
    startDate,
    endDate,
  } = useSelector((state: RootState) => state.clientAssets);

  const [debouncedSearch, setDebouncedSearch] = useState("");
  const [isSearching, setIsSearching] = useState(false);
  const [filterAssets, setFilterAssets] = useState<any[]>([]);

  useEffect(() => {
    const loadFilterAssets = async () => {
      try {
        const res = await getClientAssets({ limit: 1000 });
        setFilterAssets(res.items || res || []);
      } catch (err) {
        console.error("Failed to fetch backend filter assets:", err);
      }
    };
    loadFilterAssets();
  }, []);

  useEffect(() => {
    if (filterActiveTab !== "Developer") return;
    setIsSearching(true);
    const handler = setTimeout(() => {
      setDebouncedSearch(filterSearchQuery);
      setIsSearching(false);
    }, 250);
    return () => clearTimeout(handler);
  }, [filterSearchQuery, filterActiveTab]);

  const allDevelopers = useMemo<DeveloperItem[]>(() => {
    const seen = new Set<string>();
    const result: DeveloperItem[] = [];
    filterAssets.forEach((asset: any) => {
      const name = asset.developer_name || "";
      if (name && !seen.has(name)) {
        seen.add(name);
        const parts = name.trim().split(/\s+/);
        const initials = parts.length > 1 ? (parts[0][0] + parts[parts.length - 1][0]).toUpperCase() : (parts[0]?.[0] || "").toUpperCase();
        result.push({ id: name, name, initials });
      }
    });
    return result;
  }, [filterAssets]);

  const allClientProjects = useMemo(() => Array.from(new Set(filterAssets.map((a: any) => a.client_name || a.client_project || ""))).filter(Boolean).sort() as string[], [filterAssets]);
  const allBrands = useMemo(() => Array.from(new Set(filterAssets.map((a: any) => a.brand || ""))).filter(Boolean).sort() as string[], [filterAssets]);

  const filteredDevelopers = useMemo(() => !debouncedSearch.trim() ? [] : allDevelopers.filter((d) => d.name.toLowerCase().includes(debouncedSearch.toLowerCase())), [allDevelopers, debouncedSearch]);
  const filteredClientProjects = useMemo(() => !filterSearchQuery.trim() ? allClientProjects : allClientProjects.filter((v) => v.toLowerCase().includes(filterSearchQuery.toLowerCase())), [allClientProjects, filterSearchQuery]);
  const filteredBrands = useMemo(() => !filterSearchQuery.trim() ? allBrands : allBrands.filter((v) => v.toLowerCase().includes(filterSearchQuery.toLowerCase())), [allBrands, filterSearchQuery]);
  const filteredStatuses = useMemo(() => !filterSearchQuery.trim() ? STATUSES : STATUSES.filter((v) => v.toLowerCase().includes(filterSearchQuery.toLowerCase())), [filterSearchQuery]);

  const getSearchPlaceholder = () => {
    const maps: Record<FilterTabType, string> = {
      Developer: "Search developer...",
      ClientProject: "Search client / project...",
      Brand: "Search brand...",
      AssignedDate: "Search assigned date...",
      Status: "Search status..."
    };
    return maps[filterActiveTab] || "Search...";
  };

  const handleClearAll = () => {
    dispatch(clearClientAssetFilters());
    onApply({});
  };

  const handleApply = () => {
    const filters: any = {};
    if (selectedDevelopers.length) filters.developer_name = selectedDevelopers[0].name;
    if (selectedClientProjects.length) filters.client_project = selectedClientProjects[0];
    if (selectedBrands.length) filters.brand = selectedBrands[0];
    if (selectedStatuses.length) filters.status = selectedStatuses[0];
    if (dateFilterMode && startDate) filters.start_date = startDate;
    if (dateFilterMode && endDate) filters.end_date = endDate;
    dispatch(applyClientAssetFilters(filters));
    onApply(filters);
    onClose();
  };

  const renderSidebarItem = (label: string, Icon: React.ComponentType<{ className?: string }>, tabName: FilterTabType) => {
    const isActive = filterActiveTab === tabName;
    const tabCounts: Record<FilterTabType, number> = {
      Developer: selectedDevelopers.length,
      ClientProject: selectedClientProjects.length,
      Brand: selectedBrands.length,
      AssignedDate: dateFilterMode ? 1 : 0,
      Status: selectedStatuses.length
    };
    const count = tabCounts[tabName] || 0;

    return (
      <button
        key={tabName}
        onClick={() => dispatch(setFilterActiveTab(tabName))}
        className={`w-full flex items-center justify-between px-3 py-3 rounded-lg text-[12px] font-medium transition-colors ${
          isActive ? "bg-[#f0f5ff] text-[#2563eb]" : "text-[#111827] hover:bg-gray-50 bg-transparent hover:text-gray-900 border-none shadow-none"
        }`}
      >
        <div className="flex items-center gap-3">
          <Icon className={`w-5 h-5 ${isActive ? "text-[#2563eb]" : "text-gray-600"}`} />
          <span>{label}</span>
        </div>
        {count > 0 && (
          <span className={`rounded-full w-5 h-5 text-[11px] flex items-center justify-center font-bold shrink-0 ${isActive ? "bg-[#2563eb] text-white" : "bg-gray-100 text-gray-600"}`}>
            {count}
          </span>
        )}
      </button>
    );
  };

  const renderDeveloperContent = () => {
    if (!debouncedSearch.trim() && !selectedDevelopers.length) {
      return (
        <div className="flex-1 flex flex-col items-center justify-center pt-6">
          <img src={emptyImg} alt="empty" className="max-w-[300px] w-full h-auto object-contain" />
        </div>
      );
    }

    if (debouncedSearch.trim() !== "") {
      return (
        <div className="flex flex-col gap-3 px-6 pb-4">
          {isSearching ? (
            <div className="flex items-center justify-center p-4">
              <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-[#2563eb]" />
              <span className="ml-2 text-sm text-gray-500">Searching...</span>
            </div>
          ) : !filteredDevelopers.length ? (
            <div className="p-4 text-center text-sm text-gray-500">No matching developers found</div>
          ) : (
            filteredDevelopers.map((dev) => {
              const isSel = selectedDevelopers.some((d) => d.id === dev.id);
              return (
                <div
                  key={dev.id}
                  onClick={() => {
                    if (isSel) dispatch(removeSelectedDeveloper(dev.id));
                    else dispatch(addSelectedDeveloper(dev));
                    dispatch(setFilterSearchQuery(""));
                  }}
                  className="flex items-center justify-between px-4 py-2.5 hover:bg-[#f0f5ff]/40 cursor-pointer transition-colors border border-gray-100 rounded-lg text-left"
                >
                  <div className="flex items-center gap-3">
                    <div className="w-8 h-8 rounded-full bg-[#1e3a8a] text-white flex items-center justify-center text-xs font-semibold shrink-0">{dev.initials}</div>
                    <p className="text-[12px] font-medium text-gray-900">{dev.name}</p>
                  </div>
                  {isSel && <Check className="w-4 h-4 text-[#2563eb]" strokeWidth={3} />}
                </div>
              );
            })
          )}
        </div>
      );
    }

    return (
      <div className="flex flex-col gap-3 px-6 pb-4">
        {selectedDevelopers.map((dev) => (
          <div
            key={dev.id}
            onClick={() => dispatch(removeSelectedDeveloper(dev.id))}
            className="flex items-center justify-between p-3 border border-gray-200 hover:border-[#2563eb] rounded-lg cursor-pointer transition-all bg-white"
          >
            <div className="flex items-center gap-4">
              <div className="w-10 h-10 rounded-full bg-[#1e3a8a] text-white flex items-center justify-center text-sm font-medium shrink-0">{dev.initials}</div>
              <h4 className="text-[15px] font-medium text-gray-900 text-left">{dev.name}</h4>
            </div>
            <X className="w-4 h-4 text-gray-400" />
          </div>
        ))}
      </div>
    );
  };

  const renderAssignedDateContent = () => {
    const DATE_PRESETS: { label: string; value: "today" | "tomorrow" | "yesterday" | "custom" }[] = [
      { label: "Today", value: "today" },
      { label: "Tomorrow", value: "tomorrow" },
      { label: "Yesterday", value: "yesterday" },
      { label: "Custom Date Range:", value: "custom" },
    ];

    return (
      <div className="px-6 flex flex-col gap-4">
        {DATE_PRESETS.map((preset) => {
          const isSelected = dateFilterMode === preset.value;
          return (
            <div key={preset.value}>
              <label className="flex items-center gap-3 cursor-pointer group" onClick={() => dispatch(setDateFilterMode(preset.value))}>
                <div className={`w-5 h-5 rounded-full border-2 flex items-center justify-center transition-colors flex-shrink-0 ${isSelected ? "border-[#2563eb]" : "border-gray-300 group-hover:border-[#2563eb]"}`}>
                  {isSelected && <div className="w-2.5 h-2.5 rounded-full bg-[#2563eb]" />}
                </div>
                <span className={`text-[13px] font-medium transition-colors ${isSelected ? "text-[#2563eb]" : "text-[#374151]"}`}>{preset.label}</span>
              </label>

              {preset.value === "custom" && isSelected && (
                <div className="mt-3 ml-8 flex items-end gap-3">
                  <div className="flex-1">
                    <DatePicker label="" value={startDate} placeholder="Start date" onChange={(e) => dispatch(setStartDate(e.target.value))} />
                  </div>
                  <span className="text-sm text-gray-500 mb-3 flex-shrink-0">and</span>
                  <div className="flex-1">
                    <DatePicker label="" value={endDate} placeholder="End date" onChange={(e) => dispatch(setEndDate(e.target.value))} />
                  </div>
                </div>
              )}
            </div>
          );
        })}
      </div>
    );
  };

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/60 p-4" onClick={onClose}>
      <div className="bg-white rounded-xl shadow-2xl w-[650px] h-[450px] flex overflow-hidden border border-gray-200" onClick={(e) => e.stopPropagation()}>
        <div className="w-[200px] border-r border-gray-200 bg-white flex flex-col p-6">
          <h2 className="text-[21px] font-bold text-[#111827] mb-6 text-left">Filter</h2>
          <div className="flex flex-col gap-1">
            {renderSidebarItem("Developer", LayoutGrid, "Developer")}
            {renderSidebarItem("Client / Project", SquareUserRound, "ClientProject")}
            {renderSidebarItem("Brand", MonitorSpeaker, "Brand")}
            {renderSidebarItem("Assigned Date", CalendarDays, "AssignedDate")}
            {renderSidebarItem("Status", BadgeCheck, "Status")}
          </div>
        </div>

        <div className="flex-1 flex flex-col bg-[#fafafa]/50">
          {filterActiveTab !== "AssignedDate" ? (
            <div className="p-5 pb-3 bg-white border-b border-white z-20 sticky top-0">
              <Search
                value={filterSearchQuery}
                onChange={(e) => dispatch(setFilterSearchQuery(e.target.value))}
                placeholder={getSearchPlaceholder()}
                variant="page"
                className="w-full"
              />

              {filterActiveTab === "Developer" && filterSearchQuery.trim() !== "" && (
                <div className="absolute left-5 right-5 top-full mt-1.5 bg-white border border-gray-200 rounded-lg shadow-xl z-[60] max-h-60 overflow-y-auto">
                  {isSearching ? (
                    <div className="flex items-center justify-center p-4">
                      <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-[#2563eb]" />
                      <span className="ml-2 text-sm text-gray-500">Searching...</span>
                    </div>
                  ) : !filteredDevelopers.length ? (
                    <div className="p-4 text-center text-sm text-gray-500">No matching developers found</div>
                  ) : (
                    <div className="py-1">
                      {filteredDevelopers.map((dev) => {
                        const isSel = selectedDevelopers.some((d) => d.id === dev.id);
                        return (
                          <div
                            key={dev.id}
                            onClick={() => {
                              if (isSel) dispatch(removeSelectedDeveloper(dev.id));
                              else dispatch(addSelectedDeveloper(dev));
                              dispatch(setFilterSearchQuery(""));
                            }}
                            className="flex items-center justify-between px-4 py-2.5 hover:bg-[#f0f5ff]/40 cursor-pointer transition-colors border-b border-gray-50 last:border-0 text-left"
                          >
                            <div className="flex items-center gap-3">
                              <div className="w-8 h-8 rounded-full bg-[#1e3a8a] text-white flex items-center justify-center text-xs font-semibold shrink-0">{dev.initials}</div>
                              <p className="text-[14px] font-medium text-gray-900">{dev.name}</p>
                            </div>
                            {isSel && <Check className="w-4 h-4 text-[#2563eb]" strokeWidth={3} />}
                          </div>
                        );
                      })}
                    </div>
                  )}
                </div>
              )}
            </div>
          ) : (
            <div className="p-5 pb-3 bg-white border-b border-white z-20 sticky top-0 pointer-events-none opacity-60">
              <Search placeholder="Search assigned date..." variant="page" className="w-full" />
            </div>
          )}

          <div className="w-full bg-white border-b border-gray-100 flex-shrink-0">
            {filterActiveTab === "Developer" && (
              <SelectedDeveloperPills selectedDevelopers={selectedDevelopers} onRemove={(id) => dispatch(removeSelectedDeveloper(id))} />
            )}
            {filterActiveTab === "ClientProject" && (
              <TopSelectedPills items={selectedClientProjects} onRemove={(v) => dispatch(removeClientProject(v))} />
            )}
            {filterActiveTab === "Brand" && (
              <TopSelectedPills items={selectedBrands} onRemove={(v) => dispatch(removeBrand(v))} />
            )}
            {filterActiveTab === "Status" && (
              <TopSelectedPills items={selectedStatuses} onRemove={(v) => dispatch(removeAssetStatus(v))} />
            )}
          </div>

          <div className="flex-1 overflow-y-auto bg-white pt-4">
            {filterActiveTab === "Developer" && renderDeveloperContent()}
            {filterActiveTab === "AssignedDate" && renderAssignedDateContent()}
            {filterActiveTab === "ClientProject" && (
              <CheckboxList items={filteredClientProjects} selectedItems={selectedClientProjects} onToggle={(v) => dispatch(toggleClientProject(v))} />
            )}
            {filterActiveTab === "Brand" && (
              <CheckboxList items={filteredBrands} selectedItems={selectedBrands} onToggle={(v) => dispatch(toggleBrand(v))} />
            )}
            {filterActiveTab === "Status" && (
              <CheckboxList items={filteredStatuses} selectedItems={selectedStatuses} onToggle={(v) => dispatch(toggleAssetStatus(v))} />
            )}
          </div>

          <div className="h-px bg-gray-100 w-full" />
          <div className="p-6 bg-white flex items-center justify-between">
            <Button
              onclick={handleClearAll}
              variant="outline"
              className="text-[14px] font-medium text-gray-500 hover:text-gray-900 border-none shadow-none hover:bg-transparent px-0"
              text="Clear all"
            />
            <Button
              onclick={handleApply}
              className="px-5 py-1.5 bg-[#2563eb] text-white text-[13px] font-medium rounded-lg hover:bg-blue-700 transition-colors shadow-sm"
              text="Apply Filters"
            />
          </div>
        </div>
      </div>
    </div>
  );
};

const TopSelectedPills = ({ items, onRemove }: { items: string[]; onRemove: (item: string) => void }) => {
  if (!items.length) return null;
  return (
    <div className="flex flex-wrap gap-2 mb-4 px-6">
      {items.map((item) => (
        <div key={item} className="flex items-center gap-1.5 px-3 py-1 bg-[#f0f5ff] border border-[#dbeafe] text-[#2563eb] rounded-full text-sm font-medium">
          {item}
          <button onClick={() => onRemove(item)} className="hover:bg-[#dbeafe] rounded-full p-0.5 transition-colors border-none shadow-none bg-transparent hover:text-blue-700 w-auto h-auto min-h-0">
            <X className="w-3.5 h-3.5" />
          </button>
        </div>
      ))}
    </div>
  );
};

const SelectedDeveloperPills = ({ selectedDevelopers, onRemove }: { selectedDevelopers: DeveloperItem[]; onRemove: (id: string) => void }) => {
  if (!selectedDevelopers.length) return null;
  return (
    <div className="flex flex-wrap gap-2 mb-4 px-6">
      {selectedDevelopers.map((dev) => (
        <div key={dev.id} className="flex items-center gap-1.5 px-3 py-1 bg-[#f0f5ff] border border-[#dbeafe] text-[#2563eb] rounded-full text-sm font-medium">
          {dev.name}
          <button onClick={() => onRemove(dev.id)} className="hover:bg-[#dbeafe] rounded-full p-0.5 transition-colors border-none shadow-none bg-transparent hover:text-blue-700 w-auto h-auto min-h-0">
            <X className="w-3.5 h-3.5" />
          </button>
        </div>
      ))}
    </div>
  );
};

const CheckboxList = ({ items, selectedItems, onToggle }: { items: string[]; selectedItems: string[]; onToggle: (item: string) => void }) => {
  if (!items.length) return <div className="p-4 text-center text-sm text-gray-400">No options available</div>;
  const isAllSelected = selectedItems.length === 0;

  return (
    <div className="px-6 flex flex-col gap-4">
      <label className="flex items-center gap-3 cursor-pointer group">
        <div onClick={() => onToggle("All")} className={`w-5 h-5 rounded border flex items-center justify-center transition-colors cursor-pointer ${isAllSelected ? "bg-[#2563eb] border-[#2563eb]" : "border-gray-300 group-hover:border-[#2563eb]"}`}>
          {isAllSelected && <Check className="w-3.5 h-3.5 text-white" strokeWidth={3} />}
        </div>
        <span className="text-[15px] text-[#374151]">All</span>
      </label>

      {items.map((item) => {
        const isSelected = selectedItems.includes(item);
        return (
          <label key={item} className="flex items-center gap-3 cursor-pointer group">
            <div onClick={() => onToggle(item)} className={`w-5 h-5 rounded border flex items-center justify-center transition-colors cursor-pointer ${isSelected ? "bg-[#2563eb] border-[#2563eb]" : "border-gray-300 group-hover:border-[#2563eb]"}`}>
              {isSelected && <Check className="w-3.5 h-3.5 text-white" strokeWidth={3} />}
            </div>
            <span className="text-[15px] text-[#374151] text-left">{item}</span>
          </label>
        );
      })}
    </div>
  );
};

export default ClientFilter;
