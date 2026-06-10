export const Roles = {
  ADMIN: "ADMIN",
  TECHNICAL: "TECHNICAL",
  USER: "USER",
} as const;

export type Role = (typeof Roles)[keyof typeof Roles];
