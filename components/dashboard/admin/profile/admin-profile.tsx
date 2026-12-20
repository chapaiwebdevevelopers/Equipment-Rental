"use client"

import { useEffect, useState, type ChangeEvent, type FormEvent } from "react"
import Link from "next/link"
import {
  AlertCircle,
  ArrowUpRight,
  BadgeCheck,
  CalendarDays,
  CheckCircle2,
  HouseArrowRight,
  Image as ImageIcon,
  KeyRound,
  Link2,
  Loader2,
  Mail,
  MapPin,
  PanelTopDashed,
  Pencil,
  Phone,
  Save,
  ShieldCheck,
  Upload,
  User,
  UserGroup,
  X,
  type LucideIcon,
} from "lucide-react"

import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { Button, buttonVariants } from "@/components/ui/button"
import { authClient } from "@/lib/auth-client"
import { isValidHttpUrl } from "@/lib/auth/validation"
import { toast } from "@/lib/toast"
import { cn } from "@/lib/utils"
import type { ImgbbUploadResponse, PhotoMode } from "@/type"

const CARD_CLASS =
  "rounded-3xl border border-[#d9d9d9] bg-white shadow-xs dark:border-white/15 dark:bg-[#1e1e1e]"

const inputClass =
  "h-11 w-full rounded-xl border border-[#d9d9d9] bg-white px-3.5 text-sm text-[#000000] transition-colors outline-none placeholder:text-[#979797] focus:border-[#b7555a] focus:ring-3 focus:ring-[#b7555a]/15 disabled:opacity-60 dark:border-white/15 dark:bg-[#0d0d0d] dark:text-white"

const adminLinks = [
  {
    href: "/dashboard/admin/allusers",
    label: "All Users",
    description: "Roles, statuses and account access",
    icon: UserGroup,
  },
  {
    href: "/dashboard/admin/allequipments",
    label: "All Equipments",
    description: "Review every listing on the marketplace",
    icon: PanelTopDashed,
  },
  {
    href: "/dashboard/admin/allrentals",
    label: "All Rentals",
    description: "Monitor bookings across all owners",
    icon: HouseArrowRight,
  },
]

const adminPermissions = [
  {
    icon: UserGroup,
    title: "Manage users & roles",
    description: "Promote, suspend or ban accounts and adjust access levels.",
  },
  {
    icon: PanelTopDashed,
    title: "Moderate equipment",
    description: "Keep every marketplace listing accurate and trustworthy.",
  },
  {
    icon: HouseArrowRight,
    title: "Oversee rentals",
    description: "Track active and completed bookings platform-wide.",
  },
  {
    icon: ShieldCheck,
    title: "Platform security",
    description: "Protect customer and owner data across the marketplace.",
  },
]

function getInitials(value: string): string {
  const parts = value.trim().split(/\s+/).filter(Boolean)

  if (parts.length === 0) return "AD"

  return parts
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() ?? "")
    .join("")
}

function formatOptional(value?: string | null): string {
  return value?.trim() ? value.trim() : "Not set yet"
}

function formatDate(value?: Date | string | null): string {
  if (!value) return "Not available"

  const date = new Date(value)
  if (Number.isNaN(date.getTime())) return "Not available"

  return date.toLocaleDateString("en-US", {
    month: "long",
    day: "numeric",
    year: "numeric",
  })
}

function InfoRow({
  icon: Icon,
  label,
  value,
}: {
  icon: LucideIcon
  label: string
  value: string
}) {
  return (
    <div className="flex items-start gap-3 rounded-2xl border border-[#d9d9d9]/80 bg-[#fafafa] p-3.5 dark:border-white/10 dark:bg-[#0d0d0d]">
      <span className="flex size-9 shrink-0 items-center justify-center rounded-xl bg-[#b7555a]/10 text-[#b7555a]">
        <Icon className="size-4" aria-hidden="true" />
      </span>
      <div className="min-w-0">
        <p className="text-[11px] font-semibold tracking-wider text-[#979797] uppercase">
          {label}
        </p>
        <p className="mt-0.5 text-sm font-medium break-words text-[#000000] dark:text-white">
          {value}
        </p>
      </div>
    </div>
  )
}

export function AdminProfile() {
  const { data: session, isPending, refetch } = authClient.useSession()
  const user = session?.user

  const [isEditing, setIsEditing] = useState(false)
  const [name, setName] = useState("")
  const [phone, setPhone] = useState("")
  const [address, setAddress] = useState("")
  const [bio, setBio] = useState("")
  const [photoUrl, setPhotoUrl] = useState("")
  const [photoMode, setPhotoMode] = useState<PhotoMode>("imgbb")
  const [isUploadingPhoto, setIsUploadingPhoto] = useState(false)
  const [isSaving, setIsSaving] = useState(false)
  const [errorMessage, setErrorMessage] = useState<string | null>(null)

  useEffect(() => {
    if (!isEditing) return

    const previousOverflow = document.body.style.overflow
    document.body.style.overflow = "hidden"

    return () => {
      document.body.style.overflow = previousOverflow
    }
  }, [isEditing])

  if (isPending) {
    return (
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <div className="space-y-6 lg:col-span-8">
          <div className="h-72 animate-pulse rounded-3xl border border-[#d9d9d9] bg-white dark:border-white/15 dark:bg-[#1e1e1e]" />
          <div className="h-64 animate-pulse rounded-3xl border border-[#d9d9d9] bg-white dark:border-white/15 dark:bg-[#1e1e1e]" />
        </div>
        <div className="h-80 animate-pulse rounded-3xl border border-[#d9d9d9] bg-white lg:col-span-4 dark:border-white/15 dark:bg-[#1e1e1e]" />
      </div>
    )
  }

  if (!user) {
    return (
      <div className="flex flex-col items-center gap-4 rounded-3xl border border-[#d9d9d9] bg-white p-10 text-center dark:border-white/15 dark:bg-[#1e1e1e]">
        <span className="flex size-12 items-center justify-center rounded-2xl bg-[#b7555a]/10 text-[#b7555a]">
          <ShieldCheck className="size-6" aria-hidden="true" />
        </span>
        <div className="space-y-1">
          <p className="text-base font-semibold text-[#000000] dark:text-white">
            Sign in to view your admin profile
          </p>
          <p className="text-sm text-[#979797]">
            Admin details are only available to a signed-in administrator.
          </p>
        </div>
        <Link
          href="/login"
          className={cn(
            buttonVariants({ size: "lg" }),
            "h-10 rounded-full bg-[#b7555a] px-5 text-sm font-semibold text-white hover:bg-[#b7555a]/90"
          )}
        >
          Go to login
        </Link>
      </div>
    )
  }

  const displayName = user.name?.trim() || "Administrator"
  const displayImage = user.image?.trim() || ""
  const hasDisplayImage = Boolean(displayImage && isValidHttpUrl(displayImage))
  const initials = getInitials(displayName)

  const displayPhone = user.phone?.trim() || ""
  const displayAddress = user.address?.trim() || ""
  const displayBio = user.bio?.trim() || ""

  const checklist = [
    { label: "Profile photo", done: hasDisplayImage },
    { label: "Contact number", done: Boolean(displayPhone) },
    { label: "Location", done: Boolean(displayAddress) },
    { label: "Short bio", done: Boolean(displayBio) },
  ]
  const completedCount = checklist.filter((item) => item.done).length
  const completionPercent = Math.round(
    (completedCount / checklist.length) * 100
  )

  const trimmedPhoto = photoUrl.trim()
  const hasValidPreview = Boolean(trimmedPhoto && isValidHttpUrl(trimmedPhoto))

  function openEditProfile() {
    if (!user) return

    setName(user.name ?? "")
    setPhone(user.phone ?? "")
    setAddress(user.address ?? "")
    setBio(user.bio ?? "")
    setPhotoUrl(user.image ?? "")
    setPhotoMode("imgbb")
    setErrorMessage(null)
    setIsEditing(true)
  }

  async function handlePhotoUpload(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0]
    if (!file) return

    setErrorMessage(null)
    setIsUploadingPhoto(true)

    try {
      const formData = new FormData()
      formData.append("image", file)

      const response = await fetch("/api/upload/imgbb", {
        method: "POST",
        body: formData,
      })
      const payload = (await response.json()) as ImgbbUploadResponse

      if (!response.ok || !payload.url) {
        const msg =
          payload.error ||
          "Could not upload photo to ImgBB. Try pasting a direct image URL."
        setErrorMessage(msg)
        toast.error("Photo upload failed", msg)
        return
      }

      setPhotoUrl(payload.url)
      toast.success("Photo uploaded", "Your profile photo is ready.")
    } catch {
      const msg =
        "Network error while uploading to ImgBB. Try a direct image URL instead."
      setErrorMessage(msg)
      toast.error("Photo upload failed", msg)
    } finally {
      setIsUploadingPhoto(false)
      event.target.value = ""
    }
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setErrorMessage(null)

    const trimmedName = name.trim()
    const trimmedPhone = phone.trim()
    const trimmedAddress = address.trim()
    const trimmedBio = bio.trim()

    if (!trimmedName) {
      const msg = "Please enter your full name."
      setErrorMessage(msg)
      toast.error("Missing name", msg)
      return
    }

    if (trimmedPhoto && !isValidHttpUrl(trimmedPhoto)) {
      const msg = "Please upload a photo via ImgBB or paste a valid image URL."
      setErrorMessage(msg)
      toast.error("Invalid photo", msg)
      return
    }

    if (trimmedPhone && !/^[+()\d\s-]{6,20}$/.test(trimmedPhone)) {
      const msg = "Please enter a valid phone number."
      setErrorMessage(msg)
      toast.error("Invalid phone number", msg)
      return
    }

    if (trimmedBio.length > 500) {
      const msg = "Your bio must be 500 characters or fewer."
      setErrorMessage(msg)
      toast.error("Bio is too long", msg)
      return
    }

    setIsSaving(true)
    try {
      const { error } = await authClient.updateUser({
        name: trimmedName,
        image: trimmedPhoto || null,
        phone: trimmedPhone || null,
        address: trimmedAddress || null,
        bio: trimmedBio || null,
      })

      if (error) {
        const msg =
          error.message || "Unable to update your profile. Please try again."
        setErrorMessage(msg)
        toast.error("Profile update failed", msg)
        return
      }

      await refetch()
      setIsEditing(false)
      toast.success(
        "Profile updated",
        "Your administrator profile has been saved successfully."
      )
    } catch {
      const msg =
        "Unable to update your profile right now. Please check your connection and try again."
      setErrorMessage(msg)
      toast.error("Profile update failed", msg)
    } finally {
      setIsSaving(false)
    }
  }

  return (
    <>
      <div className="grid grid-cols-1 items-start gap-6 lg:grid-cols-12">
        {/* Main profile column */}
        <div className="space-y-6 lg:col-span-8">
          {/* Identity card */}
          <section
            className={cn(CARD_CLASS, "overflow-hidden")}
            aria-labelledby="admin-identity-heading"
          >
            <div className="relative h-24 overflow-hidden bg-gradient-to-r from-[#b7555a]/25 via-[#ffb700]/20 to-transparent">
              <div
                aria-hidden="true"
                className="absolute -top-10 right-8 size-32 rounded-full bg-[#ffb700]/20 blur-2xl"
              />
              <div
                aria-hidden="true"
                className="absolute -bottom-12 left-1/3 size-36 rounded-full bg-[#b7555a]/15 blur-2xl"
              />
            </div>

            <div className="space-y-6 px-5 pb-6 sm:px-6">
              <div className="-mt-10 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
                <div className="flex min-w-0 items-end gap-4">
                  <Avatar className="size-20 shrink-0 ring-4 ring-white dark:ring-[#1e1e1e]">
                    {hasDisplayImage && (
                      <AvatarImage
                        src={displayImage}
                        alt={displayName}
                        className="rounded-full"
                      />
                    )}
                    <AvatarFallback className="rounded-full bg-[#b7555a] text-xl font-semibold text-white">
                      {initials}
                    </AvatarFallback>
                  </Avatar>

                  <div className="min-w-0 pb-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <h2
                        id="admin-identity-heading"
                        className="truncate text-xl font-bold text-[#000000] dark:text-white"
                      >
                        {displayName}
                      </h2>
                      <span className="inline-flex items-center gap-1 rounded-full border border-[#b7555a]/30 bg-[#b7555a]/10 px-2.5 py-0.5 text-[11px] font-semibold text-[#b7555a] dark:text-[#ff9aa0]">
                        <BadgeCheck className="size-3" aria-hidden="true" />
                        Administrator
                      </span>
                    </div>
                    <p className="mt-1 truncate text-sm text-[#979797]">
                      {user.email}
                    </p>
                  </div>
                </div>

                <Button
                  type="button"
                  onClick={openEditProfile}
                  className="h-10 shrink-0 rounded-full bg-[#b7555a] px-4 text-sm font-semibold text-white shadow-md shadow-[#b7555a]/25 hover:bg-[#b7555a]/90"
                >
                  <Pencil className="size-4" aria-hidden="true" />
                  Edit Profile
                </Button>
              </div>

              <p className="max-w-2xl text-sm leading-relaxed text-[#000000]/80 dark:text-white/80">
                {displayBio ||
                  "Add a short bio so the rest of the team knows who is behind this admin account and what you look after."}
              </p>

              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <InfoRow icon={Mail} label="Email" value={user.email} />
                <InfoRow
                  icon={Phone}
                  label="Phone"
                  value={formatOptional(displayPhone)}
                />
                <InfoRow
                  icon={MapPin}
                  label="Location"
                  value={formatOptional(displayAddress)}
                />
                <InfoRow
                  icon={KeyRound}
                  label="Access level"
                  value="Full platform access"
                />
              </div>
            </div>
          </section>

          {/* Permissions */}
          <section
            className={cn(CARD_CLASS, "space-y-5 p-6")}
            aria-labelledby="admin-permissions-heading"
          >
            <div className="flex items-start gap-3 border-b border-[#d9d9d9]/70 pb-4 dark:border-white/10">
              <span className="flex size-9 shrink-0 items-center justify-center rounded-xl bg-[#b7555a]/10 text-[#b7555a]">
                <ShieldCheck className="size-4" aria-hidden="true" />
              </span>
              <div className="space-y-1">
                <h2
                  id="admin-permissions-heading"
                  className="text-base font-semibold text-[#000000] dark:text-white"
                >
                  What you can manage
                </h2>
                <p className="text-xs text-[#979797]">
                  Your account has elevated access across the whole rental
                  marketplace.
                </p>
              </div>
            </div>

            <ul className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              {adminPermissions.map((permission) => (
                <li
                  key={permission.title}
                  className="flex items-start gap-3 rounded-2xl border border-[#d9d9d9]/80 bg-[#fafafa] p-3.5 dark:border-white/10 dark:bg-[#0d0d0d]"
                >
                  <span className="flex size-9 shrink-0 items-center justify-center rounded-xl bg-[#ffb700]/20 text-[#8a6200] dark:text-[#ffb700]">
                    <permission.icon className="size-4" aria-hidden="true" />
                  </span>
                  <div className="min-w-0">
                    <p className="text-sm font-semibold text-[#000000] dark:text-white">
                      {permission.title}
                    </p>
                    <p className="mt-0.5 text-xs leading-relaxed text-[#979797]">
                      {permission.description}
                    </p>
                  </div>
                </li>
              ))}
            </ul>
          </section>

          {/* Admin workspace shortcuts */}
          <section
            className={cn(CARD_CLASS, "space-y-4 p-6")}
            aria-labelledby="admin-workspace-heading"
          >
            <div className="space-y-1 border-b border-[#d9d9d9]/70 pb-4 dark:border-white/10">
              <h2
                id="admin-workspace-heading"
                className="text-base font-semibold text-[#000000] dark:text-white"
              >
                Jump back into the workspace
              </h2>
              <p className="text-xs text-[#979797]">
                The tools you reach for most often as an administrator.
              </p>
            </div>

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
              {adminLinks.map((link) => (
                <Link
                  key={link.href}
                  href={link.href}
                  className="group flex flex-col gap-3 rounded-2xl border border-[#d9d9d9]/80 bg-white p-4 transition-colors hover:border-[#b7555a]/50 hover:bg-[#b7555a]/5 dark:border-white/10 dark:bg-[#0d0d0d] dark:hover:border-[#b7555a]/40"
                >
                  <div className="flex items-start justify-between gap-2">
                    <span className="flex size-9 items-center justify-center rounded-xl bg-[#b7555a]/10 text-[#b7555a]">
                      <link.icon className="size-4" aria-hidden="true" />
                    </span>
                    <ArrowUpRight
                      className="size-4 text-[#979797] transition-colors group-hover:text-[#b7555a]"
                      aria-hidden="true"
                    />
                  </div>
                  <div className="space-y-0.5">
                    <p className="text-sm font-semibold text-[#000000] dark:text-white">
                      {link.label}
                    </p>
                    <p className="text-xs leading-relaxed text-[#979797]">
                      {link.description}
                    </p>
                  </div>
                </Link>
              ))}
            </div>
          </section>
        </div>

        {/* Sidebar column */}
        <div className="space-y-6 lg:sticky lg:top-6 lg:col-span-4">
          {/* Profile completion */}
          <section
            className={cn(CARD_CLASS, "space-y-4 p-6")}
            aria-labelledby="admin-completion-heading"
          >
            <div className="flex items-center justify-between gap-2">
              <h2
                id="admin-completion-heading"
                className="text-base font-semibold text-[#000000] dark:text-white"
              >
                Profile completion
              </h2>
              <span className="text-sm font-bold text-[#b7555a]">
                {completionPercent}%
              </span>
            </div>

            <div
              role="progressbar"
              aria-label="Profile completion"
              aria-valuemin={0}
              aria-valuemax={100}
              aria-valuenow={completionPercent}
              className="h-2 w-full overflow-hidden rounded-full bg-[#d9d9d9]/60 dark:bg-white/10"
            >
              <div
                className="h-full rounded-full bg-[#b7555a] transition-all"
                style={{ width: `${completionPercent}%` }}
              />
            </div>

            <ul className="space-y-2.5">
              {checklist.map((item) => (
                <li
                  key={item.label}
                  className="flex items-center justify-between gap-3 text-sm"
                >
                  <span className="text-[#000000]/80 dark:text-white/80">
                    {item.label}
                  </span>
                  {item.done ? (
                    <CheckCircle2
                      className="size-4 text-emerald-600 dark:text-emerald-400"
                      aria-label="Complete"
                    />
                  ) : (
                    <span
                      className="size-4 rounded-full border border-[#d9d9d9] dark:border-white/20"
                      aria-label="Incomplete"
                    />
                  )}
                </li>
              ))}
            </ul>

            {completedCount < checklist.length && (
              <Button
                type="button"
                variant="outline"
                onClick={openEditProfile}
                className="h-9 w-full rounded-full border-[#d9d9d9] text-xs font-semibold text-[#000000] hover:border-[#b7555a] hover:text-[#b7555a] dark:border-white/15 dark:text-white"
              >
                <Pencil className="size-3.5" aria-hidden="true" />
                Complete your profile
              </Button>
            )}
          </section>

          {/* Account & security */}
          <section
            className={cn(CARD_CLASS, "space-y-4 p-6")}
            aria-labelledby="admin-account-heading"
          >
            <h2
              id="admin-account-heading"
              className="text-base font-semibold text-[#000000] dark:text-white"
            >
              Account & security
            </h2>

            <dl className="space-y-3 text-sm">
              <div className="flex items-center justify-between gap-3">
                <dt className="inline-flex items-center gap-2 text-[#979797]">
                  <ShieldCheck className="size-4" aria-hidden="true" />
                  Role
                </dt>
                <dd className="font-semibold text-[#000000] capitalize dark:text-white">
                  {user.role ?? "admin"}
                </dd>
              </div>

              <div className="flex items-center justify-between gap-3">
                <dt className="inline-flex items-center gap-2 text-[#979797]">
                  <Mail className="size-4" aria-hidden="true" />
                  Email status
                </dt>
                <dd
                  className={cn(
                    "font-semibold",
                    user.emailVerified
                      ? "text-emerald-700 dark:text-emerald-400"
                      : "text-[#b7555a]"
                  )}
                >
                  {user.emailVerified ? "Verified" : "Not verified"}
                </dd>
              </div>

              <div className="flex items-center justify-between gap-3">
                <dt className="inline-flex items-center gap-2 text-[#979797]">
                  <CalendarDays className="size-4" aria-hidden="true" />
                  Member since
                </dt>
                <dd className="text-right font-semibold text-[#000000] dark:text-white">
                  {formatDate(user.createdAt)}
                </dd>
              </div>

              <div className="flex items-center justify-between gap-3">
                <dt className="inline-flex items-center gap-2 text-[#979797]">
                  <User className="size-4" aria-hidden="true" />
                  Account ID
                </dt>
                <dd
                  title={user.id}
                  className="max-w-[9rem] truncate font-mono text-xs font-medium text-[#000000] dark:text-white"
                >
                  {user.id}
                </dd>
              </div>
            </dl>

            <Button
              type="button"
              variant="outline"
              onClick={openEditProfile}
              className="h-10 w-full rounded-full border-[#d9d9d9] text-sm font-medium text-[#000000] hover:border-[#b7555a] hover:text-[#b7555a] dark:border-white/15 dark:text-white"
            >
              <Pencil className="size-4" aria-hidden="true" />
              Update profile
            </Button>
          </section>

          {/* Security reminder */}
          <section className="space-y-3 rounded-3xl border border-[#ffb700]/40 bg-[#ffb700]/10 p-6 dark:border-[#ffb700]/25 dark:bg-[#ffb700]/10">
            <span className="flex size-9 items-center justify-center rounded-xl bg-[#ffb700]/25 text-[#8a6200] dark:text-[#ffb700]">
              <KeyRound className="size-4" aria-hidden="true" />
            </span>
            <div className="space-y-1">
              <h2 className="text-sm font-semibold text-[#000000] dark:text-white">
                Elevated access
              </h2>
              <p className="text-xs leading-relaxed text-[#000000]/70 dark:text-white/70">
                Role and status changes affect the entire marketplace. Review
                each action carefully before you confirm it.
              </p>
            </div>
          </section>
        </div>
      </div>

      {/* Update profile modal */}
      {isEditing && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="update-admin-profile-title"
          className="fixed inset-0 z-50 flex items-start justify-center overflow-y-auto bg-black/50 p-4 backdrop-blur-xs"
        >
          <div className="my-4 w-full max-w-2xl rounded-3xl border border-[#d9d9d9] bg-white p-5 shadow-xl sm:p-6 dark:border-white/15 dark:bg-[#1e1e1e]">
            <div className="flex items-start justify-between gap-4 border-b border-[#d9d9d9]/70 pb-4 dark:border-white/10">
              <div className="space-y-1">
                <span className="inline-flex items-center gap-2 text-xs font-semibold tracking-wider text-[#b7555a] uppercase">
                  <span
                    aria-hidden="true"
                    className="size-2 rounded-full bg-[#ffb700]"
                  />
                  Admin Account
                </span>
                <h2
                  id="update-admin-profile-title"
                  className="text-lg font-bold text-[#000000] dark:text-white"
                >
                  Update profile
                </h2>
                <p className="text-xs text-[#979797]">
                  Keep your admin contact details and bio up to date.
                </p>
              </div>

              <button
                type="button"
                onClick={() => setIsEditing(false)}
                aria-label="Close update profile form"
                className="rounded-lg p-1.5 text-[#979797] hover:bg-[#d9d9d9]/40 hover:text-[#000000] dark:hover:bg-white/10 dark:hover:text-white"
              >
                <X className="size-4" aria-hidden="true" />
              </button>
            </div>

            <form onSubmit={handleSubmit} noValidate className="mt-5 space-y-5">
              {errorMessage && (
                <div
                  role="alert"
                  className="flex items-start gap-2.5 rounded-2xl border border-[#ff00001a] bg-[#ff3c002b]/35 px-4 py-3 text-sm text-[#b7555a] dark:border-[#b7555a]/30 dark:bg-[#b7555a]/15 dark:text-[#ff9aa0]"
                >
                  <AlertCircle
                    className="mt-0.5 size-4 shrink-0"
                    aria-hidden="true"
                  />
                  <span>{errorMessage}</span>
                </div>
              )}

              {/* Photo */}
              <div className="space-y-2">
                <div className="flex items-center justify-between gap-2">
                  <label className="block text-sm font-medium text-[#000000] dark:text-white">
                    Profile photo
                  </label>

                  <div className="inline-flex rounded-lg border border-[#d9d9d9] p-0.5 text-xs dark:border-white/15">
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
                      ImgBB
                    </button>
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
                      Link
                    </button>
                  </div>
                </div>

                <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
                  <Avatar className="size-16 shrink-0 ring-1 ring-[#d9d9d9] dark:ring-white/15">
                    {hasValidPreview && (
                      <AvatarImage
                        src={trimmedPhoto}
                        alt="Profile preview"
                        className="rounded-full"
                      />
                    )}
                    <AvatarFallback className="bg-[#b7555a]/15 text-sm font-semibold text-[#b7555a]">
                      {getInitials(name || displayName)}
                    </AvatarFallback>
                  </Avatar>

                  {photoMode === "imgbb" ? (
                    <label
                      htmlFor="admin-profile-photo-file"
                      className={cn(
                        "flex h-11 w-full cursor-pointer items-center justify-center gap-2 rounded-xl border border-dashed border-[#d9d9d9] bg-white px-3 text-xs font-medium text-[#000000] transition-colors hover:border-[#b7555a] hover:text-[#b7555a] dark:border-white/20 dark:bg-[#0d0d0d] dark:text-white",
                        (isUploadingPhoto || isSaving) &&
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
                              ? "Uploaded! Click to replace photo"
                              : "Choose a photo to upload"}
                          </span>
                        </>
                      )}
                      <input
                        id="admin-profile-photo-file"
                        type="file"
                        accept="image/*"
                        onChange={handlePhotoUpload}
                        disabled={isUploadingPhoto || isSaving}
                        className="sr-only"
                      />
                    </label>
                  ) : (
                    <div className="relative w-full">
                      <ImageIcon
                        className="pointer-events-none absolute top-1/2 left-3.5 size-4 -translate-y-1/2 text-[#979797]"
                        aria-hidden="true"
                      />
                      <input
                        id="admin-profile-photo-url"
                        type="url"
                        value={photoUrl}
                        onChange={(e) => setPhotoUrl(e.target.value)}
                        placeholder="https://example.com/photo.jpg"
                        disabled={isSaving || isUploadingPhoto}
                        className={cn(inputClass, "pl-10")}
                      />
                    </div>
                  )}
                </div>
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                {/* Name */}
                <div className="space-y-1.5 sm:col-span-2">
                  <label
                    htmlFor="admin-profile-name"
                    className="block text-sm font-medium text-[#000000] dark:text-white"
                  >
                    Full name
                  </label>
                  <input
                    id="admin-profile-name"
                    type="text"
                    autoComplete="name"
                    required
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="Alex Morgan"
                    disabled={isSaving}
                    className={inputClass}
                  />
                </div>

                {/* Phone */}
                <div className="space-y-1.5">
                  <label
                    htmlFor="admin-profile-phone"
                    className="block text-sm font-medium text-[#000000] dark:text-white"
                  >
                    Phone
                  </label>
                  <input
                    id="admin-profile-phone"
                    type="tel"
                    autoComplete="tel"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="+1 (555) 123-4567"
                    disabled={isSaving}
                    className={inputClass}
                  />
                </div>

                {/* Location */}
                <div className="space-y-1.5">
                  <label
                    htmlFor="admin-profile-address"
                    className="block text-sm font-medium text-[#000000] dark:text-white"
                  >
                    Location
                  </label>
                  <input
                    id="admin-profile-address"
                    type="text"
                    autoComplete="street-address"
                    value={address}
                    onChange={(e) => setAddress(e.target.value)}
                    placeholder="Dhaka — Uttara Sector 7"
                    disabled={isSaving}
                    className={inputClass}
                  />
                </div>

                {/* Email (read-only) */}
                <div className="space-y-1.5 sm:col-span-2">
                  <label
                    htmlFor="admin-profile-email"
                    className="block text-sm font-medium text-[#000000] dark:text-white"
                  >
                    Email
                  </label>
                  <input
                    id="admin-profile-email"
                    type="email"
                    value={user.email}
                    disabled
                    readOnly
                    className={inputClass}
                  />
                  <p className="text-[11px] text-[#979797]">
                    Email changes require account verification and are not
                    available here.
                  </p>
                </div>

                {/* Bio */}
                <div className="space-y-1.5 sm:col-span-2">
                  <div className="flex items-center justify-between gap-2">
                    <label
                      htmlFor="admin-profile-bio"
                      className="block text-sm font-medium text-[#000000] dark:text-white"
                    >
                      Bio
                    </label>
                    <span className="text-[11px] text-[#979797]">
                      {bio.length}/500
                    </span>
                  </div>
                  <textarea
                    id="admin-profile-bio"
                    rows={4}
                    maxLength={500}
                    value={bio}
                    onChange={(e) => setBio(e.target.value)}
                    placeholder="Share what you look after on the platform..."
                    disabled={isSaving}
                    className="w-full rounded-xl border border-[#d9d9d9] bg-white p-3.5 text-sm text-[#000000] transition-colors outline-none placeholder:text-[#979797] focus:border-[#b7555a] focus:ring-3 focus:ring-[#b7555a]/15 disabled:opacity-60 dark:border-white/15 dark:bg-[#0d0d0d] dark:text-white"
                  />
                </div>
              </div>

              <div className="flex flex-col gap-2.5 border-t border-[#d9d9d9]/70 pt-4 sm:flex-row sm:justify-end dark:border-white/10">
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => setIsEditing(false)}
                  disabled={isSaving || isUploadingPhoto}
                  className="h-10 rounded-full border-[#d9d9d9] px-5 text-sm font-medium text-[#000000] hover:bg-[#d9d9d9]/30 dark:border-white/15 dark:text-white"
                >
                  Cancel
                </Button>
                <Button
                  type="submit"
                  disabled={isSaving || isUploadingPhoto}
                  className="h-10 rounded-full bg-[#b7555a] px-5 text-sm font-semibold text-white shadow-md shadow-[#b7555a]/25 hover:bg-[#b7555a]/90"
                >
                  {isSaving ? (
                    <>
                      <Loader2
                        className="size-4 animate-spin"
                        aria-hidden="true"
                      />
                      Saving changes...
                    </>
                  ) : (
                    <>
                      <Save className="size-4" aria-hidden="true" />
                      Save Changes
                    </>
                  )}
                </Button>
              </div>
            </form>
          </div>
        </div>
      )}
    </>
  )
}
