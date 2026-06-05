import { useState } from "react";
import Header from "../components/layout/Header";
import Footer from "../components/layout/Footer";
import CreateAccount from "../features/auth/components/CreateAccount";
import LoginForm from "../features/auth/components/LoginForm";
import Register from "../features/auth/components/Register";

const SignUp = () => {
  const [view, setView] = useState<"create" | "login" | "register">("create");

  return (
    <div className="min-h-screen w-screen flex items-center justify-center bg-[#F9FAFB]">
      <Header />
      <Footer />

      {view === "create" && (
        <CreateAccount
          onSwitchToLogin={() => setView("login")}
          goToRegister={() => setView("register")}
        />
      )}

      {view === "login" && (
        <LoginForm onForgotClick={() => setView("register")} />
      )}

      {view === "register" && (
        <Register
          onSwitchToLogin={() => setView("login")}
          goToRegister={() => setView("create")}
        />
      )}
    </div>
  );
};

export default SignUp;
