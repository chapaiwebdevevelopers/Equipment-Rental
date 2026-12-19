export const ROLES = ["admin", "owner", "customer"] as const;

export const USER_STATUSES = [
  "Active",
  "Pending",
  "Inactive",
  "Suspended",
  "Banned",
  "Verified",
] as const;

export const REGISTER_ROLES = ["customer", "owner"] as const;

export const role = ROLES;
export const RENTAL_TYPES = ["Daily", "Weekly", "Monthly"] as const;
export const EQUIPMENT_STATUSES = [
  "Pending",
  "Approved",
  "Available",
  "Rented",
  "Maintenance",
  "Rejected",
] as const;
export const DEFAULT_EQUIPMENT_STATUS = "Pending" as const;
export const ALLMETHODS = ["GET", "POST", "PUT", "DELETE","PATCH"] as const;
export const ACTIONMETHOD = ["POST", "PUT", "DELETE"] as const;
export const GETMETHOD = ["GET"] as const;
