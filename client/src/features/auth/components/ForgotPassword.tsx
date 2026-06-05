import InputFeild from "./AuthInputFeild";
import Button from "./authButton";
import { useState } from "react";
import Card from "./Card";
import { sendOtp } from "../../../services/authApi";
import { forgotPasswordSchema } from "../authSchema";

interface Props {
  goBack: () => void;
  goNext: () => void;
}

const ForgotPassword = ({ goBack, goNext }: Props) => {
  const [email, setEmail] = useState("");
  const [error, setError] = useState("");
  const [showToast, setShowToast] = useState(false);

  const handleSendOtp = async () => {
    setError("");

    const result = forgotPasswordSchema.safeParse({ email });

    if (!result.success) {
      const errMsg = result.error.issues[0].message;
      setError(errMsg);
      return;
    }

    try {
      const res = await sendOtp(email);

      localStorage.setItem("reset_email", email);

      if (res?.otp_token) {
        localStorage.setItem("reset_token", res.otp_token);
      }

      console.log("OTP Sent:", res);

      setShowToast(true);
      setTimeout(() => setShowToast(false), 3000);

      goNext();
    } catch (err) {
      const error = err as { message: string };
      console.error(err);
      setError(error?.message || "Failed to send OTP");
    }
  };

  return (
    <Card>
      <div className="w-full">
        {/* ICON */}
        <div className="flex justify-center mb-3">
          <div className="w-[85px] h-[50px] bg-gray-100 rounded-full flex items-center justify-center">
            <img src="/src/assets/forgotform.jpg" className="w-[85px]" alt="" />
          </div>
        </div>

        <h2 className="text-center text-[22px] font-medium">
          Forgot Password?
        </h2>

        <p className="text-center text-gray-500 text-[14px] mb-5">
          Enter your email to reset your password.
        </p>
        <div className="w-full h-px bg-gray-200 mb-5"></div>

        <InputFeild
          label="Email Address"
          type="email"
          placeholder="Enter your email"
          icon="mail"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
        />

        {/*ERROR MESSAGE */}
        {error && <p className="text-red-500 text-sm mt-1">{error}</p>}

        {/* BUTTON */}
        <Button text="Send OTP" onClick={handleSendOtp} />

        <div
          className="text-sm text-gray-600 mt-4 cursor-pointer hover:text-blue-600"
          onClick={goBack}
        >
          ← Back
        </div>

        {/*TOAST */}
        <div
          className={`fixed bottom-8 right-8 z-[110] transition-all duration-400 ease-out ${
            showToast
              ? "opacity-100 translate-x-0"
              : "opacity-0 translate-x-10 pointer-events-none"
          }`}
        >
          <div className="bg-white border w-[300px] border-green-500 text-green-500 px-5 py-3 rounded text-sm shadow-md flex items-center gap-3 font-medium">
            OTP sent successfully to your email.
          </div>
        </div>
      </div>
    </Card>
  );
};

export default ForgotPassword;
