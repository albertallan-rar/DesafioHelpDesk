import { Navigate, Outlet } from "react-router";
import { authService } from "../services/auth";

export function ProtectedRoute() {
  const isAuthenticated = authService.isAuthenticated();

  return isAuthenticated ? <Outlet /> : <Navigate to="/login" replace />;
}
