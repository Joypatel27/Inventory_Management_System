import { useDispatch, useSelector } from "react-redux";
import type { RootState } from "../../../app/store";
import { setLoginData, setLoginSuccess } from "../authSlice";
import Button from "./authButton";
import Card from "./Card";
import { FiMail, FiLock } from "react-icons/fi";
import { useNavigate, Link } from "react-router-dom";
import { loginUser } from "../../../services/authApi";
import { loginSchema } from "../authSchema";
import { useState } from "react";
import InputFeild from "./AuthInputFeild";

interface Props {
  onForgotClick: () => void;
}
interface LoginErrors {
  email?: string;
  password?: string;
  api?: string;
}

const LoginForm = ({ onForgotClick }: Props) => {
  const dispatch = useDispatch();
  const { email, password } = useSelector((state: RootState) => state.auth);
  const navigate = useNavigate();

  const [errors, setErrors] = useState<LoginErrors>({});
  const [showToast, setShowToast] = useState(false);

  const handleLogin = async () => {
    setErrors({});

    if (!email && !password) {
      setErrors({
        api: "Please enter email and password",
      });
      return;
    }

    const result = loginSchema.safeParse({ email, password });
    if (!result.success) {
      const fieldErrors: LoginErrors = {};
      result.error.issues.forEach((err) => {
        const field = err.path[0];
        if (field === "email" || field === "password") {
          fieldErrors[field] = err.message;
        }
      });
      setErrors(fieldErrors);
      return;
    }

    try {
      const res = await loginUser({
        email,
        password,
      });

      console.log("Login User API Response:", res);
      let decodedRole = "";
      let decodedUserId = "";
      let decodedEmail = "";
      let decodedFullName = "";

      try {
        if (res.access_token) {
          const payload = JSON.parse(atob(res.access_token.split(".")[1]));
          console.log("Decoded Token Payload:", payload);
          decodedRole = payload?.role_name || payload?.role || payload?.roleName || "";
          decodedUserId = payload?.user_id || payload?.id || payload?.sub || "";
          decodedEmail = payload?.email || "";
          decodedFullName = payload?.full_name || payload?.fullName || payload?.name || "";
        }
      } catch (e) {
        console.error("Failed to decode token payload:", e);
      }

      const finalUserId = res.user?.id || res.user?._id || res.user?.user_id || res.user_id || decodedUserId || "";
      const finalRole = res.user?.role_name || res.user?.role || res.role_name || res.role || decodedRole || "Employee";
      const finalFullName = res.user?.fullName || res.user?.name || res.user?.full_name || res.full_name || decodedFullName || "";
      const finalEmail = res.user?.email || decodedEmail || email;

      console.log("Resolved Login Auth Info:", {
        userId: finalUserId,
        role: finalRole,
        fullName: finalFullName,
        email: finalEmail,
      });

      // Store user info in Redux
      dispatch(setLoginSuccess({
        userId: finalUserId,
        role: finalRole,
        token: res.access_token,
        fullName: finalFullName,
        email: finalEmail,
      }));

      // Also set refresh token if returned by API
      if (res.refresh_token) {
        localStorage.setItem("refresh_token", res.refresh_token);
      }

      setShowToast(true);
      setTimeout(() => {
        navigate("/dashboard");
      }, 1500);
    } catch (err) {
      const error = err as { message: string };
      setErrors({
        api: error?.message || "Login failed",
      });
    }
  };

  return (
    <Card>
      <div className="flex justify-center mb-3">
        <div className="w-[85px] h-[50px] bg-gray-100 rounded-full flex items-center justify-center">
          <img src="/src/assets/accountlogo.jpg" className="w-[85px]" alt="" />
        </div>
      </div>

      <h2 className="text-center text-[22px] font-medium">
        Login to your account
      </h2>

      <p className="text-center text-gray-500 text-[14px] mb-5">
        Enter your details to Login.
      </p>

      <div className="w-full h-px bg-gray-200 mb-5"></div>

      {/* EMAIL */}
      <InputFeild
        label="Email Address"
        type="email"
        placeholder="Enter your email"
        value={email}
        leftIcon={<FiMail size={16} />}
        onChange={(e) =>
          dispatch(setLoginData({ email: e.target.value, password }))
        }
      />
      {errors.email && (
        <p className="text-red-500 text-xs mt-1">{errors.email}</p>
      )}

      {/* PASSWORD */}
      <InputFeild
        label="Password"
        type="password"
        placeholder="Enter password"
        value={password}
        leftIcon={<FiLock size={16} />}
        onChange={(e) =>
          dispatch(setLoginData({ email, password: e.target.value }))
        }
      />
      {errors.password && (
        <p className="text-red-500 text-xs mt-1">{errors.password}</p>
      )}

      {/* API ERROR */}
      {errors.api && <p className="text-red-500 text-xs mt-2 ">{errors.api}</p>}

      {/* CHECKBOX + FORGOT */}
      <div className="flex items-center justify-between mb-4 mt-2">
        <div className="flex items-center gap-2">
          <input type="checkbox" className="w-3.5 h-3.5" />
          <label className="text-sm text-gray-700">keep me Logged in</label>
        </div>

        <span
          onClick={onForgotClick}
          className="text-sm text-gray-600 hover:text-blue-600 cursor-pointer"
        >
          Forgot Password?
        </span>
      </div>

      {/* BUTTON */}
      <Button text="Login" onClick={handleLogin} />

      {/* SIGNUP */}
      <div className="text-center text-sm text-gray-500 mt-4">
        Don't have an account?{" "}
        <Link to="/signup" className="text-blue-600 hover:underline">
          Sign up
        </Link>
      </div>

      {/* CUSTOM TOAST */}
      <div
        className={`fixed top-8 right-8 z-[110] transition-all duration-400 ease-out ${
          showToast
            ? "opacity-100 translate-x-0"
            : "opacity-0 translate-x-10 pointer-events-none"
        }`}
      >
        <div className="bg-white border w-[300px] border-green-500 text-green-500 px-5 py-3 rounded text-sm shadow-md flex items-center gap-3 font-medium">
          Login successful.
        </div>
      </div>
    </Card>
  );
};

export default LoginForm;
