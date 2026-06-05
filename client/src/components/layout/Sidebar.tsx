import { NavLink } from "react-router-dom";
import { useSelector } from "react-redux";
import type { RootState } from "../../app/store";
import Logo from "../../assets/dashboardlogo.jpg";
import {
  LayoutGrid,
  Box,
  Ticket,
  Handshake,
  CircleUserRound,
  FileBarChart,
  Settings,
} from "lucide-react";

interface Props {
  isOpen: boolean;
}

const Sidebar = ({ isOpen }: Props) => {
  const { role } = useSelector((state: RootState) => state.auth);

  const normalizeRole = (r: string): string => {
    const lower = (r || "").toLowerCase().trim();
    if (lower === "user" || lower === "employee") return "employee";
    return lower;
  };

  const userRole = normalizeRole(role);

  const menu = [
    { name: "Dashboard", path: "/dashboard", icon: LayoutGrid, allowedRoles: ["admin", "support engineer", "employee"] },
    { name: "Inventory", path: "/inventory", icon: Box, allowedRoles: ["admin", "support engineer"] },
    { name: "Tickets", path: "/tickets", icon: Ticket, allowedRoles: ["admin", "support engineer", "employee"] },
    { name: "Client assets", path: "/client-assets", icon: Handshake, allowedRoles: ["admin", "support engineer"] },
    { name: "Users", path: "/users", icon: CircleUserRound, allowedRoles: ["admin"] },
    { name: "Reports", path: "/reports", icon: FileBarChart, allowedRoles: ["admin", "support engineer"] },
    { name: "Settings", path: "/settings", icon: Settings, allowedRoles: ["admin", "support engineer"] },
  ];

  const visibleMenu = menu.filter((item) => item.allowedRoles.includes(userRole));

  return (
    <div
      className={`bg-white border-r border-gray-200 min-h-screen transition-all duration-300
      ${isOpen ? "w-[220px]" : "w-[70px]"}`}
    >
      <div className="h-[65px] flex items-center justify-center border-b border-gray-200">
        <img src={Logo} alt="logo" className="w-[35px] h-[35px]" />
      </div>

      <div className="p-3 space-y-2">
        {visibleMenu.map((item, index) => {
          const Icon = item.icon;

          return (
            <div key={index} className="relative group">
              <NavLink
                to={item.path}
                className={({ isActive }) =>
                  `flex items-center ${isOpen ? "gap-3 px-4" : "justify-center"
                  } py-2.5 rounded-md text-sm transition-all duration-300
                  ${isActive
                    ? "bg-blue-600 text-white"
                    : "text-gray-600 hover:bg-gray-100"
                  }`
                }
              >
                <Icon size={18} strokeWidth={2} />

                <span
                  className={`whitespace-nowrap transition-all duration-300 ease-in-out
                  ${isOpen
                      ? "opacity-100 ml-2"
                      : "opacity-0 w-0 overflow-hidden"
                    }`}
                >
                  {item.name}
                </span>
              </NavLink>

              {/* TOOLTIP (only when collapsed) */}
              {!isOpen && (
                <div className="absolute left-full top-1/2 -translate-y-1/2 ml-2 
                    bg-black text-white text-xs px-2 py-1 rounded opacity-0 
                    group-hover:opacity-100 whitespace-nowrap z-50 pointer-events-none">
                  {item.name}
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
};

export default Sidebar;