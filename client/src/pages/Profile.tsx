import React, { useState } from "react";
import { Image, ChevronRight } from "lucide-react";
 
import BasicInfo from "../features/user/components/userinfo";
import AssignedAsset from "../features/user/components/userassignedasset";
import TicketsCreated from "../features/user/components/userticketcreated";
import RecentActivity from "../features/user/components/userrecentactivity";
import EditProfileButton from "../features/user/components/edituserprofilebutton";
import EditUserForm from "../features/user/components/useredit";
 
const Profile = () => {
  const [activeTab, setActiveTab] = useState("Overview");
  const [isEditing, setIsEditing] = useState(false);
 
  // Dummy logged in user
  const user = {
    id: "EMP-102",
    name: "Bhavik Chauhan",
    role: "Developer",
    dept: "Development",
    email: "bhavik@gmail.com",
    status: "Active",
  };
 
  if (isEditing) {
    return (
      <EditUserForm
        user={user}
        onBack={() => setIsEditing(false)}
        onCancel={() => setIsEditing(false)}
        onUpdate={(updatedData: any) => {
          console.log(updatedData);
          setIsEditing(false);
        }}
      />
    );
  }
 
  return (
    <div className="w-full min-h-screen p-0 text-slate-800">
 
      {/* Breadcrumb */}
      <div className="flex items-center text-[13px] mb-5">
        <span className="text-gray-500">
          Profile
        </span>
 
        <ChevronRight className="w-3.5 h-3.5 mx-2 text-gray-400" />
 
        <span className="text-[#111827] font-semibold">
          {user.name}
        </span>
      </div>
 
      {/* Top Profile Card */}
      <div className="bg-white rounded-xl p-4 mb-5 shadow-sm flex items-center justify-between border border-gray-200">
 
        <div className="flex items-center gap-4">
 
          {/* Profile Image */}
          <div className="w-[80px] h-[80px] bg-gray-100 rounded-xl flex items-center justify-center border border-gray-200 overflow-hidden">
            <Image className="text-gray-400 w-5 h-5" />
          </div>
 
          {/* User Details */}
          <div>
            <h1 className="text-[18px] font-bold text-gray-900 mb-1">
              {user.name}
            </h1>
 
            <p className="text-[13px] text-gray-500 mb-3">
              {user.role}
            </p>
 
            <div className="flex gap-2">
              <span className="px-2 py-0.5 bg-blue-50 text-blue-500 text-[11px] font-semibold rounded">
                {user.id}
              </span>
 
              <span
                className={`px-2 py-0.5 text-[11px] font-semibold rounded ${
                  user.status === "Active"
                    ? "bg-green-50 text-green-500"
                    : "bg-gray-200 text-gray-600"
                }`}
              >
                {user.status}
              </span>
            </div>
          </div>
        </div>
 
        {/* Edit Button */}
        <div>
          <EditProfileButton onClick={() => setIsEditing(true)} />
        </div>
      </div>
 
      {/* Main Content */}
      <div className="bg-white border border-gray-200 rounded-xl shadow-sm">
 
        {/* Tabs */}
        <div className="flex gap-8 border-b border-gray-100 px-6 pt-5">
 
          <button
            onClick={() => setActiveTab("Overview")}
            className={`pb-3 font-medium text-[13px] ${
              activeTab === "Overview"
                ? "text-blue-600 border-b-[2px] border-blue-600"
                : "text-gray-500 hover:text-gray-700"
            }`}
          >
            Overview
          </button>
 
          <button
            onClick={() => setActiveTab("Activity")}
            className={`pb-3 font-medium text-[13px] ${
              activeTab === "Activity"
                ? "text-blue-600 border-b-[2px] border-blue-600"
                : "text-gray-500 hover:text-gray-700"
            }`}
          >
            Activity
          </button>
 
        </div>
 
        {/* Content */}
        <div className="p-4">
 
          {activeTab === "Overview" ? (
 
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 items-start">
 
              {/* Left */}
              <div className="flex flex-col w-full">
                <BasicInfo user={user} />
                <AssignedAsset />
              </div>
 
              {/* Right */}
              <div className="w-full">
                <TicketsCreated />
              </div>
 
            </div>
 
          ) : (
 
            <RecentActivity />
 
          )}
 
        </div>
 
      </div>
    </div>
  );
};
 
export default Profile;