export const QUERY_KEYS = {
  ME: ["authenticated-user"] as const,
  TECHNICALS: ["technicals"] as const,
  CUSTOMERS: ["customers"] as const,
  SERVICES: ["services"] as const,
  AVAILABLE_SERVICES: ["available-services"] as const,
  CALLEDS: ["calleds"] as const,
  TECHNICAL_CALLEDS: ["technical-calleds"] as const,
  ADMIN_CALLEDS: ["admin-calleds"] as const,
} as const;
