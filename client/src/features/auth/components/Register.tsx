import { useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { useNavigate } from "react-router-dom";
import type { RootState } from "../../../app/store";
import { registerUser } from "../../../services/authApi";
import { setRegisterData } from "../authSlice";
import Card from "./Card";
import Avatar from "./Avatar";
import avatar from "../../../assets/avatar.svg";
import PasswordFeild from "./PasswordFeild";
import { PrimaryButton } from "../../../components/ui/PrimaryButton";
import BackButton from "../../../assets/BackButton.svg";

interface RegisterProps {
  goToRegister: () => void; 
}

const Register = ({ goToRegister }: RegisterProps) => {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const auth = useSelector((state: RootState) => state.auth);

  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSubmit = async () => {
    setError("");

    if (!password || !confirmPassword) {
      setError("Please fill in all fields.");
      return;
    }

    if (password !== confirmPassword) {
      setError("Passwords do not match.");
      return;
    }

    if (!auth.departmentId) {
      setError("Department not selected. Please go back and select one.");
      return;
    }

    dispatch(setRegisterData({ password }));

    try {
      setLoading(true);
      console.log("Sending to API:", {
        full_name: auth.fullName,
        email: auth.email,
        password,
        status: "Active",
        department_id: auth.departmentId,
      });
      await registerUser({
        full_name: auth.fullName,
        email: auth.email,
        password,
        status: "Active",
        department_id: auth.departmentId,
      });
      navigate("/login");
    } catch (err) {
      setError(typeof err === "string" ? err : "Registration failed.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <Card>
      <div className="w-full h-[150px]">
        <Avatar svg={avatar} />
        <h4
          className="text-center text-[22px] font-medium"
          style={{ fontFamily: "Inter" }}
        >
          Set your password
        </h4>
        <p
          className="text-center text-gray-500 text-[14px]"
          style={{ fontFamily: "Inter" }}
        >
          Almost there! Create a secure password.
        </p>
      </div>

      <div className="w-full h-px bg-gray-200" />

      <form>
        <div className="w-full mt-2 text-sm flex flex-col gap-3">
          <PasswordFeild
            label="Password"
            placeholder="Enter your password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
          />
          <PasswordFeild
            label="Confirm Password"
            placeholder="Confirm your password"
            value={confirmPassword}
            onChange={(e) => setConfirmPassword(e.target.value)}
          />

          {error && (
            <p className="text-red-500 text-[13px] text-center">{error}</p>
          )}
        </div>

        <div className="w-full h-[35px] mt-4">
          <PrimaryButton
            text={loading ? "Registering..." : "Register"}
            type="button"
            onClick={handleSubmit}
            disabled={loading}
          />
        </div>
      </form>

      <div
  className="flex items-center gap-2 mt-6 w-[373px] h-[42px] rounded-md py-1.5 px-2 text-gray-950 transition-colors cursor-pointer"
  onClick={goToRegister}
>
  <img src={BackButton} alt="Back" className="w-4 h-4 object-contain" />
  <span className="w-[34px] h-[20px] font-sans font-medium text-sm underline align-middle flex items-center">
    Back
  </span>
</div>
    </Card>
  );
};

export default Register;
