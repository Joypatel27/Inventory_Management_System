import { useEffect, useRef, useState } from "react";
import { FiMenu, FiBell, FiMoon } from "react-icons/fi";
import { useSelector, useDispatch } from "react-redux";
import type { AppDispatch, RootState } from "../../app/store";
import { getMyProfile } from "../../services/userApi";
import { updateProfile } from "../../features/auth/authSlice";
import Search from "../ui/Search";
// import profile from "../../assets/accountlogo.jpg";
import NotificationPanel from "../ui/notification";
import LogoutMenu from "../ui/logoutMenu";
import { useNotificationSocket } from "../../hooks/useNotificationSocket";
import { fetchUnreadCount } from "../../features/notifications/notificationSlice";


const capitalizeWords = (str: string): string => {
  if (!str) return "";
  return str
    .split(" ")
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1).toLowerCase())
    .join(" ");
};

interface Props {
  toggleSidebar: () => void;
  isSidebarOpen: boolean;
}

const Navbar = ({ toggleSidebar }: Props) => {
  const dispatch = useDispatch<AppDispatch>();
  const unreadCount = useSelector((state: RootState) => state.notifications.unreadCount);

  const { isLoggedIn, fullName, role } = useSelector(
    (state: RootState) => state.auth
  );

  const [showNotifications, setShowNotifications] =
    useState(false);

  const [showLogoutMenu, setShowLogoutMenu] =
    useState(false);

  const notificationRef = useRef<HTMLDivElement>(null);
  const profileRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (isLoggedIn) {
      getMyProfile()
        .then((data) => {
          if (data && data.full_name) {
            dispatch(
              updateProfile({
                fullName: data.full_name,
                role: data.role_name || data.role || role || "Employee",
              })
            );
          }
        })
        .catch((err) => {
          console.error("Failed to fetch user profile in Navbar:", err);
        });
    }
  }, [isLoggedIn, dispatch]);

  // CLOSE ON OUTSIDE CLICK
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      // NOTIFICATION
      if (
        notificationRef.current &&
        !notificationRef.current.contains(
          event.target as Node
        )
      ) {
        setShowNotifications(false);
      }

      // PROFILE MENU
      if (
        profileRef.current &&
        !profileRef.current.contains(event.target as Node)
      ) {
        setShowLogoutMenu(false);
      }
    };

    document.addEventListener(
      "mousedown",
      handleClickOutside
    );

    return () => {
      document.removeEventListener(
        "mousedown",
        handleClickOutside
      );
    };
  }, []);

  // Connect WebSocket — runs once on mount
  useNotificationSocket();

  // Fetch unread count on mount
  useEffect(() => {
    dispatch(fetchUnreadCount());
  }, [dispatch]);

  return (
    <div className="w-full h-[65px] bg-white border-b border-gray-200 flex relative">
      <div className="flex-1 flex items-center justify-between px-4">
        <div className="flex items-center gap-4">
          <button onClick={toggleSidebar}>
            <FiMenu size={20} className="text-gray-600" />
          </button>

          <Search />
        </div>

        <div className="flex items-center gap-4">
          <FiMoon
            size={18}
            className="text-gray-500 cursor-pointer"
          />

          <div className="h-5 w-[1px] bg-gray-300"></div>

          {/* NOTIFICATION */}
          <div className="relative" ref={notificationRef}>
            <div className="relative">
              <FiBell
                size={18}
                className="text-gray-500 cursor-pointer"
                onClick={() =>
                  setShowNotifications((prev) => !prev)
                }
              />
              {unreadCount > 0 && (
                <span className="absolute -top-1.5 -right-1.5 w-4 h-4 bg-red-500 text-white text-[10px] rounded-full flex items-center justify-center">
                  {unreadCount > 9 ? "9+" : unreadCount}
                </span>
              )}
            </div>

            {/* PANEL */}
            {showNotifications && (
              <div className="absolute top-9 right-0 z-50">
                <NotificationPanel
                  onClose={() =>
                    setShowNotifications(false)
                  }
                />
              </div>
            )}
          </div>

          <div className="h-5 w-[1px] bg-gray-300"></div>

          {/* PROFILE */}
          <div
            className="relative"
            ref={profileRef}
          >
            <div
              className="flex items-center gap-2 cursor-pointer"
              onClick={() =>
                setShowLogoutMenu((prev) => !prev)
              }
            >
              <div className="text-right leading-tight">
                <p className="text-sm font-medium text-gray-700">
                  {capitalizeWords(fullName || "Loading...")}
                </p>

                <p className="text-xs text-blue-500">
                  {capitalizeWords(role || "Employee")}
                </p>
              </div>

              <img
                src="https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=200&h=200&fit=crop&crop=face" //{profile}
                alt="user"
                className="w-[32px] h-[32px] rounded-full"
              />
            </div>

            {/* LOGOUT MENU */}
            {showLogoutMenu && (
              <div className="absolute top-11 right-0 z-50">
                <LogoutMenu />
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default Navbar;