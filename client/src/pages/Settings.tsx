import { useEffect } from "react";
import { useDispatch, useSelector } from "react-redux";
import type { AppDispatch, RootState } from "../app/store";
import GeneralTab from "../features/settings/components/GeneralTab";
import RecentActivitiesTab from "../features/settings/components/RecentActivitiesTab";
import RecentDeletedTab from "../features/settings/components/RecentDeletedTab";
import type { ActiveTab } from "../features/settings/settingsSlice";
import {
  setActiveTab,
  fetchCategories,
} from "../features/settings/settingsSlice";
const tabItems: Array<{
  id: ActiveTab;
  label: string;
}> = [
  {
    id: "general",
    label: "General",
  },
  {
    id: "recentActivities",
    label: "Recent Activities",
  },
  {
    id: "recentDeleted",
    label: "Recently Deleted",
  },
];

const Settings = () => {
  const dispatch = useDispatch<AppDispatch>();

  const activeTab = useSelector((state: RootState) => state.settings.activeTab);

  useEffect(() => {
    const savedTab = localStorage.getItem(
      "settingsActiveTab",
    ) as ActiveTab | null;

    if (
      savedTab &&
      ["general", "recentActivities", "recentDeleted"].includes(savedTab)
    ) {
      dispatch(setActiveTab(savedTab));
    }

    dispatch(fetchCategories());
  }, [dispatch]);

  useEffect(() => {
    document
      .getElementById("settings-content")
      ?.scrollTo({ top: 0, behavior: "smooth" });
  }, []);

  const handleTabChange = (tabId: ActiveTab) => {
    dispatch(setActiveTab(tabId));
    localStorage.setItem("settingsActiveTab", tabId);
    document
      .getElementById("settings-content")
      ?.scrollTo({ top: 0, behavior: "smooth" });
  };

  return (
    <div className="flex h-full min-h-0 min-w-0 flex-col overflow-hidden">
      <h1 className="mb-2 shrink-0 text-xl font-bold text-gray-700">
        Settings
      </h1>

      <div className="flex min-h-0 min-w-0 flex-1 flex-col overflow-hidden rounded-2xl bg-white">
        <div className="shrink-0 border-b border-gray-200 px-4 pt-2">
          <div className="flex flex-wrap gap-1">
            {tabItems.map((tab) => {
              const isActive = activeTab === tab.id;

              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => handleTabChange(tab.id)}
                  className={`relative px-4 py-3 text-sm font-medium transition-colors ${
                    isActive
                      ? "text-blue-600"
                      : "text-gray-500 hover:text-gray-700"
                  }`}
                >
                  {tab.label}

                  {isActive && (
                    <span className="absolute bottom-0 left-4 right-4 h-0.5 rounded-full bg-blue-600" />
                  )}
                </button>
              );
            })}
          </div>
        </div>

        <div
          id="settings-content"
          className="min-h-0 flex-1 overflow-auto p-4 sm:p-6"
        >
          {activeTab === "general" && <GeneralTab />}

          {activeTab === "recentActivities" && <RecentActivitiesTab />}

          {activeTab === "recentDeleted" && <RecentDeletedTab />}
        </div>
      </div>
    </div>
  );
};

export default Settings;
