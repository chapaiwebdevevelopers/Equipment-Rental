"use client"

import {
  useEffect,
  useRef,
  useState,
  type ChangeEvent,
  type FormEvent,
} from "react"
import {
  AlertCircle,
  Building2,
  FileText,
  Globe,
  Image as ImageIcon,
  Link2,
  Loader2,
  Mail,
  MapPin,
  Phone,
  RotateCcw,
  Save,
  ShieldCheck,
  Upload,
  User,
} from "lucide-react"

import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { Button } from "@/components/ui/button"
import { authClient } from "@/lib/auth-client"
import { isValidHttpUrl } from "@/lib/auth/validation"
import { toast } from "@/lib/toast"
import { cn } from "@/lib/utils"
import type { ImgbbUploadResponse, OwnerProfile, PhotoMode } from "@/type"
import { redirect } from "next/navigation"

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

const EMPTY_PROFILE: OwnerProfile = {
  name: "",
  email: "",
  image: "",
  phoneNumber: "",
  address: "",
  companyName: "",
  companyEmail: "",
  companyPhone: "",
  companyWebsite: "",
  companyAddress: "",
  companyDescription: "",
}

const INPUT_CLASS =
  "h-11 w-full rounded-xl border border-[#d9d9d9] bg-white pr-4 pl-10 text-sm text-[#000000] transition-colors outline-none placeholder:text-[#979797] focus:border-[#b7555a] focus:ring-3 focus:ring-[#b7555a]/15 disabled:opacity-60 dark:border-white/15 dark:bg-[#0d0d0d] dark:text-white"

const CARD_CLASS =
  "space-y-5 rounded-3xl border border-[#d9d9d9] bg-white p-6 shadow-xs dark:border-white/15 dark:bg-[#1e1e1e]"

export function OwnerProfileForm() {
  const { data: session, isPending, refetch } = authClient.useSession()
  const hydratedUserIdRef = useRef<string | null>(null)

  const [profile, setProfile] = useState<OwnerProfile>(EMPTY_PROFILE)
  const [imageMode, setImageMode] = useState<PhotoMode>("imgbb")
  const [isUploadingImage, setIsUploadingImage] = useState(false)
  const [errorMessage, setErrorMessage] = useState<string | null>(null)
  const [isSubmitting, setIsSubmitting] = useState(false)

  const user = session?.user

  useEffect(() => {
    if (!user?.id || hydratedUserIdRef.current === user.id) return

    hydratedUserIdRef.current = user.id
    Promise.resolve().then(() => {
      setProfile({
        name: user.name ?? "",
        email: user.email ?? "",
        image: user.image ?? "",
        phoneNumber: user.phoneNumber ?? "",
        address: user.address ?? "",
        companyName: user.companyName ?? "",
        companyEmail: user.companyEmail ?? "",
        companyPhone: user.companyPhone ?? "",
        companyWebsite: user.companyWebsite ?? "",
        companyAddress: user.companyAddress ?? "",
        companyDescription: user.companyDescription ?? "",
      })
    })
  }, [user])

  const trimmedImageUrl = profile.image.trim()
  const hasValidPreview = Boolean(
    trimmedImageUrl && isValidHttpUrl(trimmedImageUrl)
  )

  const avatarInitials = profile.name.trim()
    ? profile.name
        .trim()
        .split(/\s+/)
        .slice(0, 2)
        .map((part) => part[0]?.toUpperCase() ?? "")
        .join("")
    : "OW"

  function updateField<K extends keyof OwnerProfile>(
    field: K,
    value: OwnerProfile[K]
  ) {
    setProfile((prev) => ({ ...prev, [field]: value }))
  }

  function handleReset() {
    if (!user) return

    setErrorMessage(null)
    setProfile({
      name: user.name ?? "",
      email: user.email ?? "",
      image: user.image ?? "",
      phoneNumber: user.phoneNumber ?? "",
      address: user.address ?? "",
      companyName: user.companyName ?? "",
      companyEmail: user.companyEmail ?? "",
      companyPhone: user.companyPhone ?? "",
      companyWebsite: user.companyWebsite ?? "",
      companyAddress: user.companyAddress ?? "",
      companyDescription: user.companyDescription ?? "",
    })
    toast.info("Changes discarded", "Your profile has been reset.")
  }

  async function handleImgbbUpload(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0]
    if (!file) return

    setErrorMessage(null)
    setIsUploadingImage(true)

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
          "Could not upload image to ImgBB. Try pasting a direct image URL."
        setErrorMessage(msg)
        toast.error("Image upload failed", msg)
        return
      }

      updateField("image", payload.url)
      toast.success("Profile image uploaded", "Your photo is ready.")
    } catch {
      const msg =
        "Network error while uploading to ImgBB. Try pasting a direct image URL."
      setErrorMessage(msg)
      toast.error("Image upload failed", msg)
    } finally {
      setIsUploadingImage(false)
      event.target.value = ""
    }
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setErrorMessage(null)

    const trimmedName = profile.name.trim()
    const trimmedEmail = profile.email.trim()
    const trimmedPhoneNumber = profile.phoneNumber.trim()
    const trimmedAddress = profile.address.trim()
    const trimmedCompanyName = profile.companyName.trim()
    const trimmedCompanyEmail = profile.companyEmail.trim()
    const trimmedCompanyPhone = profile.companyPhone.trim()
    const trimmedCompanyWebsite = profile.companyWebsite.trim()
    const trimmedCompanyAddress = profile.companyAddress.trim()
    const trimmedCompanyDescription = profile.companyDescription.trim()

    if (!trimmedName) {
      const msg = "Please enter your full name."
      setErrorMessage(msg)
      toast.error("Missing name", msg)
      return
    }

    if (!trimmedEmail || !EMAIL_PATTERN.test(trimmedEmail)) {
      const msg = "Please enter a valid email address."
      setErrorMessage(msg)
      toast.error("Invalid email", msg)
      return
    }

    if (trimmedImageUrl && !isValidHttpUrl(trimmedImageUrl)) {
      const msg =
        "Profile image must be a valid URL starting with http:// or https://."
      setErrorMessage(msg)
      toast.error("Invalid profile image", msg)
      return
    }

    if (trimmedCompanyEmail && !EMAIL_PATTERN.test(trimmedCompanyEmail)) {
      const msg = "Please enter a valid company email address."
      setErrorMessage(msg)
      toast.error("Invalid company email", msg)
      return
    }

    if (trimmedCompanyWebsite && !isValidHttpUrl(trimmedCompanyWebsite)) {
      const msg =
        "Company website must be a valid URL starting with http:// or https://."
      setErrorMessage(msg)
      toast.error("Invalid company website", msg)
      return
    }

    const originalEmail = user?.email ?? ""
    const emailChanged = trimmedEmail !== originalEmail

    setIsSubmitting(true)
    try {
      const { error } = await authClient.updateUser({
        name: trimmedName,
        image: trimmedImageUrl || null,
        phoneNumber: trimmedPhoneNumber,
        address: trimmedAddress,
        companyName: trimmedCompanyName,
        companyEmail: trimmedCompanyEmail,
        companyPhone: trimmedCompanyPhone,
        companyWebsite: trimmedCompanyWebsite,
        companyAddress: trimmedCompanyAddress,
        companyDescription: trimmedCompanyDescription,
      })

      if (error) {
        const msg = error.message || "Unable to update your profile right now."
        setErrorMessage(msg)
        toast.error("Update failed", msg)
        return
      }

      let emailUpdateFailed = false
      if (emailChanged) {
        const { error: emailError } = await authClient.changeEmail({
          newEmail: trimmedEmail,
        })

        if (emailError) {
          emailUpdateFailed = true
          const msg = emailError.message
            ? `Your profile was saved, but the email could not be updated: ${emailError.message}`
            : "Your profile was saved, but the email could not be updated."
          setErrorMessage(msg)
          toast.error("Profile saved, email not updated", msg)
          updateField("email", originalEmail)
        }
      }

      await refetch()

      if (!emailUpdateFailed) {
        toast.success(
          "Profile updated!",
          "Your profile and company information have been saved."
        )
      }
    } catch (error) {
      console.error("Profile update failed:", error)
      const msg = "Unable to update your profile right now. Please try again."
      setErrorMessage(msg)
      toast.error("Update failed", msg)
    } finally {
      setIsSubmitting(false)
    }
  }

  if (isPending) {
    return (
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <div className="space-y-6 lg:col-span-8">
          <div className="h-72 animate-pulse rounded-3xl border border-[#d9d9d9] bg-white dark:border-white/15 dark:bg-[#1e1e1e]" />
          <div className="h-96 animate-pulse rounded-3xl border border-[#d9d9d9] bg-white dark:border-white/15 dark:bg-[#1e1e1e]" />
        </div>
        <div className="h-80 animate-pulse rounded-3xl border border-[#d9d9d9] bg-white lg:sticky lg:top-6 lg:col-span-4 dark:border-white/15 dark:bg-[#1e1e1e]" />
      </div>
    )
  }

  if (!user) {
    redirect("/login")
  }

  return (
    <form onSubmit={handleSubmit} noValidate className="space-y-6">
      {errorMessage && (
        <div
          role="alert"
          className="flex items-start gap-2.5 rounded-2xl border border-[#ff00001a] bg-[#ff3c002b]/35 px-4 py-3 text-sm text-[#b7555a] dark:border-[#b7555a]/30 dark:bg-[#b7555a]/15 dark:text-[#ff9aa0]"
        >
          <AlertCircle className="mt-0.5 size-4 shrink-0" aria-hidden="true" />
          <span>{errorMessage}</span>
        </div>
      )}

      <div className="grid grid-cols-1 items-start gap-6 lg:grid-cols-12">
        {/* Left main form column */}
        <div className="space-y-6 lg:col-span-8">
          {/* Personal / Profile information */}
          <div className={CARD_CLASS}>
            <div className="flex items-start gap-3 border-b border-[#d9d9d9]/70 pb-4 dark:border-white/10">
              <span className="flex size-9 shrink-0 items-center justify-center rounded-xl bg-[#b7555a]/10 text-[#b7555a]">
                <User className="size-4" aria-hidden="true" />
              </span>
              <div className="space-y-1">
                <h2 className="text-base font-semibold text-[#000000] dark:text-white">
                  Profile Information
                </h2>
                <p className="text-xs text-[#979797]">
                  Keep your personal details and contact information up to date.
                </p>
              </div>
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              {/* Name */}
              <div className="space-y-1.5">
                <label
                  htmlFor="profile-name"
                  className="block text-sm font-medium text-[#000000] dark:text-white"
                >
                  Full Name
                </label>
                <div className="relative">
                  <User
                    className="pointer-events-none absolute top-1/2 left-3.5 size-4 -translate-y-1/2 text-[#979797]"
                    aria-hidden="true"
                  />
                  <input
                    id="profile-name"
                    name="name"
                    type="text"
                    autoComplete="name"
                    required
                    value={profile.name}
                    onChange={(e) => updateField("name", e.target.value)}
                    placeholder="e.g., Alex Morgan"
                    disabled={isSubmitting}
                    className={INPUT_CLASS}
                  />
                </div>
              </div>

              {/* Email */}
              <div className="space-y-1.5">
                <label
                  htmlFor="profile-email"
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
                    id="profile-email"
                    name="email"
                    type="email"
                    autoComplete="email"
                    required
                    value={profile.email}
                    onChange={(e) => updateField("email", e.target.value)}
                    placeholder="you@example.com"
                    disabled={isSubmitting}
                    className={INPUT_CLASS}
                  />
                </div>
                <p className="text-[11px] text-[#979797]">
                  Used to sign in to your account.
                </p>
              </div>

              {/* Phone number */}
              <div className="space-y-1.5">
                <label
                  htmlFor="profile-phone"
                  className="block text-sm font-medium text-[#000000] dark:text-white"
                >
                  Phone Number
                </label>
                <div className="relative">
                  <Phone
                    className="pointer-events-none absolute top-1/2 left-3.5 size-4 -translate-y-1/2 text-[#979797]"
                    aria-hidden="true"
                  />
                  <input
                    id="profile-phone"
                    name="phoneNumber"
                    type="tel"
                    autoComplete="tel"
                    value={profile.phoneNumber}
                    onChange={(e) => updateField("phoneNumber", e.target.value)}
                    placeholder="+880 1712-345678"
                    disabled={isSubmitting}
                    className={INPUT_CLASS}
                  />
                </div>
              </div>

              {/* Address */}
              <div className="space-y-1.5 sm:col-span-2">
                <label
                  htmlFor="profile-address"
                  className="block text-sm font-medium text-[#000000] dark:text-white"
                >
                  Address
                </label>
                <div className="relative">
                  <MapPin
                    className="pointer-events-none absolute top-3.5 left-3.5 size-4 text-[#979797] sm:top-1/2 sm:-translate-y-1/2"
                    aria-hidden="true"
                  />
                  <textarea
                    id="profile-address"
                    name="address"
                    rows={2}
                    autoComplete="street-address"
                    value={profile.address}
                    onChange={(e) => updateField("address", e.target.value)}
                    placeholder="House, road, area, city, postal code"
                    disabled={isSubmitting}
                    className="w-full rounded-xl border border-[#d9d9d9] bg-white py-3 pr-4 pl-10 text-sm text-[#000000] transition-colors outline-none placeholder:text-[#979797] focus:border-[#b7555a] focus:ring-3 focus:ring-[#b7555a]/15 disabled:opacity-60 dark:border-white/15 dark:bg-[#0d0d0d] dark:text-white"
                  />
                </div>
              </div>

              {/* Profile image */}
              <div className="space-y-3 sm:col-span-2">
                <div className="flex items-center justify-between gap-2">
                  <label
                    htmlFor="profile-image-url"
                    className="block text-sm font-medium text-[#000000] dark:text-white"
                  >
                    Profile Image
                  </label>

                  <div className="inline-flex rounded-lg border border-[#d9d9d9] p-0.5 text-xs dark:border-white/15">
                    <button
                      type="button"
                      onClick={() => setImageMode("imgbb")}
                      className={cn(
                        "inline-flex items-center gap-1 rounded-md px-2.5 py-1 font-medium transition-colors",
                        imageMode === "imgbb"
                          ? "bg-[#b7555a] text-white"
                          : "text-[#979797] hover:text-[#000000] dark:hover:text-white"
                      )}
                    >
                      <Upload className="size-3" aria-hidden="true" />
                      ImgBB
                    </button>
                    <button
                      type="button"
                      onClick={() => setImageMode("link")}
                      className={cn(
                        "inline-flex items-center gap-1 rounded-md px-2.5 py-1 font-medium transition-colors",
                        imageMode === "link"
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
                  <Avatar
                    size="lg"
                    className="size-16 shrink-0 ring-1 ring-[#d9d9d9] dark:ring-white/15"
                  >
                    {hasValidPreview && (
                      <AvatarImage
                        src={trimmedImageUrl}
                        alt={profile.name.trim() || "Profile preview"}
                      />
                    )}
                    <AvatarFallback className="bg-[#b7555a]/15 text-sm font-semibold text-[#b7555a]">
                      {avatarInitials}
                    </AvatarFallback>
                  </Avatar>

                  {imageMode === "imgbb" ? (
                    <label
                      htmlFor="profile-image-file"
                      className={cn(
                        "flex h-11 flex-1 cursor-pointer items-center justify-center gap-2 rounded-xl border border-dashed border-[#d9d9d9] bg-white px-3 text-xs font-medium text-[#000000] transition-colors hover:border-[#b7555a] hover:text-[#b7555a] dark:border-white/20 dark:bg-[#0d0d0d] dark:text-white",
                        (isUploadingImage || isSubmitting) &&
                          "pointer-events-none opacity-60"
                      )}
                    >
                      {isUploadingImage ? (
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
                            {trimmedImageUrl
                              ? "Uploaded! Click to replace photo"
                              : "Choose a profile photo (ImgBB)"}
                          </span>
                        </>
                      )}
                      <input
                        id="profile-image-file"
                        type="file"
                        accept="image/*"
                        onChange={handleImgbbUpload}
                        disabled={isUploadingImage || isSubmitting}
                        className="sr-only"
                      />
                    </label>
                  ) : (
                    <div className="relative flex-1">
                      <ImageIcon
                        className="pointer-events-none absolute top-1/2 left-3.5 size-4 -translate-y-1/2 text-[#979797]"
                        aria-hidden="true"
                      />
                      <input
                        id="profile-image-url"
                        name="image"
                        type="url"
                        value={profile.image}
                        onChange={(e) => updateField("image", e.target.value)}
                        placeholder="https://example.com/photo.jpg"
                        disabled={isSubmitting || isUploadingImage}
                        className={INPUT_CLASS}
                      />
                    </div>
                  )}
                </div>
                <p className="text-[11px] text-[#979797]">
                  Upload an image via ImgBB or paste a direct image URL.
                </p>
              </div>
            </div>
          </div>

          {/* Company information */}
          <div className={CARD_CLASS}>
            <div className="flex items-start gap-3 border-b border-[#d9d9d9]/70 pb-4 dark:border-white/10">
              <span className="flex size-9 shrink-0 items-center justify-center rounded-xl bg-[#b7555a]/10 text-[#b7555a]">
                <Building2 className="size-4" aria-hidden="true" />
              </span>
              <div className="space-y-1">
                <h2 className="text-base font-semibold text-[#000000] dark:text-white">
                  Company Information
                </h2>
                <p className="text-xs text-[#979797]">
                  Add your rental business details so customers know who they
                  are renting from.
                </p>
              </div>
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              {/* Company Name */}
              <div className="space-y-1.5">
                <label
                  htmlFor="company-name"
                  className="block text-sm font-medium text-[#000000] dark:text-white"
                >
                  Company Name
                </label>
                <div className="relative">
                  <Building2
                    className="pointer-events-none absolute top-1/2 left-3.5 size-4 -translate-y-1/2 text-[#979797]"
                    aria-hidden="true"
                  />
                  <input
                    id="company-name"
                    name="companyName"
                    type="text"
                    autoComplete="organization"
                    value={profile.companyName}
                    onChange={(e) => updateField("companyName", e.target.value)}
                    placeholder="e.g., Dhaka Pro Rentals Ltd."
                    disabled={isSubmitting}
                    className={INPUT_CLASS}
                  />
                </div>
              </div>

              {/* Company Website */}
              <div className="space-y-1.5">
                <label
                  htmlFor="company-website"
                  className="block text-sm font-medium text-[#000000] dark:text-white"
                >
                  Company Website
                </label>
                <div className="relative">
                  <Globe
                    className="pointer-events-none absolute top-1/2 left-3.5 size-4 -translate-y-1/2 text-[#979797]"
                    aria-hidden="true"
                  />
                  <input
                    id="company-website"
                    name="companyWebsite"
                    type="url"
                    value={profile.companyWebsite}
                    onChange={(e) =>
                      updateField("companyWebsite", e.target.value)
                    }
                    placeholder="https://yourcompany.com"
                    disabled={isSubmitting}
                    className={INPUT_CLASS}
                  />
                </div>
              </div>

              {/* Company Email */}
              <div className="space-y-1.5">
                <label
                  htmlFor="company-email"
                  className="block text-sm font-medium text-[#000000] dark:text-white"
                >
                  Company Email
                </label>
                <div className="relative">
                  <Mail
                    className="pointer-events-none absolute top-1/2 left-3.5 size-4 -translate-y-1/2 text-[#979797]"
                    aria-hidden="true"
                  />
                  <input
                    id="company-email"
                    name="companyEmail"
                    type="email"
                    value={profile.companyEmail}
                    onChange={(e) =>
                      updateField("companyEmail", e.target.value)
                    }
                    placeholder="contact@yourcompany.com"
                    disabled={isSubmitting}
                    className={INPUT_CLASS}
                  />
                </div>
              </div>

              {/* Company Phone */}
              <div className="space-y-1.5">
                <label
                  htmlFor="company-phone"
                  className="block text-sm font-medium text-[#000000] dark:text-white"
                >
                  Company Phone
                </label>
                <div className="relative">
                  <Phone
                    className="pointer-events-none absolute top-1/2 left-3.5 size-4 -translate-y-1/2 text-[#979797]"
                    aria-hidden="true"
                  />
                  <input
                    id="company-phone"
                    name="companyPhone"
                    type="tel"
                    value={profile.companyPhone}
                    onChange={(e) =>
                      updateField("companyPhone", e.target.value)
                    }
                    placeholder="+880 2-1234-5678"
                    disabled={isSubmitting}
                    className={INPUT_CLASS}
                  />
                </div>
              </div>

              {/* Company Address */}
              <div className="space-y-1.5 sm:col-span-2">
                <label
                  htmlFor="company-address"
                  className="block text-sm font-medium text-[#000000] dark:text-white"
                >
                  Company Address
                </label>
                <div className="relative">
                  <MapPin
                    className="pointer-events-none absolute top-3.5 left-3.5 size-4 text-[#979797] sm:top-1/2 sm:-translate-y-1/2"
                    aria-hidden="true"
                  />
                  <textarea
                    id="company-address"
                    name="companyAddress"
                    rows={2}
                    value={profile.companyAddress}
                    onChange={(e) =>
                      updateField("companyAddress", e.target.value)
                    }
                    placeholder="Company office or warehouse address"
                    disabled={isSubmitting}
                    className="w-full rounded-xl border border-[#d9d9d9] bg-white py-3 pr-4 pl-10 text-sm text-[#000000] transition-colors outline-none placeholder:text-[#979797] focus:border-[#b7555a] focus:ring-3 focus:ring-[#b7555a]/15 disabled:opacity-60 dark:border-white/15 dark:bg-[#0d0d0d] dark:text-white"
                  />
                </div>
              </div>

              {/* Company Description */}
              <div className="space-y-1.5 sm:col-span-2">
                <label
                  htmlFor="company-description"
                  className="block text-sm font-medium text-[#000000] dark:text-white"
                >
                  Company Description
                </label>
                <textarea
                  id="company-description"
                  name="companyDescription"
                  rows={4}
                  value={profile.companyDescription}
                  onChange={(e) =>
                    updateField("companyDescription", e.target.value)
                  }
                  placeholder="Tell customers about your rental business, services, and specialties..."
                  disabled={isSubmitting}
                  className="w-full rounded-xl border border-[#d9d9d9] bg-white p-3.5 text-sm text-[#000000] transition-colors outline-none placeholder:text-[#979797] focus:border-[#b7555a] focus:ring-3 focus:ring-[#b7555a]/15 disabled:opacity-60 dark:border-white/15 dark:bg-[#0d0d0d] dark:text-white"
                />
              </div>
            </div>
          </div>
        </div>

        {/* Right summary column */}
        <div className="space-y-6 lg:sticky lg:top-6 lg:col-span-4">
          <div className={CARD_CLASS}>
            <div className="flex flex-col items-center gap-3 text-center">
              <Avatar
                size="lg"
                className="size-20 ring-2 ring-[#b7555a]/20 ring-offset-2 ring-offset-white dark:ring-offset-[#1e1e1e]"
              >
                {hasValidPreview && (
                  <AvatarImage
                    src={trimmedImageUrl}
                    alt={profile.name.trim() || "Profile preview"}
                  />
                )}
                <AvatarFallback className="bg-[#b7555a]/15 text-lg font-semibold text-[#b7555a]">
                  {avatarInitials}
                </AvatarFallback>
              </Avatar>

              <div className="space-y-1">
                <p className="text-base font-semibold text-[#000000] dark:text-white">
                  {profile.name.trim() || "Owner Name"}
                </p>
                <p className="truncate text-xs text-[#979797]">
                  {profile.email.trim() || "owner@example.com"}
                </p>
                <span className="inline-flex items-center gap-1 rounded-full bg-[#ffb700]/20 px-2.5 py-0.5 text-[11px] font-semibold text-[#000000] dark:text-[#ffb700]">
                  <ShieldCheck className="size-3" aria-hidden="true" />
                  Owner Account
                </span>
              </div>
            </div>

            <div className="space-y-2.5 rounded-2xl border border-[#d9d9d9] bg-[#f5f5f5] p-3.5 text-xs dark:border-white/10 dark:bg-[#0d0d0d]">
              <div className="flex items-start gap-2.5">
                <Building2
                  className="mt-0.5 size-3.5 shrink-0 text-[#b7555a]"
                  aria-hidden="true"
                />
                <div className="min-w-0">
                  <p className="text-[#979797]">Company</p>
                  <p className="truncate font-semibold text-[#000000] dark:text-white">
                    {profile.companyName.trim() || "Not added yet"}
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-2.5">
                <Phone
                  className="mt-0.5 size-3.5 shrink-0 text-[#b7555a]"
                  aria-hidden="true"
                />
                <div className="min-w-0">
                  <p className="text-[#979797]">Phone</p>
                  <p className="truncate font-semibold text-[#000000] dark:text-white">
                    {profile.phoneNumber.trim() || "Not added yet"}
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-2.5">
                <MapPin
                  className="mt-0.5 size-3.5 shrink-0 text-[#b7555a]"
                  aria-hidden="true"
                />
                <div className="min-w-0">
                  <p className="text-[#979797]">Address</p>
                  <p className="font-semibold text-[#000000] dark:text-white">
                    {profile.address.trim() || "Not added yet"}
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-2.5">
                <FileText
                  className="mt-0.5 size-3.5 shrink-0 text-[#b7555a]"
                  aria-hidden="true"
                />
                <div className="min-w-0">
                  <p className="text-[#979797]">Company Email</p>
                  <p className="truncate font-semibold text-[#000000] dark:text-white">
                    {profile.companyEmail.trim() || "Not added yet"}
                  </p>
                </div>
              </div>
            </div>

            <div className="space-y-2.5 pt-1">
              <Button
                type="submit"
                size="lg"
                disabled={isSubmitting || isUploadingImage}
                className="h-11 w-full rounded-full bg-[#b7555a] text-sm font-semibold text-white shadow-md shadow-[#b7555a]/25 transition-all hover:bg-[#b7555a]/90"
              >
                {isSubmitting ? (
                  <>
                    <Loader2
                      className="size-4 animate-spin"
                      aria-hidden="true"
                    />
                    Saving profile...
                  </>
                ) : (
                  <>
                    <Save className="size-4" aria-hidden="true" />
                    Save Changes
                  </>
                )}
              </Button>

              <Button
                type="button"
                variant="outline"
                size="lg"
                onClick={handleReset}
                disabled={isSubmitting || isUploadingImage}
                className="h-10 w-full rounded-full border-[#d9d9d9] text-sm font-medium text-[#000000] hover:bg-[#d9d9d9]/30 dark:border-white/15 dark:text-white"
              >
                <RotateCcw className="size-4" aria-hidden="true" />
                Reset Changes
              </Button>
            </div>
          </div>
        </div>
      </div>
    </form>
  )
}
