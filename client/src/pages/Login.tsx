import { useState } from "react";
import Header from "../components/layout/Header";
import Footer from "../components/layout/Footer";
import LoginForm from "../features/auth/components/LoginForm";
import ForgotPassword from "../features/auth/components/ForgotPassword";
import OtpVerification from "../features/auth/components/OtpVerification";
import ResetPassword from "../features/auth/components/ResetPassword";

const Login = () => {
    const [step, setStep] = useState<"login" | "forgot" | "otp" | "reset">("login");

    return (
        <div className="min-h-screen w-screen">
            <Header />
            <Footer />

            {step === "login" && (
                <LoginForm onForgotClick={() => setStep("forgot")} />
            )}

            {step === "forgot" && (
                <ForgotPassword
                    goBack={() => setStep("login")}
                    goNext={() => setStep("otp")}
                />
            )}

            {step === "otp" && (
                <OtpVerification goNext={() => setStep("reset")} />
            )}

            {step === "reset" && (
                <ResetPassword
                    goBack={() => setStep("otp")}
                    goToLogin={() => setStep("login")}
                />
            )}
        </div>
    );
};

export default Login;