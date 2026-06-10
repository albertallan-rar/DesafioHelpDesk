export const ENDPOINTS = {
  AUTH: {
    LOGIN: "/auth/login",
    LOGOUT: "/auth/logout",
    REFRESH_TOKEN: "/auth/refresh-token",
    ME: "/auth/me",
    CHANGE_PASSWORD: "/auth/change-password",
  },
  TECHNICALS: "/technicals",
  CUSTOMERS: "/customers",
  SERVICES: "/services",
  AVAILABLE_SERVICES: "/services/available",
  CALLEDS: "/calleds",
  TECHNICAL_CALLEDS: "/technical-calleds",
  ADMIN_CALLEDS: "/admin-calleds",
} as const;
