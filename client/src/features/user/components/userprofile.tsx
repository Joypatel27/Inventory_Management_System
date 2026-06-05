import React, { useState, useEffect } from "react";
import { Image, ChevronRight } from "lucide-react";
import BasicInfo from "./userinfo";
import EditProfileButton from "./edituserprofilebutton";
import AssignedAsset from "./userassignedasset";
import TicketsCreated from "./userticketcreated";
import RecentActivity from "./userrecentactivity";
import EditUserForm from "./useredit";
import { getUserProfile, getDepartments, updateUser, type UserDetailResponse } from "../../../services/userApi";
import { showToast } from "../../../components/ui/Toast";

interface UserProfileProps {
  user: any;
  onBack: () => void;
}

const UserProfile = ({ user, onBack }: UserProfileProps) => {

  const [activeTab, setActiveTab] = useState("Overview");
  const [isEditing, setIsEditing] = useState(false);
  const [userDetail, setUserDetail] = useState<UserDetailResponse | null>(null);
  const [departments, setDepartments] = useState<{ id: string; name: string }[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const fetchUserDetailAndDepts = async () => {
      setIsLoading(true);
      try {
        const [detail, depts] = await Promise.all([
          getUserProfile(user.id),
          getDepartments(),
        ]);
        setUserDetail(detail);
        setDepartments(depts);
      } catch (err) {
        console.error("Failed to fetch user details or departments:", err);
      } finally {
        setIsLoading(false);
      }
    };
    if (user.id) {
      fetchUserDetailAndDepts();
    }
  }, [user.id]);


  const displayName = userDetail?.full_name || user.name;
  const displayRole = userDetail?.role_name || user.role;
  const userId = userDetail?.user_id || user.id;   
  const displayId = userDetail?.display_id || user.display_id; 
  const displayStatus = userDetail?.status || user.status;
  const displayEmail = userDetail?.email || user.email;
  const displayDept = userDetail?.department_name || user.dept;
  //get profle image path
  const rawProfilePhoto = userDetail?.profile_photo || null;
  const baseUrl = import.meta.env.VITE_BASE_URL || "";
  const profileImageUrl = rawProfilePhoto
    ? (rawProfilePhoto.startsWith("http") ? rawProfilePhoto : `${baseUrl.replace(/\/$/, "")}/${rawProfilePhoto.replace(/^\//, "")}`)
    : null;

  const displayUser = {
    id: userId,          // real UUID for API calls (updateUser, etc.)
    display_id: displayId, // EMP-003 style for UI display only
    name: displayName,
    role: displayRole,
    role_id: userDetail?.role_id || user.role_id,
    dept: displayDept,
    department_id: userDetail?.department_id || user.department_id,
    email: displayEmail,
    status: displayStatus,
  };

  if (isEditing) {
    return (
      <EditUserForm
        user={displayUser}
        departments={departments}
        onCancel={() => setIsEditing(false)}
        onBack={() => setIsEditing(false)}
        onUpdate={async (updatedData: any) => {
          try {
            await updateUser(updatedData.id, {
              full_name: updatedData.name,
              email: updatedData.email,
              status: updatedData.status,
              role_id: updatedData.role_id,
              department_id: updatedData.department_id,
              is_deleted: false,
              profile_image: updatedData.profileImageFile || null,
            });
            showToast({ message: "User updated successfully.", type: "success" });
            // Refetch fresh detail data
            const detail = await getUserProfile(user.id);
            setUserDetail(detail);
            setIsEditing(false);
          } catch (err) {
            console.error("Failed to update user:", err);
          }
        }}
      />
    );
  }

  if (isLoading) {
    return (
      <div className="flex justify-center items-center py-16">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600" />
      </div>
    );
  }

  return (
    <div className="w-full min-h-screen p-0 text-slate-800">

      {/* Breadcrumbs */}
      <div className="flex items-center text-[13px] mb-5">
        <span
          onClick={onBack}
          className="text-gray-500 cursor-pointer hover:text-gray-700"
        >
          Search
        </span>
        <ChevronRight className="w-3.5 h-3.5 mx-2 text-gray-400" />
        <span className="text-[#111827] font-semibold">
          {displayName}
        </span>
      </div>

      {/* Top Profile Card */}
      <div className="bg-white rounded-xl p-1 mb-5 shadow-sm flex items-center justify-between">
        <div className="flex items-center gap-2">

          <div className="w-[75px] h-[75px] bg-gray-100 rounded-xl flex items-center justify-center border border-gray-200 overflow-hidden">
            {profileImageUrl ? (
              <img src={profileImageUrl} alt={displayName} className="w-full h-full object-cover" />
            ) : (
              <Image className="text-gray-400 w-4 h-4" />
            )}
          </div>

          <div>
            <h1 className="text-[16px] font-bold text-gray-900 mb-1">
              {displayName}
            </h1>

            <p className="text-[13px] text-gray-500 mb-2">
              {displayRole}
            </p>

            <div className="flex gap-2">
              <span className="px-2 py-0.5 bg-blue-50 text-blue-500 text-[11px] font-semibold rounded">
                {displayId}
              </span>

              <span
                className={`px-2 py-0.5 text-[11px] font-semibold rounded ${displayStatus === "Active"
                    ? "bg-green-50 text-green-500"
                    : "bg-gray-200 text-gray-600"
                  }`}
              >
                {displayStatus}
              </span>
            </div>
          </div>
        </div>

        <div>
          <EditProfileButton onClick={() => setIsEditing(true)} />
        </div>
      </div>

      {/* Main Content Card */}
      <div className="bg-white border border-gray-200 rounded-xl shadow-sm">

        {/* Tabs */}
        <div className="flex gap-8 border-b border-gray-100 px-6 pt-5">
          <button
            onClick={() => setActiveTab("Overview")}
            className={`pb-3 font-medium text-[13px] ${activeTab === "Overview"
                ? "text-blue-600 border-b-[2px] border-blue-600"
                : "text-gray-500 hover:text-gray-700"
              }`}
          >
            Overview
          </button>

          <button
            onClick={() => setActiveTab("Activity")}
            className={`pb-3 font-medium text-[13px] ${activeTab === "Activity"
                ? "text-blue-600 border-b-[2px] border-blue-600"
                : "text-gray-500 hover:text-gray-700"
              }`}
          >
            Activity
          </button>
        </div>

        {/* Content */}
        <div className="p-3">
          {activeTab === "Overview" ? (
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 items-start">

              <div className="flex flex-col gap-0 w-full mb-0">
                <BasicInfo user={displayUser} />
                <AssignedAsset
                  assets={userDetail?.assigned_assets || []}
                  userId={displayId}
                  onRefresh={async () => {
                    const detail = await getUserProfile(user.id);
                    setUserDetail(detail);
                  }}
                />
              </div>

              <div className="w-full">
                <TicketsCreated tickets={userDetail?.created_tickets || []} />
              </div>

            </div>
          ) : (
            <RecentActivity userId={displayId} />
          )}
        </div>

      </div>
    </div>
  );
};

export default UserProfile;