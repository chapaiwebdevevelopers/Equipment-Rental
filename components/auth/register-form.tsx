"use client";
import { useState, type ChangeEvent, type FormEvent } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  AlertCircle,
  ArrowRight,
  Check,
  Eye,
  EyeOff,
  Image as ImageIcon,
  Link2,
  Loader2,
  Lock,
  Mail,
  Upload,
  User,
} from "lucide-react";

import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button, buttonVariants } from "@/components/ui/button";
import { authClient } from "@/lib/auth-client";
import { toast } from "@/lib/toast";
import { cn } from "@/lib/utils";

type PhotoMode = "link" | "imgbb";
// check must have an uppercase letter, a lowercase letter, and a length of at least 6 characters.
function validatePassword(password: string) {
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

function isValidHttpUrl(value: string) {
  try {
    const parsed = new URL(value);
    return parsed.protocol === "http:" || parsed.protocol === "https:";
  } catch {
    return false;
  }
}

export function RegisterForm() {
  const router = useRouter();
  
  const { data: session, isPending: isSessionPending } = authClient.useSession();

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [photoMode, setPhotoMode] = useState<PhotoMode>("link");
  const [photoUrl, setPhotoUrl] = useState("");
  const [isUploadingPhoto, setIsUploadingPhoto] = useState(false);
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const passwordChecks = validatePassword(password);
  const trimmedName = name.trim();
  const trimmedPhoto = photoUrl.trim();
  const avatarInitials = trimmedName
    ? trimmedName
        .split(/\s+/)
        .slice(0, 2)
        .map((part) => part[0]?.toUpperCase() ?? "")
        .join("")
    : "ER";

  async function handleImgbbUpload(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    if (!file) return;

    setErrorMessage(null);
    setIsUploadingPhoto(true);

    try {
      const formData = new FormData();
      formData.append("image", file);

      const response = await fetch("https://api.imgbb.com/1/upload?key=8c379e8ac032d2871a6aa9b717d5c976", {
        method: "POST",
        body: formData,
      });
      const payload = (await response.json()) as {
        data?: {
          url?: string;
        };
        error?: string;
      };
      console.log("payload",payload)

      if (!response.ok || !payload.data?.url) {
        const msg =
          payload.error ||
          "Could not upload photo to ImgBB. Try pasting a direct image link.";
        setErrorMessage(msg);
        toast.error("Photo upload failed", msg);
        return;
      }

      setPhotoUrl(payload?.data?.url ||"");
      toast.success("Photo uploaded", "Your profile image is ready.");
    } catch {
      const msg =
        "Network error while uploading to ImgBB. Try a direct image link instead.";
      setErrorMessage(msg);
      toast.error("Photo upload failed", msg);
    } finally {
      setIsUploadingPhoto(false);
      event.target.value = "";
    }
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setErrorMessage(null);

    const trimmedEmail = email.trim();

    if (!trimmedName) {
      const msg = "Please enter your full name.";
      setErrorMessage(msg);
      toast.error("Registration error", msg);
      return;
    }

    if (!trimmedEmail || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmedEmail)) {
      const msg = "Please enter a valid email address.";
      setErrorMessage(msg);
      toast.error("Registration error", msg);
      return;
    }

    if (trimmedPhoto && !isValidHttpUrl(trimmedPhoto)) {
      const msg =
        "Please enter a valid image URL starting with http:// or https://.";
      setErrorMessage(msg);
      toast.error("Invalid photo URL", msg);
      return;
    }

    if (!passwordChecks.isValid) {
      const msg = `Password must include ${passwordChecks.missing.join(", ")}.`;
      setErrorMessage(msg);
      toast.error("Password requirements not met", msg);
      return;
    }

    setIsSubmitting(true);
    try {
      const { error } = await authClient.signUp.email({
        name: trimmedName,
        email: trimmedEmail,
        password,
        image: trimmedPhoto || undefined,
        
      });

      if (error) {
        const msg =
          error.message || "Could not create account. Please try again.";
        setErrorMessage(msg);
        toast.error("Registration failed", msg);
        return;
      }

      toast.success(
        "Registration successful!",
        "Your Equipment Rental account has been created."
      );
      router.push("/");
      router.refresh();
    } catch {
      const msg =
        "Unable to register right now. Please check your connection and try again.";
      setErrorMessage(msg);
      toast.error("Registration failed", msg);
    } finally {
      setIsSubmitting(false);
    }
  }

  if (!isSessionPending && session?.user) {
    return (
      <div className="space-y-5 rounded-2xl border border-[#d9d9d9] bg-white p-5 dark:border-white/10 dark:bg-[#0d0d0d]">
        <div className="space-y-1">
          <p className="text-sm font-medium text-[#000000] dark:text-white">
            You are already signed in
          </p>
          <p className="text-xs text-[#979797]">
            Signed in as {session.user.email}
          </p>
        </div>

        <div className="flex flex-wrap gap-3">
          <Link
            href="/dashboard"
            className={cn(
              buttonVariants({ size: "lg" }),
              "h-10 rounded-full bg-[#b7555a] px-5 text-sm font-medium text-white hover:bg-[#b7555a]/90"
            )}
          >
            Go to Dashboard
            <ArrowRight className="size-4" aria-hidden="true" />
          </Link>
          <Link
            href="/"
            className={cn(
              buttonVariants({ variant: "outline", size: "lg" }),
              "h-10 rounded-full border-[#d9d9d9] px-5 text-sm font-medium text-[#000000] hover:bg-[#d9d9d9]/30 dark:border-white/15 dark:text-white"
            )}
          >
            Back to Home
          </Link>
        </div>
      </div>
    );
  }

  const ruleItems = [
    { label: "At least 6 characters", met: passwordChecks.hasMinLength },
    { label: "One uppercase letter (A-Z)", met: passwordChecks.hasUppercase },
    { label: "One lowercase letter (a-z)", met: passwordChecks.hasLowercase },
  ];

  return (
    <form onSubmit={handleSubmit} noValidate className="space-y-4">
      {errorMessage && (
        <div
          role="alert"
          className="flex items-start gap-2.5 rounded-xl border border-[#ff00001a] bg-[#ff3c002b]/35 px-3.5 py-3 text-sm text-[#b7555a] dark:border-[#b7555a]/30 dark:bg-[#b7555a]/15 dark:text-[#ff9aa0]"
        >
          <AlertCircle className="mt-0.5 size-4 shrink-0" aria-hidden="true" />
          <span>{errorMessage}</span>
        </div>
      )}

      {/* Name */}
      <div className="space-y-1.5">
        <label
          htmlFor="register-name"
          className="block text-sm font-medium text-[#000000] dark:text-white"
        >
          Name
        </label>
        <div className="relative">
          <User
            className="pointer-events-none absolute top-1/2 left-3.5 size-4 -translate-y-1/2 text-[#979797]"
            aria-hidden="true"
          />
          <input
            id="register-name"
            name="name"
            type="text"
            autoComplete="name"
            required
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="Alex Morgan"
            disabled={isSubmitting}
            className="h-11 w-full rounded-xl border border-[#d9d9d9] bg-white pr-4 pl-10 text-sm text-[#000000] transition-colors outline-none placeholder:text-[#979797] focus:border-[#b7555a] focus:ring-3 focus:ring-[#b7555a]/15 disabled:opacity-60 dark:border-white/15 dark:bg-[#0d0d0d] dark:text-white"
          />
        </div>
      </div>

      {/* Email */}
      <div className="space-y-1.5">
        <label
          htmlFor="register-email"
          className="block text-sm font-medium text-[#000000] dark:text-white"
        >
          Email
        </label>
        <div className="relative">
          <Mail
            className="pointer-events-none absolute top-1/2 left-3.5 size-4 -translate-y-1/2 text-[#979797]"
            aria-hidden="true"
          />
          <input
            id="register-email"
            name="email"
            type="email"
            autoComplete="email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="you@example.com"
            disabled={isSubmitting}
            className="h-11 w-full rounded-xl border border-[#d9d9d9] bg-white pr-4 pl-10 text-sm text-[#000000] transition-colors outline-none placeholder:text-[#979797] focus:border-[#b7555a] focus:ring-3 focus:ring-[#b7555a]/15 disabled:opacity-60 dark:border-white/15 dark:bg-[#0d0d0d] dark:text-white"
          />
        </div>
      </div>

      {/* Photo (direct image link or ImgBB upload) */}
      <div className="space-y-2">
        <div className="flex items-center justify-between gap-2">
          <label
            htmlFor="register-photo-url"
            className="block text-sm font-medium text-[#000000] dark:text-white"
          >
            Photo
          </label>

          <div className="inline-flex rounded-lg border border-[#d9d9d9] p-0.5 text-xs dark:border-white/15">
            <button
              type="button"
              onClick={() => setPhotoMode("link")}
              className={cn(
                "inline-flex items-center gap-1 rounded-md px-2.5 py-1 font-medium transition-colors",
                photoMode === "link"
                  ? "bg-[#b7555a] text-white"
                  : "text-[#979797] hover:text-[#000000] dark:hover:text-white"
              )}
            >
              <Link2 className="size-3" aria-hidden="true" />
              Image Link
            </button>
            <button
              type="button"
              onClick={() => setPhotoMode("imgbb")}
              className={cn(
                "inline-flex items-center gap-1 rounded-md px-2.5 py-1 font-medium transition-colors",
                photoMode === "imgbb"
                  ? "bg-[#b7555a] text-white"
                  : "text-[#979797] hover:text-[#000000] dark:hover:text-white"
              )}
            >
              <Upload className="size-3" aria-hidden="true" />
              ImgBB Upload
            </button>
          </div>
        </div>

        <div className="flex items-center gap-3">
          <Avatar
            size="lg"
            className="shrink-0 ring-1 ring-[#d9d9d9] dark:ring-white/15"
          >
            {trimmedPhoto && isValidHttpUrl(trimmedPhoto) && (
              <AvatarImage src={trimmedPhoto} alt="Profile preview" />
            )}
            <AvatarFallback className="bg-[#b7555a]/15 text-xs font-semibold text-[#b7555a]">
              {avatarInitials}
            </AvatarFallback>
          </Avatar>

          {photoMode === "link" ? (
            <div className="relative flex-1">
              <ImageIcon
                className="pointer-events-none absolute top-1/2 left-3.5 size-4 -translate-y-1/2 text-[#979797]"
                aria-hidden="true"
              />
              <input
                id="register-photo-url"
                name="photo"
                type="url"
                value={photoUrl}
                onChange={(e) => setPhotoUrl(e.target.value)}
                placeholder="https://example.com/photo.jpg"
                disabled={isSubmitting || isUploadingPhoto}
                className="h-11 w-full rounded-xl border border-[#d9d9d9] bg-white pr-4 pl-10 text-sm text-[#000000] transition-colors outline-none placeholder:text-[#979797] focus:border-[#b7555a] focus:ring-3 focus:ring-[#b7555a]/15 disabled:opacity-60 dark:border-white/15 dark:bg-[#0d0d0d] dark:text-white"
              />
            </div>
          ) : (
            <label
              htmlFor="register-photo-file"
              className={cn(
                "flex h-11 flex-1 cursor-pointer items-center justify-center gap-2 rounded-xl border border-dashed border-[#d9d9d9] bg-white px-3 text-xs font-medium text-[#000000] transition-colors hover:border-[#b7555a] hover:text-[#b7555a] dark:border-white/20 dark:bg-[#0d0d0d] dark:text-white",
                (isUploadingPhoto || isSubmitting) &&
                  "pointer-events-none opacity-60"
              )}
            >
              {isUploadingPhoto ? (
                <>
                  <Loader2
                    className="size-4 animate-spin text-[#b7555a]"
                    aria-hidden="true"
                  />
                  <span>Uploading to ImgBB...</span>
                </>
              ) : (
                <>
                  <Upload
                    className="size-4 text-[#b7555a]"
                    aria-hidden="true"
                  />
                  <span className="truncate">
                    {trimmedPhoto
                      ? "Uploaded! Click to replace image"
                      : "Choose image to upload via ImgBB"}
                  </span>
                </>
              )}
              <input
                id="register-photo-file"
                type="file"
                accept="image/*"
                onChange={handleImgbbUpload}
                disabled={isUploadingPhoto || isSubmitting}
                className="sr-only"
              />
            </label>
          )}
        </div>
      </div>

      {/* Password */}
      <div className="space-y-2">
        <label
          htmlFor="register-password"
          className="block text-sm font-medium text-[#000000] dark:text-white"
        >
          Password
        </label>
        <div className="relative">
          <Lock
            className="pointer-events-none absolute top-1/2 left-3.5 size-4 -translate-y-1/2 text-[#979797]"
            aria-hidden="true"
          />
          <input
            id="register-password"
            name="password"
            type={showPassword ? "text" : "password"}
            autoComplete="new-password"
            required
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="Create a strong password"
            disabled={isSubmitting}
            className="h-11 w-full rounded-xl border border-[#d9d9d9] bg-white pr-11 pl-10 text-sm text-[#000000] transition-colors outline-none placeholder:text-[#979797] focus:border-[#b7555a] focus:ring-3 focus:ring-[#b7555a]/15 disabled:opacity-60 dark:border-white/15 dark:bg-[#0d0d0d] dark:text-white"
          />
          <button
            type="button"
            onClick={() => setShowPassword((prev) => !prev)}
            aria-label={showPassword ? "Hide password" : "Show password"}
            disabled={isSubmitting}
            className="absolute top-1/2 right-3 -translate-y-1/2 rounded-md p-1 text-[#979797] transition-colors hover:text-[#000000] dark:hover:text-white"
          >
            {showPassword ? (
              <EyeOff className="size-4" aria-hidden="true" />
            ) : (
              <Eye className="size-4" aria-hidden="true" />
            )}
          </button>
        </div>

        <ul className="grid grid-cols-1 gap-1 pt-0.5 text-xs sm:grid-cols-3">
          {ruleItems.map((rule) => (
            <li
              key={rule.label}
              className={cn(
                "flex items-center gap-1.5 transition-colors",
                rule.met
                  ? "font-medium text-[#000000] dark:text-white"
                  : "text-[#979797]"
              )}
            >
              <span
                className={cn(
                  "flex size-4 shrink-0 items-center justify-center rounded-full border",
                  rule.met
                    ? "border-[#b7555a] bg-[#b7555a] text-white"
                    : "border-[#d9d9d9] dark:border-white/20"
                )}
              >
                {rule.met && <Check className="size-2.5" aria-hidden="true" />}
              </span>
              <span>{rule.label}</span>
            </li>
          ))}
        </ul>
      </div>

      <Button
        type="submit"
        size="lg"
        disabled={isSubmitting || isUploadingPhoto}
        className="h-11 w-full rounded-full bg-[#b7555a] text-sm font-semibold text-white shadow-md shadow-[#b7555a]/25 transition-all hover:bg-[#b7555a]/90"
      >
        {isSubmitting ? (
          <>
            <Loader2 className="size-4 animate-spin" aria-hidden="true" />
            Creating account...
          </>
        ) : (
          <>
            Register
            <ArrowRight className="size-4" aria-hidden="true" />
          </>
        )}
      </Button>

      <p className="pt-1 text-center text-xs text-[#979797]">
        Already have an account?{" "}
        <Link
          href="/login"
          className="font-semibold text-[#000000] underline decoration-[#ffb700] decoration-2 underline-offset-4 transition-colors hover:text-[#b7555a] dark:text-white"
        >
          Login here
        </Link>
      </p>
    </form>
  );
}
