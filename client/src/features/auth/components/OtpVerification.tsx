import { useState } from "react";
import { verifyOtp } from "../../../services/authApi";
import Card from "./Card";
import { PrimaryButton } from "../../../components/ui/PrimaryButton";

interface Props {
  goNext: () => void;
}
const OtpVerification = ({ goNext }: Props) => {
  const [otp, setOtp] = useState(["", "", "", ""]);
  const [error, setError] = useState(false);
  const email = localStorage.getItem("reset_email") || "";
  const handleChange = (value: string, index: number) => {
    if (!/^[0-9]?$/.test(value)) return;

    const updatedOtp = [...otp];
    updatedOtp[index] = value;
    setOtp(updatedOtp);

    if (value && index < 3) {
      const next = document.getElementById(`otp-${index + 1}`);
      next?.focus();
    }
  };

  const handleSubmit = async () => {
    const enteredOtp = otp.join("");

    if (enteredOtp.length < 4) {
      alert("Please enter complete OTP");
      return;
    }

    try {
      const res = await verifyOtp({ email, otp: enteredOtp });

      // store NEW token from backend
      localStorage.removeItem("reset_token");

      if (res?.reset_token) {
        localStorage.setItem("reset_token", res.reset_token);
      }
      setError(false);
      alert("OTP Verified Successfully");
      goNext();
    } catch (err) {
      const error = err as { message: string };
      setError(true);
      alert(error?.message || "Invalid OTP");
    }
  };
  return (
    <Card>
      {" "}
      <div className="flex justify-center mb-3">
        <div className="w-[85px] h-[50px] bg-gray-100 rounded-full flex items-center justify-center">
          <img src="/src/assets/emailverify.jpg" className="w-[85px]" alt="" />
        </div>
      </div>
      <h2 className="text-center text-[22px] font-medium">
        Email Verification Code
      </h2>
      <p className="text-center text-gray-500 text-[14px] mb-5">
        Enter the 4-digit code sent to your email
      </p>
      <div className="w-full h-px bg-gray-200 mb-5"></div>
      <div className="flex justify-center gap-3 mb-4">
        {otp.map((digit, index) => (
          <input
            key={index}
            id={`otp-${index}`}
            type="text"
            maxLength={1}
            value={digit}
            onChange={(e) => handleChange(e.target.value, index)}
            className={`w-[60px] h-[50px] text-center border rounded-lg text-lg outline-none
              ${error ? "border-red-500" : "border-gray-300"}
              focus:border-blue-600`}
          />
        ))}
      </div>
      <PrimaryButton text="Submit Code" onClick={handleSubmit} />
      <div className="text-center text-sm text-gray-500 mt-4">
        Didn’t receive code?{" "}
        <span className="text-blue-600 cursor-pointer hover:underline">
          Resend
        </span>
      </div>
    </Card>
  );
};

export default OtpVerification;
