export const ROLES = {
  SUPER_ADMIN: "SUPER_ADMIN",
  MODERATOR: "MODERATOR",
  REGULAR_USER: "REGULAR_USER",
  GUEST: "GUEST",
} as const;

export type Role = (typeof ROLES)[keyof typeof ROLES];

export const ALL_ROLES: Role[] = Object.values(ROLES);
