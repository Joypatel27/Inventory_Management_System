import React from "react";
import { TicketPlus, MonitorSmartphone } from "lucide-react";
import { useNavigate } from "react-router-dom";

const TicketAddInventoryButton = () => {
  const navigate = useNavigate();
  return (
    <div className="flex flex-col bg-blue-600 rounded-xl overflow-hidden w-full">
      <button
        onClick={() =>
          navigate("/tickets", { state: { openCreateModal: true } })
        }
        className="flex items-center gap-1 px-2 py-3 border-none bg-transparent text-white cursor-pointer border-b border-white/10 hover:bg-white/10 transition-colors"
      >
        <TicketPlus strokeWidth={1.5} className="w-5 h-4" />
        <span className="text-base font-small text-xs">Create Ticket</span>
      </button>
      {/* Divider */}
      <div className="h-px bg-black/20 mx-3"></div>
      <button
        onClick={() =>
          navigate("/inventory", { state: { openAddInventory: true } })
        }
        className="flex items-center gap-1 px-2 py-3 border-none bg-transparent text-white cursor-pointer hover:bg-white/10 transition-colors"
      >
        <MonitorSmartphone strokeWidth={1.5} className="w-5 h-4" />
        <span className="text-base font-small text-xs">Add Inventory</span>
      </button>
    </div>
  );
};

export default TicketAddInventoryButton;
