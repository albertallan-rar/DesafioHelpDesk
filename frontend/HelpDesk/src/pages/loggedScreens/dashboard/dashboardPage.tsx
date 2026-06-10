import { useMe } from "../../../hooks/useUser";
import { AdminCalledsPage } from "./adminCalledsPage";
import { ClientCalledsPage } from "./clientCalledsPage";
import { TechnicalCalledsPage } from "./technicalCalledsPage";

export function DashboardPage() {
  const { data: user } = useMe();

  if (user?.role === "USER") {
    return <ClientCalledsPage />;
  }

  if (user?.role === "TECHNICAL") {
    return <TechnicalCalledsPage />;
  }

  return <AdminCalledsPage />;
}
