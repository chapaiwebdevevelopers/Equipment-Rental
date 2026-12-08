import { ROLES } from "@/const/required";
import type { UserRole } from "@/type";

export function isValidRole(value: unknown): value is UserRole {
  return typeof value === "string" && (ROLES as readonly string[]).includes(value);
}

export function isAdmin(userRole?: string | null): boolean {
  return userRole === "admin";
}

export function canManageEquipment(userRole?: string | null): boolean {
  return userRole === "owner" || userRole === "admin" || userRole === "customer";
}

export function canBookEquipment(userRole?: string | null): boolean {
  return userRole === "customer" || userRole === "admin";
}

export function getDashboardPathByRole(userRole?: string | null): string {
  switch (userRole) {
    case "admin":
      return "/dashboard/admin";
    case "owner":
      return "/dashboard/owner";
    default:
      return "/dashboard/customer";
  }
}
