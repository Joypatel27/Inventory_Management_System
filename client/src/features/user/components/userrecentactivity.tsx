import React, { useState, useEffect } from "react";
import { UserCircle, Calendar as CalendarIcon } from "lucide-react";
import DatePicker from "../../dashboard/components/calendar";
import { getUserActivity } from "../../../services/userApi";

interface RecentActivityProps {
  userId: string;
}

interface EventItem {
  time: string;
  text: string;
  ago: string;
}

interface GroupedActivity {
  day: string;
  dateVal: Date;
  events: EventItem[];
}

const getInitialCurrentMonthDates = () => {
  const today = new Date();
  const startOfMonth = new Date(today.getFullYear(), today.getMonth(), 1);
  
  const toISOString = (date: Date) => {
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, "0");
    const day = String(date.getDate()).padStart(2, "0");
    return `${year}-${month}-${day}`;
  };

  return {
    startStr: toISOString(startOfMonth),
    endStr: toISOString(today),
  };
};

const getTimeAgo = (dateTimeStr: string) => {
  if (!dateTimeStr) return "";
  const date = new Date(dateTimeStr);
  const now = new Date();
  const seconds = Math.floor((now.getTime() - date.getTime()) / 1000);

  if (seconds < 0) return "Just now";
  if (seconds < 60) return "Just now";
  const minutes = Math.floor(seconds / 60);
  if (minutes < 60) return `${minutes} minute${minutes > 1 ? "s" : ""} ago`;
  const hours = Math.floor(minutes / 60);
  if (hours < 24) return `${hours} hour${hours > 1 ? "s" : ""} ago`;
  const days = Math.floor(hours / 24);
  return `${days} day${days > 1 ? "s" : ""} ago`;
};

const formatActivityText = (text: string) => {
  if (!text) return "";
  const parts = text.split(/(\b(?:TID|IT|EMP)-\d+\b)/g);
  return (
    <>
      {parts.map((part, i) => {
        if (/^(?:TID|IT|EMP)-\d+$/.test(part)) {
          return (
            <span key={i} className="text-[#2563eb] font-semibold">
              {part}
            </span>
          );
        }
        return part;
      })}
    </>
  );
};

const RecentActivity = ({ userId }: RecentActivityProps) => {
  const { startStr, endStr } = getInitialCurrentMonthDates();
  const [startDate, setStartDate] = useState(startStr);
  const [endDate, setEndDate] = useState(endStr);
  const [activities, setActivities] = useState<GroupedActivity[]>([]);
  const [isLoading, setIsLoading] = useState(false);

  const groupActivitiesByDate = (raw: any[]): GroupedActivity[] => {
    const groups: Record<string, EventItem[]> = {};

    const todayStr = new Date().toDateString();
    const yesterday = new Date();
    yesterday.setDate(yesterday.getDate() - 1);
    const yesterdayStr = yesterday.toDateString();

    raw.forEach((item) => {
      if (!item.date_time) return;
      const dateObj = new Date(item.date_time);
      const dateStr = dateObj.toDateString();

      let dayHeader = "";
      if (dateStr === todayStr) {
        dayHeader = "Today";
      } else if (dateStr === yesterdayStr) {
        dayHeader = "Yesterday";
      } else {
        dayHeader = `${dateObj.getDate()} ${dateObj.toLocaleString("default", { month: "short" })} ${dateObj.getFullYear()}`;
      }

      const timeStr = dateObj.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', hour12: false });
      const ago = getTimeAgo(item.date_time);

      if (!groups[dayHeader]) {
        groups[dayHeader] = [];
      }

      groups[dayHeader].push({
        time: timeStr,
        text: item.details || item.action_type || "",
        ago: ago,
      });
    });

    return Object.keys(groups).map((day) => {
      let dateVal = new Date(0);
      if (day === "Today") {
        dateVal = new Date();
      } else if (day === "Yesterday") {
        const d = new Date();
        d.setDate(d.getDate() - 1);
        dateVal = d;
      } else {
        dateVal = new Date(day);
      }
      return {
        day,
        dateVal,
        events: groups[day],
      };
    }).sort((a, b) => b.dateVal.getTime() - a.dateVal.getTime());
  };

  useEffect(() => {
    const fetchActivities = async () => {
      setIsLoading(true);
      try {
        const res = await getUserActivity(userId, {
          start_date: startDate,
          end_date: endDate,
          page: 1,
          size: 100,
        });
        
        const rawActivities = res.activities || [];
        const grouped = groupActivitiesByDate(rawActivities);
        setActivities(grouped);
      } catch (err) {
        console.error("Failed to load user activities:", err);
      } finally {
        setIsLoading(false);
      }
    };
    
    if (userId) {
      fetchActivities();
    }
  }, [userId, startDate, endDate]);

  return (
    <div className="bg-white border border-gray-200 rounded-xl shadow-sm w-full">
      <div className="flex items-center justify-between p-4 border-b border-gray-100">
        <div className="flex items-center gap-2">
          <UserCircle className="w-5 h-5 text-[#2563eb]" strokeWidth={2} />
          <h2 className="text-[14px] font-semibold text-gray-800">Recent Activity</h2>
        </div>
        <DatePicker
          initialStart={startDate}
          initialEnd={endDate}
          onChange={(start, end) => {
            if (start && end) {
              setStartDate(start);
              setEndDate(end);
            }
          }}
        />
      </div>

      <div className="p-5 flex flex-col gap-6 mb-2">
        {isLoading ? (
          <div className="flex justify-center items-center py-16">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600" />
          </div>
        ) : activities.length === 0 ? (
          <div className="text-center py-16 text-gray-400 text-sm">No recent activity found.</div>
        ) : (
          activities.map((group, groupIdx) => (
            <div key={groupIdx} className="flex flex-col">
              <div className="flex items-center gap-2 mb-3 px-1">
                <CalendarIcon className="w-[16px] h-[16px] text-gray-700" strokeWidth={2} />
                <h3 className="text-[14px] font-semibold text-gray-800">{group.day}</h3>
              </div>
              
              <div className="border border-gray-200 rounded-xl p-5 w-full">
                <div className="relative">
                  <div className="absolute left-[54px] top-[14px] bottom-1 w-[2px] bg-gray-100 z-0"></div>
                  
                  <div className="flex flex-col gap-[30px] relative z-10 w-full">
                    {group.events.map((e, i) => (
                      <div key={i} className="flex relative">
                        <div className="w-[40px] text-[12px] text-gray-800 font-medium shrink-0 pt-0.5 text-right">
                          {e.time}
                        </div>
                        <div className="w-[30px] flex justify-center pt-1.5 shrink-0">
                          <div className="w-[6px] h-[6px] rounded-full bg-gray-300"></div>
                        </div>
                        <div className="flex flex-col flex-1 pl-1">
                          <p className="text-[13px] text-gray-800 font-medium">{formatActivityText(e.text)}</p>
                          <p className="text-[12px] text-gray-400 mt-0.5">{e.ago}</p>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
};

export default RecentActivity;
