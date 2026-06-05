import { CircleUserRound, Settings, LogOut } from "lucide-react";

import { useNavigate } from "react-router-dom";
import { useDispatch } from "react-redux";
import { logout } from "../../features/auth/authSlice";

export default function LogoutMenu() {
  const navigate = useNavigate();
  const dispatch = useDispatch();

  const handleLogout = () => {
    dispatch(logout());
    navigate("/login");
  };

  return (
    <div className="w-[180px] h-[230px] bg-white rounded-xl shadow-xl overflow-hidden border border-gray-200 pt-[10px]">
      {/* Profile Section */}
      <div className="flex flex-col items-center px-4 pb-2">
        <div className="w-[64px] h-[64px] rounded-xl overflow-hidden mb-2 shadow-sm">
          <img
            src="https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=200&h=200&fit=crop&crop=face"
            alt="Robert Brown"
            className="w-full h-full object-cover grayscale"
          />
        </div>

        <h2 className="text-[14px] font-semibold text-gray-800 leading-tight">
          Robert Brown
        </h2>

        <p className="text-[12px] text-blue-400 font-normal mt-0.5">Admin</p>
      </div>

      {/* Menu Items */}
      <div className="px-1 py-0 flex flex-col">
        <button
          onClick={() => navigate("/profile")}
          className="w-[172px] h-[32px] flex items-center gap-[10px] px-2 border-t border-gray-200 rounded-none hover:bg-gray-50 transition-colors"
        >
          <CircleUserRound
            size={15}
            strokeWidth={1.8}
            className="text-gray-700 shrink-0"
          />

          <span className="text-[12px] text-gray-800 font-normal">
            My Profile
          </span>
        </button>

        <button
          onClick={() => navigate("/settings")}
          className="w-[172px] h-[32px] flex items-center gap-[10px] px-2 border-t border-gray-200 rounded-none hover:bg-gray-50 transition-colors"
        >
          <Settings
            size={15}
            strokeWidth={1.8}
            className="text-gray-700 shrink-0"
          />

          <span className="text-[12px] text-gray-800 font-normal">
            Settings
          </span>
        </button>

        {/* LOGOUT */}
        <button
          onClick={handleLogout}
          className="w-[172px] h-[32px] flex items-center gap-[10px] px-2 border-t border-gray-200 rounded-none hover:bg-gray-50 transition-colors"
        >
          <LogOut
            size={15}
            strokeWidth={1.8}
            className="text-gray-700 shrink-0"
          />

          <span className="text-[12px] text-gray-800 font-normal">Logout</span>
        </button>
      </div>
    </div>
  );
}
