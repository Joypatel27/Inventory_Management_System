import { useState, useRef, useEffect } from "react";
import { Outlet, useLocation } from "react-router-dom";
import Navbar from "./Navbar";
import Sidebar from "./Sidebar";

const PageLayout = () => {
  const location = useLocation();
  const [isSidebarOpen, setIsSidebarOpen] = useState(() => {
    const saved = localStorage.getItem("sidebar");
    return saved ? JSON.parse(saved) : true;
  });

  const scrollContainerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (scrollContainerRef.current) {
      scrollContainerRef.current.scrollTo(0, 0);
    }
  }, [location.pathname]);

  const usesOuterPageScroll =
    location.pathname === "/dashboard" ||
    location.pathname === "/users" ||
    location.pathname === "/client-assets" ||
    location.pathname === "/reports" ||
    location.pathname === "/settings" ||
    location.pathname === "/inventory";

  const toggleSidebar = () => {
    setIsSidebarOpen((prev: boolean) => {
      const newValue = !prev;
      localStorage.setItem("sidebar", JSON.stringify(newValue));
      return newValue;
    });
  };

  return (
    <div className="flex h-screen overflow-hidden bg-gray-100">
      <div className="fixed top-0 left-0 h-screen z-40">
        <Sidebar isOpen={isSidebarOpen} />
      </div>

      <div
        className={`flex min-w-0 flex-1 flex-col transition-all duration-300 ${
          isSidebarOpen ? "ml-[220px]" : "ml-[70px]"
        }`}
      >
        <div className="fixed top-0 right-0 left-0 z-30">
          <div
            className={`min-w-0 transition-all duration-300 ${
              isSidebarOpen ? "ml-[220px]" : "ml-[70px]"
            }`}
          >
            <Navbar
              toggleSidebar={toggleSidebar}
              isSidebarOpen={isSidebarOpen}
            />
          </div>
        </div>

        <div
          ref={scrollContainerRef}
          className={`mt-[65px] h-[calc(100vh-65px)] min-w-0 p-4 ${
            usesOuterPageScroll
              ? "styled-scrollbar overflow-y-auto overflow-x-hidden"
              : "overflow-hidden"
          }`}
        >
          <div
            className={`min-w-0 w-full rounded-lg bg-white p-4 shadow-sm ${
              usesOuterPageScroll ? "min-h-full" : "h-full"
            }`}
          >
            <Outlet />
          </div>
        </div>
      </div>
    </div>
  );
};

export default PageLayout;
