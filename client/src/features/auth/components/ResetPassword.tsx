import PasswordFeild from "./PasswordFeild";
import { useState } from "react";
import { resetPassword } from "../../../services/authApi";
import Card from "./Card";
import { PrimaryButton } from "../../../components/ui/PrimaryButton";

interface Props {
  goBack: () => void;
  goToLogin: () => void;
}

const ResetPassword = ({ goBack, goToLogin }: Props) => {
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const token = localStorage.getItem("reset_token");
  const handleReset = async () => {
    if (!newPassword || !confirmPassword) {
      alert("Please fill all fields");
      return;
    }

    if (newPassword !== confirmPassword) {
      alert("Passwords do not match");
      return;
    }

    if (!token) {
      alert("Session expired. Please try again.");
      return;
    }

    try {
      await resetPassword({
        token,
        new_password: newPassword,
      });

      alert("Password reset successful");
      localStorage.removeItem("reset_token");

      goToLogin();
    } catch (err) {
      const error = err as { message: string };
      alert(error?.message || "Reset password failed");
    }
  };

  return (
    <Card>
      <div className="flex justify-center mb-3">
        <div className="w-[85px] h-[50px] bg-gray-100 rounded-full flex items-center justify-center">
          <img src="/src/assets/forgotform.jpg" className="w-[85px]" alt="" />
        </div>
      </div>

      <h2 className="text-center text-[22px] font-medium">Reset Password</h2>

      <p className="text-center text-gray-500 text-[14px] mb-5">
        Enter your new password
      </p>

      <div className="w-full h-px bg-gray-200 mb-5"></div>

      <PasswordFeild
        label="New Password"
        placeholder="Enter new password"
        value={newPassword}
        onChange={(e) => setNewPassword(e.target.value)}
      />

      <PasswordFeild
        label="Confirm Password"
        placeholder="Confirm password"
        value={confirmPassword}
        onChange={(e) => setConfirmPassword(e.target.value)}
      />
      <PrimaryButton text="Reset Password" onClick={handleReset} />
      <div
        className="text-sm text-gray-600 mt-4 cursor-pointer hover:text-blue-600"
        onClick={goBack}
      >
        ← Back
      </div>
    </Card>
  );
};

export default ResetPassword;
