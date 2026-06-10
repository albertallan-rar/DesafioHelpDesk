import { createBrowserRouter, Navigate } from "react-router";
import { PublicRoute } from "./publicRoute";
import { AuthPage } from "../pages/auth/loginPage";
import { ProtectedRoute } from "./protectedRoute";
import { DashboardPage } from "../pages/loggedScreens/dashboard/dashboardPage";
import LoggedPage from "../pages/loggedScreens/page";
import { TechniciansPage } from "../pages/loggedScreens/techniciansPage";
import { CustomersPage } from "../pages/loggedScreens/customersPage";
import { ServicesPage } from "../pages/loggedScreens/servicesPage";
import { TechnicalFormPage } from "../pages/loggedScreens/technicalFormPage";
import { CalledFormPage } from "../pages/loggedScreens/calledFormPage";
import { CalledDetailsPage } from "../pages/loggedScreens/calledDetailsPage";

export const router = createBrowserRouter([
  {
    element: <PublicRoute />,
    children: [
      {
        path: "/login",
        element: <AuthPage />,
      },
    ],
  },

  {
    element: <ProtectedRoute />,
    children: [
      {
        element: <LoggedPage />,
        children: [
          {
            path: "/dashboard",
            element: <DashboardPage />,
          },
          {
            path: "/tecnicos",
            element: <TechniciansPage />,
          },
          {
            path: "/tecnicos/novo",
            element: <TechnicalFormPage />,
          },
          {
            path: "/tecnicos/:id",
            element: <TechnicalFormPage />,
          },
          {
            path: "/clientes",
            element: <CustomersPage />,
          },
          {
            path: "/servicos",
            element: <ServicesPage />,
          },
          {
            path: "/chamados/novo",
            element: <CalledFormPage />,
          },
          {
            path: "/chamados/:id",
            element: <CalledDetailsPage />,
          },
        ],
      },
    ],
  },

  {
    path: "*",
    element: <Navigate to="/dashboard" />,
  },
]);
