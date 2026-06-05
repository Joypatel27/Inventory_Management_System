import { useState } from "react";
import AddBreadcrumbs from "./addBreadcrumbs";
import ImageUpload from "./imageUpload";
import EditInput from "./editInput";
import AddButton from "./addButton";
import { ChevronDown, Check } from "lucide-react";
import { userFormSchema } from "../userSchema";

interface AddUserFormProps {
  user: {
    id: string;
    name: string;
    role: string;
    role_id: string;
    dept: string;
    department_id: string;
    email: string;
    status: string;
  };
  onUpdate: (user: any) => void;
  onBack: () => void;
  departments: { id: string; name: string }[];
}

const AddUserForm = ({
  user,
  onUpdate,
  onBack,
  departments,
}: AddUserFormProps) => {
  const [profileImage, setProfileImage] = useState("");

  const [formData, setFormData] = useState({
    id: user.id,
    name: user.name,
    role: user.role,
    role_id: "",
    dept: user.dept,
    department_id: "",
    email: user.email,
    status: user.status,
  });

  const [isDeptOpen, setIsDeptOpen] = useState(false);
  const [isRoleOpen, setIsRoleOpen] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});

  const roles = [
    { name: "Employee", id: "R003" },
    { name: "Support Engineer", id: "R002" },
  ];

  const handleChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>,
  ) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = () => {
    const result = userFormSchema.safeParse(formData);
    if (!result.success) {
      const formErrors: Record<string, string> = {};
      result.error.issues.forEach((err) => {
        if (err.path[0]) formErrors[err.path[0] as string] = err.message;
      });
      setErrors(formErrors);
      return;
    }
    setErrors({});
    onUpdate(formData);
  };

  return (
    <div className="flex-1 w-full p-0 ">
      <AddBreadcrumbs onBack={onBack} />
      <div className="bg-white border border-gray-200 rounded-xl p-3 shadow-sm w-full">
        <ImageUpload
          profileImage={profileImage}
          setProfileImage={setProfileImage}
        />

        <h2 className="text-[15px] font-medium text-[#1f2937] mb-3">
          Basic Information
        </h2>

        <div className="grid grid-cols-2 gap-x-8 gap-y-4 mb-10">
          <div className="flex flex-col gap-1">
            <EditInput
              label="Full Name."
              name="name"
              value={formData.name}
              onChange={handleChange}
            />
            {errors.name && (
              <span className="text-red-500 text-xs">{errors.name}</span>
            )}
          </div>

          {/* Role */}
          <div className="flex flex-col gap-2 relative">
            <label className="text-[14px] font-semibold text-gray-700">
              Role<span className="text-red-500">*</span>
            </label>

            <div
              onClick={() => { setIsRoleOpen(!isRoleOpen); setIsDeptOpen(false); }}
              className="w-full px-4 py-1.5 border border-gray-200 rounded-lg cursor-pointer flex justify-between items-center"
            >
              <span className={formData.role ? "text-gray-700" : "text-gray-400"}>
                {formData.role || "Select Role"}
              </span>
              <ChevronDown className="w-4 h-4 text-gray-400" />
            </div>

            {isRoleOpen && (
              <div className="absolute top-[65px] w-full bg-white border border-gray-200 rounded-xl shadow-md z-50">
                {roles.map((r) => (
                  <div
                    key={r.id}
                    onClick={() => {
                      setFormData((prev) => ({
                        ...prev,
                        role: r.name,
                        role_id: r.id,
                      }));
                      setIsRoleOpen(false);
                    }}
                    className="flex justify-between items-center px-3 py-2 text-[13px] hover:bg-gray-100 cursor-pointer"
                  >
                    <span>{r.name}</span>
                    {formData.role_id === r.id && (
                      <Check className="w-4 h-4 text-gray-700" />
                    )}
                  </div>
                ))}
              </div>
            )}
            {errors.role && (
              <span className="text-red-500 text-xs">{errors.role}</span>
            )}
          </div>

          <div className="flex flex-col gap-2 relative">
            <label className="text-[14px] font-semibold text-gray-700">
              Department<span className="text-red-500">*</span>
            </label>

            <div
              onClick={() => { setIsDeptOpen(!isDeptOpen); setIsRoleOpen(false); }}
              className="w-full px-4 py-1.5 border border-gray-200 rounded-lg cursor-pointer flex justify-between items-center"
            >
              <span
                className={formData.dept ? "text-gray-700" : "text-gray-400"}
              >
                {formData.dept || "Select Department"}
              </span>
              <ChevronDown className="w-4 h-4 text-gray-400" />
            </div>

            {isDeptOpen && (
              <div className="absolute top-[65px] w-full bg-white border border-gray-200 rounded-xl shadow-md z-50">
                {departments?.map((dept: any) => (
                  <div
                    key={dept.id || dept.name}
                    onClick={() => {
                      setFormData((prev) => ({
                        ...prev,
                        dept: dept.name,
                        department_id: dept.id,
                      }));
                      setIsDeptOpen(false);
                    }}
                    className="flex justify-between items-center px-3 py-2 text-[13px] hover:bg-gray-100 cursor-pointer"
                  >
                    <span>{dept.name}</span>

                    {formData.department_id === dept.id && (
                      <Check className="w-4 h-4 text-gray-700" />
                    )}
                  </div>
                ))}
              </div>
            )}
            {errors.dept && (
              <span className="text-red-500 text-xs">{errors.dept}</span>
            )}
          </div>

          <div className="flex flex-col gap-1">
            <EditInput
              label="Email"
              name="email"
              value={formData.email}
              onChange={handleChange}
              type="email"
            />
            {errors.email && (
              <span className="text-red-500 text-xs">{errors.email}</span>
            )}
          </div>
        </div>

        <AddButton onClick={handleSubmit} />
      </div>
    </div>
  );
};
export default AddUserForm;
