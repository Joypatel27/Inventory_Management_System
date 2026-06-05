import "./App.css";
import SignUp from "./pages/SignUp";
import Login from "./pages/Login";
import Dashboard from "./pages/Dashboard";
import Inventory from "./pages/Inventory";
import Asset from "./pages/Asset";
import Tickets from "./pages/Tickets";
import User from "./pages/User";
import ClientAssets from "./pages/ClientAssets";
import Reports from "./pages/Reports";
import Settings from "./pages/Settings";
import PageLayout from "./components/layout/PageLayout";
import ProtectedRoute from "./components/layout/ProtectedRoute";
import Profile from "./pages/Profile";
import Unauthorized from "./pages/Unauthorized";
import { ToastContainer } from "./components/ui/Toast";
import {
  BrowserRouter as Router,
  Routes,
  Route,
  Navigate,
} from "react-router-dom";

function App() {
  return (
    <>
      <ToastContainer />
      <Router>
        <Routes>
          <Route path="/" element={<Navigate to="/signup" />} />
          <Route path="/signup" element={<SignUp />} />
          <Route path="/login" element={<Login />} />
          <Route path="/unauthorized" element={<Unauthorized />} />

          <Route element={<ProtectedRoute allowedRoles={["Admin", "Support Engineer", "Employee"]} />}>
            <Route element={<PageLayout />}>
              <Route path="dashboard" element={<Dashboard />} />
              <Route path="tickets" element={<Tickets />} />
              <Route path="profile" element={<Profile />} />
              <Route path="assets" element={<Asset />} />

              <Route element={<ProtectedRoute allowedRoles={["Admin", "Support Engineer"]} />}>
                <Route path="inventory" element={<Inventory />} />
                <Route path="client-assets" element={<ClientAssets />} />
                <Route path="reports" element={<Reports />} />
                <Route path="settings" element={<Settings />} />
              </Route>

              <Route element={<ProtectedRoute allowedRoles={["Admin"]} />}>
                <Route path="users" element={<User />} />
              </Route>
            </Route>
          </Route>

          {/* Fallback 404 Route */}
          <Route path="*" element={<Navigate to="/login" />} />
        </Routes>
      </Router>
    </>
  );
}

export default App;
