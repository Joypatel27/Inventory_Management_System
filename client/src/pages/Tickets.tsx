import { useState, useEffect } from "react";
import { useSelector, useDispatch } from "react-redux";
import type { RootState, AppDispatch } from "../app/store";
import {
  fetchTickets,
  fetchSupportEngineers,
} from "../features/tickets/ticketsSlice";
import Button from "../components/ui/Button";
import CreateTicketModal from "../features/tickets/components/CreateTicket";
import EmptyState from "../components/ui/EmptyState";
import InventoryEmptyState from "../assets/InventoryEmptState.svg";
import TicketBoard from "../features/tickets/components/TicketBoard";
import TicketDetailsModal from "../features/tickets/components/TicketDetailsModal";
import TicketExpandedView from "../features/tickets/components/TicketExpandedView";
import DatePicker from "../features/dashboard/components/calendar";
import FilterButton from "../features/tickets/components/FilterButton";
import TicketFilter from "../features/tickets/components/TicketFilter";
import { useTicketSocket } from "../hooks/useTicketSocket";

const STORAGE_KEY = "tickets_filter_state";

interface PersistedState {
  activeFilters: Record<string, string[]>;
  search: string;
  startDate: string | undefined;
  endDate: string | undefined;
  isDateFilterActive: boolean;
}

const loadState = (): PersistedState | null => {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    return raw ? (JSON.parse(raw) as PersistedState) : null;
  } catch {
    return null;
  }
};

const saveState = (state: PersistedState) => {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {}
};

const Tickets = () => {
  const getDefaultCurrentMonth = () => {
    const now = new Date();
    const year = now.getFullYear();
    const month = String(now.getMonth() + 1).padStart(2, "0");
    const d = new Date(year, now.getMonth() + 1, 0);
    const day = String(d.getDate()).padStart(2, "0");
    return {
      defaultStart: `${year}-${month}-01`,
      defaultEnd: `${year}-${month}-${day}`,
    };
  };

  const persisted = loadState();
  const { defaultStart, defaultEnd } = getDefaultCurrentMonth();

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isFilterOpen, setIsFilterOpen] = useState(false);
  const [search, setSearch] = useState(persisted?.search ?? "");
  // debouncedSearch is what actually triggers the API call (300 ms delay)
  const [debouncedSearch, setDebouncedSearch] = useState(search);
  const [activeFilters, setActiveFilters] = useState<Record<string, string[]>>(
    persisted?.activeFilters ?? {},
  );
  const [startDate, setStartDate] = useState<string | undefined>(
    persisted?.startDate ?? defaultStart,
  );
  const [endDate, setEndDate] = useState<string | undefined>(
    persisted?.endDate ?? defaultEnd,
  );
  const [isDateFilterActive, setIsDateFilterActive] = useState(
    persisted?.isDateFilterActive ?? false,
  );

  const dispatch = useDispatch<AppDispatch>();

  // Current params — mirrors what the fetch useEffect sends to the backend
  const currentParams = {
    search: debouncedSearch || undefined,
    status: activeFilters.status,
    priority: activeFilters.priority,
    ticketType: activeFilters.ticketType,
    assignedTo: activeFilters.assignedTo,
    startDate: isDateFilterActive ? startDate : undefined,
    endDate: isDateFilterActive ? endDate : undefined,
  };

  // WebSocket: auto re-fetch with current filters on any ticket event
  useTicketSocket(currentParams);

  // Debounce: wait 300ms after the user stops typing before updating debouncedSearch
  useEffect(() => {
    const timer = setTimeout(() => setDebouncedSearch(search), 300);
    return () => clearTimeout(timer);
  }, [search]);

  // Persist state to localStorage whenever any filter changes
  useEffect(() => {
    saveState({ activeFilters, search, startDate, endDate, isDateFilterActive });
  }, [activeFilters, search, startDate, endDate, isDateFilterActive]);

  // Re-fetch from backend whenever filters, dates, or debounced search changes
  useEffect(() => {
    dispatch(fetchTickets({
      search: debouncedSearch || undefined,
      status: activeFilters.status,
      priority: activeFilters.priority,
      ticketType: activeFilters.ticketType,
      assignedTo: activeFilters.assignedTo,
      startDate: isDateFilterActive ? startDate : undefined,
      endDate: isDateFilterActive ? endDate : undefined,
    }));
  }, [dispatch, debouncedSearch, activeFilters, startDate, endDate, isDateFilterActive]);

  useEffect(() => {
    dispatch(fetchSupportEngineers());
  }, [dispatch]);

  const data = useSelector((state: RootState) => state.tickets.tickets);
  const supportEngineers = useSelector(
    (state: RootState) => state.tickets.supportEngineers,
  );
  const viewMode = useSelector((state: RootState) => state.tickets.viewMode);

  const activeFilterCount = Object.values(activeFilters).reduce(
    (count, arr) => count + (arr?.length || 0),
    0,
  );

  // All filtering/search is done by the backend — use data directly
  const filteredData = data;

  return (
    <>
      {viewMode === "expanded" ? (
        <div className="h-full">
          <TicketExpandedView />
        </div>
      ) : (
        <div className="flex h-full min-h-0 min-w-0 flex-col overflow-hidden">
          <div className="mb-4 flex min-w-0 flex-col gap-3 min-[900px]:flex-row min-[900px]:items-center min-[900px]:justify-between">
            <h1 className="text-xl font-bold text-gray-700">Tickets</h1>

            <Button
              variant="primary"
              className="h-[33px] w-[140px] shrink-0 self-start whitespace-nowrap px-4 text-sm min-[900px]:self-auto"
              onClick={() => setIsModalOpen(true)}
              text="+ Create Ticket"
            />
          </div>

          <div className="mb-4 flex min-w-0 flex-col gap-3 min-[900px]:flex-row min-[900px]:items-center min-[900px]:justify-between">
            <input
              type="text"
              placeholder="Search..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full max-w-[280px] rounded-md border border-gray-200 px-3 py-2 text-sm outline-none "
            />
            <div className="flex flex-wrap items-center gap-2 self-start min-[900px]:self-auto">
              <DatePicker
                onChange={(start, end) => {
                  if (!start && !end) {
                    setStartDate(defaultStart);
                    setEndDate(defaultEnd);
                    setIsDateFilterActive(false);
                  } else {
                    setStartDate(start);
                    setEndDate(end);
                    if (start === defaultStart && end === defaultEnd) {
                      setIsDateFilterActive(false);
                    } else {
                      setIsDateFilterActive(true);
                    }
                  }
                }}
                initialStart={startDate}
                initialEnd={endDate}
              />
              <FilterButton
                onClick={() => setIsFilterOpen(true)}
                activeFilterCount={activeFilterCount}
              />
            </div>
          </div>

          <div className="flex-1 min-h-0 min-w-0 overflow-hidden rounded-2xl bg-white">
            {filteredData.length === 0 ? (
              <div className="flex h-full items-center justify-center">
                <EmptyState
                  icon={<img src={InventoryEmptyState} className="w-[250px]" />}
                  title="No tickets found"
                  description="Start by creating a new ticket."
                />
              </div>
            ) : (
              <TicketBoard tickets={filteredData} />
            )}
          </div>

          <CreateTicketModal
            isOpen={isModalOpen}
            onClose={() => setIsModalOpen(false)}
          />

          <TicketDetailsModal />

          <TicketFilter
            isOpen={isFilterOpen}
            onClose={() => setIsFilterOpen(false)}
            supportEngineers={supportEngineers}
            initialFilters={activeFilters}
            onApply={(filters) => {
              setActiveFilters(filters);
              setIsFilterOpen(false);
            }}
          />
        </div>
      )}
    </>
  );
};

export default Tickets;
