import type { LucideIcon } from "lucide-react"

import type { REGISTER_ROLES, ROLES, USER_STATUSES } from "@/const/required"

export type UserRole = (typeof ROLES)[number]

export type UserStatus = (typeof USER_STATUSES)[number]

export type RegisterableRole = (typeof REGISTER_ROLES)[number]

export interface UserItem {
  id: string
  name: string
  email: string
  image: string | null
  role: UserRole
  status: UserStatus
  emailVerified: boolean
  banned: boolean
  createdAt?: string
}

export type PhotoMode = "link" | "imgbb"

export interface LoginFormProps {
  callbackUrl?: string
}

export interface GoogleAuthButtonProps {
  callbackUrl?: string
  label?: string
  disabled?: boolean
  onError?: (message: string) => void
}

export interface RoleOption {
  value: RegisterableRole
  label: string
  description: string
  icon: LucideIcon
}

export interface PasswordValidationResult {
  hasMinLength: boolean
  hasUppercase: boolean
  hasLowercase: boolean
  isValid: boolean
  missing: string[]
}

export interface OwnerProfile {
  name: string
  email: string
  image: string
  phoneNumber: string
  address: string
  companyName: string
  companyEmail: string
  companyPhone: string
  companyWebsite: string
  companyAddress: string
  companyDescription: string
}
