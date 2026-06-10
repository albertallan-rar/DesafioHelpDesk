import { Navigate, Outlet } from "react-router";
import { authService } from "../services/auth";

export function PublicRoute() {
  const isAuthenticated = authService.isAuthenticated();

  return isAuthenticated ? <Navigate to="/dashboard" replace /> : <Outlet />;
}
