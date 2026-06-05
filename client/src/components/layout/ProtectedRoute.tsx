import { Navigate, useLocation, Outlet } from "react-router-dom";
import { useSelector } from "react-redux";
import type { RootState } from "../../app/store";

interface ProtectedRouteProps {
  allowedRoles?: string[];
}

function normalizeRole(role: string): string {
  const r = (role || "").toLowerCase().trim();
  if (r === "user" || r === "employee") {
    return "employee";
  }
  return r;
}

export default function ProtectedRoute({ allowedRoles }: ProtectedRouteProps) {
  const { isLoggedIn, role } = useSelector((state: RootState) => state.auth);
  const location = useLocation();

  if (!isLoggedIn) {
    return <Navigate to="/login" replace state={{ from: location }} />;
  }

  if (allowedRoles) {
    const userRoleNormalized = normalizeRole(role);
    const allowedRolesNormalized = allowedRoles.map(normalizeRole);
    
    console.log("ROUTE GUARD DEBUG:", {
      currentPath: location.pathname,
      rawRoleFromRedux: role,
      userRoleNormalized,
      allowedRoles,
      allowedRolesNormalized,
      isAllowed: allowedRolesNormalized.includes(userRoleNormalized)
    });

    if (!allowedRolesNormalized.includes(userRoleNormalized)) {
      return <Navigate to="/unauthorized" replace />;
    }
  }

  return <Outlet />;
}
