import React from "react";
import { CircleUser } from "lucide-react";

interface Props {
  user: any;
}

const BasicInfo = ({ user }: Props) => {
  return (
    <div className="bg-white border border-gray-200 rounded-xl shadow-sm p-0 w-full mb-4">
      <div className="flex items-center gap-2 p-2 border-b border-gray-100">
        <CircleUser className="w-5 h-5 text-blue-500" />
        <h2 className="text-[15px] font-medium text-gray-800">Basic Information</h2>
      </div>
      
      <div className="p-3 flex flex-col gap-4 text-[13px]">
        <div className="grid grid-cols-[130px_auto]">
          <span className="text-gray-500">Full Name</span>
          <span className="text-gray-800 font-medium flex items-center">
            <span className="text-gray-400 font-normal mr-3">:</span> {user?.name}
          </span>
        </div>

        <div className="grid grid-cols-[130px_auto]">
          <span className="text-gray-500">Role</span>
          <span className="text-gray-800 font-medium flex items-center">
            <span className="text-gray-400 font-normal mr-3">:</span> {user?.role}
          </span>
        </div>

        <div className="grid grid-cols-[130px_auto]">
          <span className="text-gray-500">Department</span>
          <span className="text-gray-800 font-medium flex items-center">
            <span className="text-gray-400 font-normal mr-3">:</span> {user?.dept}
          </span>
        </div>

        <div className="grid grid-cols-[130px_auto]">
          <span className="text-gray-500">Email</span>
          <span className="text-gray-800 font-medium flex items-center">
            <span className="text-gray-400 font-normal mr-3">:</span> {user?.email}
          </span>
        </div>
      </div>
    </div>
  );
};

export default BasicInfo;