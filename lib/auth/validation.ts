import type { PasswordValidationResult } from "@/type";

export function validatePassword(password: string): PasswordValidationResult {
  const hasMinLength = password.length >= 6;
  const hasUppercase = /[A-Z]/.test(password);
  const hasLowercase = /[a-z]/.test(password);

  const missing: string[] = [];
  if (!hasMinLength) missing.push("at least 6 characters");
  if (!hasUppercase) missing.push("an uppercase letter");
  if (!hasLowercase) missing.push("a lowercase letter");

  return {
    hasMinLength,
    hasUppercase,
    hasLowercase,
    isValid: hasMinLength && hasUppercase && hasLowercase,
    missing,
  };
}

export function isValidHttpUrl(value: string): boolean {
  try {
    const parsed = new URL(value);
    return parsed.protocol === "http:" || parsed.protocol === "https:";
  } catch {
    return false;
  }
}

export function getSafeCallbackUrl(raw?: string | string[]): string {
  const value = Array.isArray(raw) ? raw[0] : raw;
  if (!value || !value.startsWith("/") || value.startsWith("//")) {
    return "/";
  }
  return value;
}
