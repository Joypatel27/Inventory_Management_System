import React from "react";
import Card from "./Card";
import avatar from "../../../assets/avatar.svg";
import userIcon from "../../../assets/userIcon.svg";
import departmentIcon from "../../../assets/departmenticon.svg";
import select from "../../../assets/select.svg";
import dropDown from "../../../assets/dropDown.svg";
import Avatar from "./Avatar";
import InputFeild from "./AuthInputFeild";
import { PrimaryButton } from "../../../components/ui/PrimaryButton";
import CustomDropdown from "../../../components/ui/CustomDropdown";
import { useNavigate } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import type { RootState } from "../../../app/store";
import { getDepartments } from "../../../services/authApi";
import { setCreateAccountData, setDepartments } from "../authSlice";

interface CreateAccountProps {
  onSwitchToLogin: () => void;
  goToRegister: () => void;
}

const CreateAccount = ({ goToRegister }: CreateAccountProps) => {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const auth = useSelector((state: RootState) => state.auth);
  const departments = useSelector((state: RootState) => state.auth.departments);

  const accountData = {
    fullName: auth.fullName,
    department: auth.department,
    departmentId: auth.departmentId,
    role: auth.role,
    email: auth.email,
  };

  // Fetch departments on mount
  React.useEffect(() => {
    const fetchDepartments = async () => {
      try {
        const data = await getDepartments();
        console.log("Departments from API:", data);
        dispatch(setDepartments(data));
      } catch (err) {
        console.error("Failed to load departments:", err);
      }
    };
    fetchDepartments();
  }, [dispatch]);

  // Map to label/value pairs for dropdown
  const departmentOptions = departments.map((d) => d.name);

  return (
    <Card>
      <div className="w-full h-[150px] bg left-0">
        <Avatar svg={avatar} />
        <h4
          className="text-center text-[22px] font-medium"
          style={{ fontFamily: "Inter" }}
        >
          Create a new account
        </h4>
        <p
          className="text-center text-gray-500 text-[14px]"
          style={{ fontFamily: "Inter" }}
        >
          Enter your details to Sign up.
        </p>
      </div>

      <div className="w-full h-px bg-gray-200" />

      <form>
        <div className="w-full h-[200px] mt-2 text-sm">
          <InputFeild
            label="Full Name"
            type="text"
            placeholder="Enter your full name"
            icon={userIcon}
            value={auth.fullName}
            onChange={(e) =>
              dispatch(setCreateAccountData({ ...accountData, fullName: e.target.value }))
            }
          />

          <CustomDropdown
            label="Department"
            placeholder="Select your department"
            options={departmentOptions}
            value={auth.department}
            onChange={(value) => {

              const selected = departments.find((d) => d.name === value);
              console.log("Selected department:", selected);
              dispatch(
                setCreateAccountData({
                  ...accountData,
                  department: value,
                  departmentId: selected?.id ?? "",
                })
              );
            }}
            leftIcon={departmentIcon}
            dropdownIcon={dropDown}
            selectedIcon={select}
          />

          <InputFeild
            label="Email address"
            type="email"
            placeholder="Enter your email address"
            icon="mail"
            value={auth.email}
            onChange={(e) =>
              dispatch(setCreateAccountData({ ...accountData, email: e.target.value }))
            }
          />
        </div>

        <div className="w-full h-[35px] mt-4">
          <PrimaryButton text="Next" type="button" onClick={goToRegister} />
        </div>
      </form>

      <div className="text-center mt-3">
        <p className="text-gray-500 text-[14px]">
          Already have an account?{" "}
          <button
            onClick={() => navigate("/login")}
            className="text-blue-600 underline"
          >
            Login
          </button>
        </p>
      </div>
    </Card>
  );
};

export default CreateAccount;