import React, { useState, useEffect } from "react";
import { X, Search, CalendarDays, MapPin, Monitor } from "lucide-react";
import { useDispatch, useSelector } from "react-redux";
import type { AppDispatch, RootState } from "../../../app/store";
import {
  fetchSmartSuggestionsThunk,
  fetchEmployeesThunk,
  assignAssetThunk,
} from "../inventorySlice";
import { showToast } from "../../../components/ui/Toast";
import { assignAssetSchema } from "../inventorySchema";

interface InventoryItem {
  assetId: string;
  category: string;
  subCategory: string;
  serialNo: string;
  assignedTo: string;
  status: string;
}

interface Props {
  isOpen: boolean;
  onClose: () => void;
  item: InventoryItem | null;
  onAssignSuccess?: () => void;
}

const getInitials = (name: string) =>
  name
    .split(" ")
    .map((n) => n[0])
    .join("")
    .toUpperCase()
    .slice(0, 2);

const todayISO = () => new Date().toISOString().split("T")[0];

type SelectablePerson = {
  id: string;
  name: string;
  ticketId: string;
  department?: string;
  date?: string;
  time?: string;
};

const AssignedToModal: React.FC<Props> = ({
  isOpen,
  onClose,
  item,
  onAssignSuccess,
}) => {
  const dispatch = useDispatch<AppDispatch>();

  const {
    suggestions,
    suggestionsLoading,
    employees,
    employeesLoading,
    assignLoading,
  } = useSelector((state: RootState) => state.inventory);

  const [activeTab, setActiveTab] = useState<"suggested" | "search">(
    "suggested",
  );
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedPerson, setSelectedPerson] = useState<SelectablePerson | null>(
    null,
  );
  const [assignedDate, setAssignedDate] = useState(todayISO());
  const [location, setLocation] = useState("");
  const [tableNo, setTableNo] = useState("");
  const [validationErrors, setValidationErrors] = useState<
    Record<string, string>
  >({});

  useEffect(() => {
    if (isOpen && item?.assetId) {
      dispatch(fetchSmartSuggestionsThunk(item.assetId));
      setSelectedPerson(null);
      setAssignedDate(todayISO());
      setSearchQuery("");
      setLocation("");
      setTableNo("");
      setActiveTab("suggested");
    }
  }, [isOpen, item?.assetId, dispatch]);

  useEffect(() => {
    if (activeTab === "search") {
      dispatch(fetchEmployeesThunk(undefined));
    }
  }, [activeTab, dispatch]);

  const filteredEmployees: SelectablePerson[] = searchQuery
    ? employees
        .filter(
          (e) =>
            e.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
            e.ticketId.toLowerCase().includes(searchQuery.toLowerCase()),
        )
        .map((e) => ({
          id: e.id,
          name: e.name,
          ticketId: e.ticketId,
          department: e.department || "",
        }))
    : employees.map((e) => ({
        id: e.id,
        name: e.name,
        ticketId: e.ticketId,
        department: e.department || "",
      }));

  const handleAssign = async () => {
    if (!item || !selectedPerson) return;

    // Validate form using Zod schema
    const validation = assignAssetSchema.safeParse({
      assignedTo: selectedPerson.id,
      assignedDate,
      location,
      tableNo,
    });
    if (!validation.success) {
      const errors: Record<string, string> = {};
      validation.error.issues.forEach((issue) => {
        const path = issue.path[0] as string;
        errors[path] = issue.message;
      });
      setValidationErrors(errors);
      showToast({
        message: "Failed to assign asset. Please fill in all required fields.",
        type: "error",
      });
      return;
    }

    setValidationErrors({});
    const result = await dispatch(
      assignAssetThunk({
        asset_id: item.assetId,
        assigned_to: selectedPerson.id,
        assigned_date: assignedDate,
        location: location || undefined,
        table_no: tableNo || undefined,
        ticket_id:
          activeTab === "suggested" ? selectedPerson.ticketId : undefined,
      }),
    );
    if (assignAssetThunk.fulfilled.match(result)) {
      showToast({ message: "Asset assigned successfully", type: "success" });
      onAssignSuccess?.();
      onClose();
    } else {
      showToast({ message: "Failed to assign asset", type: "error" });
    }
  };

  if (!isOpen) return null;

  const renderCard = (person: SelectablePerson, showDateTime: boolean) => {
    const isSelected = selectedPerson?.id === person.id;
    return (
      <div key={person.id} className="border border-gray-200 rounded-xl p-3">
        <div className="flex items-start gap-3">
          <div className="w-10 h-10 rounded-full bg-blue-900 text-white flex items-center justify-center text-xs font-semibold flex-shrink-0">
            {getInitials(person.name)}
          </div>
          <div>
            <h4 className="text-sm font-medium text-gray-800">{person.name}</h4>
            <p className="text-xs text-gray-400">
              {person.id} • {person.department}
            </p>
          </div>
        </div>

        <div className="flex items-center justify-between mt-4">
          {showDateTime && (person.date || person.time) ? (
            <div className="flex items-center gap-4 text-xs text-gray-400">
              {person.date && (
                <div className="flex items-center gap-1">
                  <CalendarDays className="w-3 h-3" />
                  {person.date}
                </div>
              )}
              {person.time && <div>{person.time}</div>}
            </div>
          ) : (
            <div />
          )}
          <button
            onClick={() => setSelectedPerson(person)}
            className={`px-4 py-1.5 rounded-lg text-sm font-medium border transition ${
              isSelected
                ? "bg-blue-100 text-blue-600 border-blue-200"
                : "bg-white text-gray-600 border-gray-300 hover:bg-gray-50"
            }`}
          >
            {isSelected ? "Selected" : "Select"}
          </button>
        </div>
      </div>
    );
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/20 p-3 sm:p-4">
      <div className="w-full max-w-[760px] h-[88vh] sm:h-[82vh] bg-white rounded-2xl shadow-xl overflow-hidden flex flex-col mt-4">
        {/* HEADER */}
        <div className="px-4 sm:px-5 py-4 border-b border-gray-200 flex items-start justify-between">
          <div>
            <h2 className="text-lg sm:text-[20px] font-semibold text-gray-800">
              Assign Item
            </h2>
            <div className="flex items-center gap-2 mt-1">
              <p className="text-sm text-gray-500">{item?.subCategory || ""}</p>
              <span className="px-2 py-[2px] rounded-full bg-green-100 text-green-600 text-xs font-medium">
                ● Available
              </span>
            </div>
          </div>
          <button onClick={onClose}>
            <X className="w-5 h-5 text-gray-400 hover:text-gray-600" />
          </button>
        </div>

        <div className="flex flex-col lg:flex-row flex-1 overflow-hidden">
          {/* LEFT PANEL */}
          <div className="w-full lg:w-[42%] border-b lg:border-b-0 lg:border-r border-gray-200 flex flex-col">
            <div className="px-5 pt-5">
              <div className="flex items-center gap-2">
                <span className="text-blue-600 text-lg">✣</span>
                <h3 className="text-[15px] font-medium text-gray-800">
                  Smart Assignment
                </h3>
              </div>
              <div className="flex gap-6 mt-5 border-b border-gray-200">
                <button
                  onClick={() => setActiveTab("suggested")}
                  className={`pb-2 text-sm font-medium ${
                    activeTab === "suggested"
                      ? "text-blue-600 border-b-2 border-blue-600"
                      : "text-gray-400"
                  }`}
                >
                  Suggested
                </button>
                <button
                  onClick={() => setActiveTab("search")}
                  className={`pb-2 text-sm font-medium ${
                    activeTab === "search"
                      ? "text-blue-600 border-b-2 border-blue-600"
                      : "text-gray-400"
                  }`}
                >
                  Search Employee
                </button>
              </div>
            </div>

            <div className="flex-1 overflow-y-auto p-4">
              {activeTab === "suggested" && (
                <>
                  {suggestionsLoading ? (
                    <div className="flex items-center justify-center py-10">
                      <div className="w-6 h-6 border-2 border-blue-600 border-t-transparent rounded-full animate-spin" />
                    </div>
                  ) : suggestions.length === 0 ? (
                    <p className="text-sm text-gray-400 text-center py-6">
                      No suggestions available
                    </p>
                  ) : (
                    <div className="space-y-4">
                      {suggestions.map((s) =>
                        renderCard(
                          {
                            id: s.id,
                            name: s.name,
                            ticketId: s.ticketId,
                            department: s.department,
                            date: s.date,
                            time: s.time,
                          },
                          true,
                        ),
                      )}
                    </div>
                  )}
                </>
              )}

              {activeTab === "search" && (
                <>
                  <div className="relative mb-4">
                    <Search className="w-4 h-4 text-gray-400 absolute left-3 top-1/2 -translate-y-1/2" />
                    <input
                      type="text"
                      placeholder="Search employee..."
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      className="w-full h-10 rounded-lg border border-gray-200 pl-10 pr-4 text-sm outline-none focus:border-blue-500"
                    />
                  </div>
                  {employeesLoading ? (
                    <div className="flex items-center justify-center py-10">
                      <div className="w-6 h-6 border-2 border-blue-600 border-t-transparent rounded-full animate-spin" />
                    </div>
                  ) : filteredEmployees.length === 0 ? (
                    <p className="text-sm text-gray-400 text-center py-6">
                      {searchQuery
                        ? "No employees found"
                        : "Type to search employees"}
                    </p>
                  ) : (
                    <div className="space-y-4">
                      {filteredEmployees.map((e) => renderCard(e, false))}
                    </div>
                  )}
                </>
              )}
            </div>
          </div>
          <div className="flex-1 bg-[#FAFAFA] p-4 sm:p-5 overflow-y-auto">
            <h3 className="text-[15px] font-semibold text-gray-800 mb-5">
              Assignment Details
            </h3>

            {selectedPerson ? (
              <div className="bg-white border border-gray-200 rounded-xl p-4 flex items-center gap-3">
                <div className="w-10 h-10 rounded-full bg-blue-900 text-white flex items-center justify-center text-xs font-semibold">
                  {getInitials(selectedPerson.name)}
                </div>
                <div>
                  <h4 className="text-sm font-medium text-gray-800">
                    {selectedPerson.name}
                  </h4>
                  <p className="text-xs text-gray-400">
                    {selectedPerson.id} • {selectedPerson.department}
                  </p>
                </div>
              </div>
            ) : (
              <div className="bg-white border border-dashed border-gray-300 rounded-xl p-4 text-center text-sm text-gray-400">
                No employee selected
              </div>
            )}

            <div className="mt-5">
              <label className="text-sm text-gray-700 font-medium">
                Assigned Date<span className="text-red-500">*</span>
              </label>
              <div className="relative mt-2">
                <CalendarDays className="w-4 h-4 text-gray-400 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="date"
                  value={assignedDate}
                  onChange={(e) => setAssignedDate(e.target.value)}
                  className="w-full h-11 rounded-lg border border-gray-200 pl-10 pr-4 text-sm bg-white outline-none focus:border-blue-500"
                />
              </div>
              {validationErrors.assignedDate && (
                <p className="text-sm text-red-600 mt-1">
                  {validationErrors.assignedDate}
                </p>
              )}
            </div>

            <div className="mt-5">
              <label className="text-sm text-gray-700 font-medium">
                Location<span className="text-red-500">*</span>
              </label>
              <div className="relative mt-2">
                <MapPin className="w-4 h-4 text-gray-400 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  placeholder="Enter location"
                  value={location}
                  onChange={(e) => setLocation(e.target.value)}
                  className="w-full h-11 rounded-lg border border-gray-200 pl-10 pr-4 text-sm bg-white outline-none focus:border-blue-500"
                />
              </div>
              {validationErrors.location && (
                <p className="text-sm text-red-600 mt-1">
                  {validationErrors.location}
                </p>
              )}
            </div>

            {/* TABLE NO */}
            <div className="mt-5">
              <label className="text-sm text-gray-700 font-medium">
                Table no<span className="text-red-500">*</span>
              </label>
              <div className="relative mt-2">
                <Monitor className="w-4 h-4 text-gray-400 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  placeholder="e.g. T-12"
                  value={tableNo}
                  onChange={(e) => setTableNo(e.target.value)}
                  className="w-full h-11 rounded-lg border border-gray-200 pl-10 pr-4 text-sm bg-white outline-none focus:border-blue-500"
                />
              </div>
              {validationErrors.tableNo && (
                <p className="text-sm text-red-600 mt-1">
                  {validationErrors.tableNo}
                </p>
              )}
            </div>
          </div>
        </div>

        {/* FOOTER */}
        <div className="px-4 sm:px-5 py-3 border-t border-gray-200 flex items-center justify-end gap-3">
          <button
            onClick={onClose}
            disabled={assignLoading}
            className="h-9 px-4 rounded-lg border border-blue-500 text-blue-600 text-sm font-medium hover:bg-blue-50 disabled:opacity-50"
          >
            Cancel
          </button>
          <button
            onClick={handleAssign}
            disabled={!selectedPerson || assignLoading}
            className="h-9 px-4 rounded-lg bg-blue-600 text-white text-sm font-medium hover:bg-blue-700 disabled:opacity-50 flex items-center gap-2"
          >
            {assignLoading && (
              <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
            )}
            Assign Asset
          </button>
        </div>
      </div>
    </div>
  );
};

export default AssignedToModal;
