import type { LucideIcon } from "lucide-react";

import type { REGISTER_ROLES, ROLES } from "@/const/required";

export type UserRole = (typeof ROLES)[number];

export type RegisterableRole = (typeof REGISTER_ROLES)[number];

export type PhotoMode = "link" | "imgbb";

export interface LoginFormProps {
  callbackUrl?: string;
}

export interface GoogleAuthButtonProps {
  callbackUrl?: string;
  label?: string;
  disabled?: boolean;
  onError?: (message: string) => void;
}

export interface RoleOption {
  value: RegisterableRole;
  label: string;
  description: string;
  icon: LucideIcon;
}

export interface PasswordValidationResult {
  hasMinLength: boolean;
  hasUppercase: boolean;
  hasLowercase: boolean;
  isValid: boolean;
  missing: string[];
}
