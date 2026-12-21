"use client";

import { useState, type FormEvent } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  AlertCircle,
  ArrowRight,
  Eye,
  EyeOff,
  Loader2,
  Lock,
  Mail,
} from "lucide-react";

import { GoogleAuthButton } from "@/components/auth/google-auth-button";
import { authClient } from "@/lib/auth-client";
import { toast } from "@/lib/toast";
import { Button, buttonVariants } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import { cn } from "@/lib/utils";
import type { LoginFormProps } from "@/type";

const ROLE_ACCOUNTS = [
  {
    role: "Owner",
    email: "Owner@gmail.com",
    password: "Owner@gmail.com",
  },
  {
    role: "Admin",
    email: "Admin@gmail.com",
    password: "Admin@gmail.com",
  },
  {
    role: "Customer",
    email: "Customer@gmail.com",
    password: "Customer@gmail.com",
  },
] as const;

export function LoginForm({ callbackUrl = "/" }: LoginFormProps) {
  const router = useRouter();
  const { data: session, isPending: isSessionPending } = authClient.useSession();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [rememberMe, setRememberMe] = useState(true);
  const [showPassword, setShowPassword] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  async function attemptSignIn(loginEmail: string, loginPassword: string) {
    setErrorMessage(null);
    setIsSubmitting(true);

    try {
      const { error } = await authClient.signIn.email({
        email: loginEmail,
        password: loginPassword,
        rememberMe,
      });

      if (error) {
        const msg =
          error.message || "Invalid email or password. Please try again.";
        setErrorMessage(msg);
        toast.error("Sign in failed", msg);
        return;
      }

      toast.success("Signed in successfully", "Welcome back to Equipment Rental.");
      router.push(callbackUrl);
      router.refresh();
    } catch {
      const msg =
        "Unable to sign in right now. Please check your connection and try again.";
      setErrorMessage(msg);
      toast.error("Sign in failed", msg);
    } finally {
      setIsSubmitting(false);
    }
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    const trimmedEmail = email.trim();
    if (!trimmedEmail || !password) {
      const msg = "Please enter both your email address and password.";
      setErrorMessage(msg);
      toast.error("Login incomplete", msg);
      return;
    }

    await attemptSignIn(trimmedEmail, password);
  }

  async function handleRoleLogin(account: (typeof ROLE_ACCOUNTS)[number]) {
    await attemptSignIn(account.email, account.password);
  }

  if (!isSessionPending && session?.user) {
    return (
      <div className="space-y-5 rounded-2xl border border-[#d9d9d9] bg-[#ffffff] p-5 dark:border-white/10 dark:bg-[#0d0d0d]">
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

  return (
    <form onSubmit={handleSubmit} noValidate className="space-y-5">
      {errorMessage && (
        <div
          role="alert"
          className="flex items-start gap-2.5 rounded-xl border border-[#ff00001a] bg-[#ff3c002b]/35 px-3.5 py-3 text-sm text-[#b7555a] dark:border-[#b7555a]/30 dark:bg-[#b7555a]/15 dark:text-[#ff9aa0]"
        >
          <AlertCircle className="mt-0.5 size-4 shrink-0" aria-hidden="true" />
          <span>{errorMessage}</span>
        </div>
      )}

      <div className="space-y-1.5">
        <label
          htmlFor="login-email"
          className="block text-sm font-medium text-[#000000] dark:text-white"
        >
          Email address
        </label>
        <div className="relative">
          <Mail
            className="pointer-events-none absolute top-1/2 left-3.5 size-4 -translate-y-1/2 text-[#979797]"
            aria-hidden="true"
          />
          <input
            id="login-email"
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

      <div className="space-y-1.5">
        <div className="flex items-center justify-between gap-2">
          <label
            htmlFor="login-password"
            className="block text-sm font-medium text-[#000000] dark:text-white"
          >
            Password
          </label>
        </div>
        <div className="relative">
          <Lock
            className="pointer-events-none absolute top-1/2 left-3.5 size-4 -translate-y-1/2 text-[#979797]"
            aria-hidden="true"
          />
          <input
            id="login-password"
            name="password"
            type={showPassword ? "text" : "password"}
            autoComplete="current-password"
            required
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="Enter your password"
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
      </div>

      <div className="flex items-center justify-between gap-3">
        <label className="inline-flex cursor-pointer items-center gap-2 text-xs font-medium text-[#666666] select-none dark:text-[#a3a3a3]">
          <input
            type="checkbox"
            checked={rememberMe}
            onChange={(e) => setRememberMe(e.target.checked)}
            disabled={isSubmitting}
            className="size-4 rounded border-[#d9d9d9] accent-[#b7555a]"
          />
          Keep me signed in
        </label>

        <Link
          href="/register"
          className="text-xs font-medium text-[#b7555a] transition-colors hover:underline"
        >
          Create account
        </Link>
      </div>

      <Button
        type="submit"
        size="lg"
        disabled={isSubmitting}
        className="h-11 w-full rounded-full bg-[#b7555a] text-sm font-semibold text-white shadow-md shadow-[#b7555a]/25 transition-all hover:bg-[#b7555a]/90"
      >
        {isSubmitting ? (
          <>
            <Loader2 className="size-4 animate-spin" aria-hidden="true" />
            Signing in...
          </>
        ) : (
          <>
            Login
            <ArrowRight className="size-4" aria-hidden="true" />
          </>
        )}
      </Button>

      <div className="space-y-2.5">
        <p className="text-center text-xs font-medium text-[#979797]">
          Quick login by role
        </p>
        <div className="grid grid-cols-3 gap-2">
          {ROLE_ACCOUNTS.map((account) => (
            <Button
              key={account.role}
              type="button"
              variant="outline"
              size="lg"
              disabled={isSubmitting}
              onClick={() => void handleRoleLogin(account)}
              className="h-10 rounded-full border-[#d9d9d9] text-xs font-semibold text-[#000000] hover:border-[#b7555a] hover:bg-[#b7555a]/5 hover:text-[#b7555a] dark:border-white/15 dark:text-white"
            >
              {account.role}
            </Button>
          ))}
        </div>
      </div>

      <div className="relative flex items-center gap-3">
        <Separator className="flex-1 bg-[#d9d9d9] dark:bg-white/10" />
        <span className="text-xs font-medium text-[#979797] uppercase">or</span>
        <Separator className="flex-1 bg-[#d9d9d9] dark:bg-white/10" />
      </div>

      <GoogleAuthButton
        callbackUrl={callbackUrl}
        label="Continue with Google"
        disabled={isSubmitting}
        onError={setErrorMessage}
      />

      <p className="pt-1 text-center text-xs text-[#979797]">
        New to Equipment Rental?{" "}
        <Link
          href="/register"
          className="font-semibold text-[#000000] underline decoration-[#ffb700] decoration-2 underline-offset-4 transition-colors hover:text-[#b7555a] dark:text-white"
        >
          Register here
        </Link>
      </p>
    </form>
  );
}
