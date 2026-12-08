"use client";

import { useState, type ChangeEvent, type FormEvent } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  AlertCircle,
  ArrowLeft,
  Boxes,
  DollarSign,
  FileText,
  Image as ImageIcon,
  Layers,
  Link2,
  Loader2,
  MapPin,
  PlusCircle,
  Upload,
  Wrench,
} from "lucide-react";

import { Button, buttonVariants } from "@/components/ui/button";
import { EQUIPMENT_CATEGORIES, RENTAL_TYPES } from "@/const/features";
import { isValidHttpUrl } from "@/lib/auth/validation";
import { toast } from "@/lib/toast";
import { cn } from "@/lib/utils";
import type {
  EquipmentCategory,
  ImgbbUploadResponse,
  PhotoMode,
  RentalType,
} from "@/type";

export function AddEquipmentForm() {
  const router = useRouter();

  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [category, setCategory] = useState<EquipmentCategory>(
    EQUIPMENT_CATEGORIES[0]
  );
  const [rentalPrice, setRentalPrice] = useState("");
  const [rentalType, setRentalType] = useState<RentalType>("Daily");
  const [location, setLocation] = useState("");
  const [availableQuantity, setAvailableQuantity] = useState("1");
  const [imageMode, setImageMode] = useState<PhotoMode>("link");
  const [imageUrl, setImageUrl] = useState("");
  const [isUploadingImage, setIsUploadingImage] = useState(false);
  const [termsAndConditions, setTermsAndConditions] = useState("");
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const trimmedImageUrl = imageUrl.trim();
  const hasValidPreview = Boolean(
    trimmedImageUrl && isValidHttpUrl(trimmedImageUrl)
  );
  const parsedPrice = Number(rentalPrice);
  const parsedQuantity = Number(availableQuantity);

  async function handleImgbbUpload(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    if (!file) return;

    setErrorMessage(null);
    setIsUploadingImage(true);

    try {
      const formData = new FormData();
      formData.append("image", file);

      const response = await fetch("/api/upload/imgbb", {
        method: "POST",
        body: formData,
      });

      const payload = (await response.json()) as ImgbbUploadResponse;

      if (!response.ok || !payload.url) {
        const msg =
          payload.error ||
          "Could not upload image to ImgBB. Try pasting a direct image URL.";
        setErrorMessage(msg);
        toast.error("Image upload failed", msg);
        return;
      }

      setImageUrl(payload.url);
      toast.success("Image uploaded", "Equipment photo is ready.");
    } catch {
      const msg =
        "Network error while uploading to ImgBB. Try pasting a direct image URL.";
      setErrorMessage(msg);
      toast.error("Image upload failed", msg);
    } finally {
      setIsUploadingImage(false);
      event.target.value = "";
    }
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setErrorMessage(null);

    const trimmedName = name.trim();
    const trimmedDescription = description.trim();
    const trimmedLocation = location.trim();
    const trimmedTerms = termsAndConditions.trim();

    if (!trimmedName) {
      const msg = "Please enter the equipment name.";
      setErrorMessage(msg);
      toast.error("Missing equipment name", msg);
      return;
    }

    if (!trimmedDescription) {
      const msg = "Please provide an equipment description.";
      setErrorMessage(msg);
      toast.error("Missing description", msg);
      return;
    }

    if (!Number.isFinite(parsedPrice) || parsedPrice <= 0) {
      const msg = "Rental price must be greater than 0.";
      setErrorMessage(msg);
      toast.error("Invalid rental price", msg);
      return;
    }

    if (!trimmedLocation) {
      const msg = "Please enter the pickup or service location.";
      setErrorMessage(msg);
      toast.error("Missing location", msg);
      return;
    }

    if (!Number.isInteger(parsedQuantity) || parsedQuantity < 1) {
      const msg = "Available quantity must be a whole number of at least 1.";
      setErrorMessage(msg);
      toast.error("Invalid quantity", msg);
      return;
    }

    if (!trimmedImageUrl || !isValidHttpUrl(trimmedImageUrl)) {
      const msg =
        "Please provide a valid equipment image URL or upload one via ImgBB.";
      setErrorMessage(msg);
      toast.error("Invalid equipment image", msg);
      return;
    }

    if (!trimmedTerms) {
      const msg = "Please enter the rental terms and conditions.";
      setErrorMessage(msg);
      toast.error("Missing terms and conditions", msg);
      return;
    }

    setIsSubmitting(true);
    try {
      const response = await fetch("/api/equipment", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          name: trimmedName,
          description: trimmedDescription,
          category,
          rentalPrice: parsedPrice,
          rentalType,
          location: trimmedLocation,
          availableQuantity: parsedQuantity,
          imageUrl: trimmedImageUrl,
          termsAndConditions: trimmedTerms,
        }),
      });

      const payload = (await response.json()) as {
        id?: string;
        error?: string;
      };

      if (!response.ok) {
        const msg =
          payload.error || "Could not add equipment. Please try again.";
        setErrorMessage(msg);
        toast.error("Failed to publish equipment", msg);
        return;
      }

      toast.success(
        "Equipment added!",
        `${trimmedName} is now listed for ${rentalType.toLowerCase()} rental.`
      );
      router.push("/dashboard/owner/equipments");
      router.refresh();
    } catch {
      const msg =
        "Unable to save equipment right now. Please check your connection and try again.";
      setErrorMessage(msg);
      toast.error("Failed to publish equipment", msg);
    } finally {
      setIsSubmitting(false);
    }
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
          {/* Basic details */}
          <div className="space-y-5 rounded-3xl border border-[#d9d9d9] bg-white p-6 shadow-xs dark:border-white/15 dark:bg-[#1e1e1e]">
            <div className="space-y-1 border-b border-[#d9d9d9]/70 pb-4 dark:border-white/10">
              <h2 className="text-base font-semibold text-[#000000] dark:text-white">
                Equipment Details
              </h2>
              <p className="text-xs text-[#979797]">
                Describe your equipment clearly so renters know what they are
                booking.
              </p>
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              {/* Equipment Name */}
              <div className="space-y-1.5 sm:col-span-2">
                <label
                  htmlFor="equipment-name"
                  className="block text-sm font-medium text-[#000000] dark:text-white"
                >
                  Equipment Name
                </label>
                <div className="relative">
                  <Wrench
                    className="pointer-events-none absolute top-1/2 left-3.5 size-4 -translate-y-1/2 text-[#979797]"
                    aria-hidden="true"
                  />
                  <input
                    id="equipment-name"
                    name="name"
                    type="text"
                    required
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="e.g., DeWalt 20V Brushless Hammer Drill Kit"
                    disabled={isSubmitting}
                    className="h-11 w-full rounded-xl border border-[#d9d9d9] bg-white pr-4 pl-10 text-sm text-[#000000] transition-colors outline-none placeholder:text-[#979797] focus:border-[#b7555a] focus:ring-3 focus:ring-[#b7555a]/15 disabled:opacity-60 dark:border-white/15 dark:bg-[#0d0d0d] dark:text-white"
                  />
                </div>
              </div>

              {/* Category */}
              <div className="space-y-1.5 sm:col-span-2">
                <label
                  htmlFor="equipment-category"
                  className="block text-sm font-medium text-[#000000] dark:text-white"
                >
                  Category
                </label>
                <div className="relative">
                  <Layers
                    className="pointer-events-none absolute top-1/2 left-3.5 size-4 -translate-y-1/2 text-[#979797]"
                    aria-hidden="true"
                  />
                  <select
                    id="equipment-category"
                    name="category"
                    value={category}
                    onChange={(e) =>
                      setCategory(e.target.value as EquipmentCategory)
                    }
                    disabled={isSubmitting}
                    className="h-11 w-full rounded-xl border border-[#d9d9d9] bg-white pr-4 pl-10 text-sm text-[#000000] transition-colors outline-none focus:border-[#b7555a] focus:ring-3 focus:ring-[#b7555a]/15 disabled:opacity-60 dark:border-white/15 dark:bg-[#0d0d0d] dark:text-white"
                  >
                    {EQUIPMENT_CATEGORIES.map((item) => (
                      <option key={item} value={item}>
                        {item}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              {/* Description */}
              <div className="space-y-1.5 sm:col-span-2">
                <label
                  htmlFor="equipment-description"
                  className="block text-sm font-medium text-[#000000] dark:text-white"
                >
                  Description
                </label>
                <textarea
                  id="equipment-description"
                  name="description"
                  rows={4}
                  required
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder="Include model specs, power rating, included accessories, and ideal use cases..."
                  disabled={isSubmitting}
                  className="w-full rounded-xl border border-[#d9d9d9] bg-white p-3.5 text-sm text-[#000000] transition-colors outline-none placeholder:text-[#979797] focus:border-[#b7555a] focus:ring-3 focus:ring-[#b7555a]/15 disabled:opacity-60 dark:border-white/15 dark:bg-[#0d0d0d] dark:text-white"
                />
              </div>
            </div>
          </div>

          {/* Pricing, Quantity & Location */}
          <div className="space-y-5 rounded-3xl border border-[#d9d9d9] bg-white p-6 shadow-xs dark:border-white/15 dark:bg-[#1e1e1e]">
            <div className="space-y-1 border-b border-[#d9d9d9]/70 pb-4 dark:border-white/10">
              <h2 className="text-base font-semibold text-[#000000] dark:text-white">
                Pricing, Inventory &amp; Location
              </h2>
              <p className="text-xs text-[#979797]">
                Set your rental rate, billing cadence, available stock, and
                pickup point.
              </p>
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              {/* Rental Price */}
              <div className="space-y-1.5">
                <label
                  htmlFor="equipment-price"
                  className="block text-sm font-medium text-[#000000] dark:text-white"
                >
                  Rental Price
                </label>
                <div className="relative">
                  <DollarSign
                    className="pointer-events-none absolute top-1/2 left-3.5 size-4 -translate-y-1/2 text-[#979797]"
                    aria-hidden="true"
                  />
                  <input
                    id="equipment-price"
                    name="rentalPrice"
                    type="number"
                    min="0.01"
                    step="0.01"
                    required
                    value={rentalPrice}
                    onChange={(e) => setRentalPrice(e.target.value)}
                    placeholder="45.00"
                    disabled={isSubmitting}
                    className="h-11 w-full rounded-xl border border-[#d9d9d9] bg-white pr-4 pl-10 text-sm text-[#000000] transition-colors outline-none placeholder:text-[#979797] focus:border-[#b7555a] focus:ring-3 focus:ring-[#b7555a]/15 disabled:opacity-60 dark:border-white/15 dark:bg-[#0d0d0d] dark:text-white"
                  />
                </div>
              </div>

              {/* Available Quantity */}
              <div className="space-y-1.5">
                <label
                  htmlFor="equipment-quantity"
                  className="block text-sm font-medium text-[#000000] dark:text-white"
                >
                  Available Quantity
                </label>
                <div className="relative">
                  <Boxes
                    className="pointer-events-none absolute top-1/2 left-3.5 size-4 -translate-y-1/2 text-[#979797]"
                    aria-hidden="true"
                  />
                  <input
                    id="equipment-quantity"
                    name="availableQuantity"
                    type="number"
                    min="1"
                    step="1"
                    required
                    value={availableQuantity}
                    onChange={(e) => setAvailableQuantity(e.target.value)}
                    disabled={isSubmitting}
                    className="h-11 w-full rounded-xl border border-[#d9d9d9] bg-white pr-4 pl-10 text-sm text-[#000000] transition-colors outline-none placeholder:text-[#979797] focus:border-[#b7555a] focus:ring-3 focus:ring-[#b7555a]/15 disabled:opacity-60 dark:border-white/15 dark:bg-[#0d0d0d] dark:text-white"
                  />
                </div>
              </div>

              {/* Rental Type */}
              <fieldset className="space-y-2 sm:col-span-2">
                <legend className="block text-sm font-medium text-[#000000] dark:text-white">
                  Rental Type
                </legend>
                <div className="grid grid-cols-3 gap-2.5">
                  {RENTAL_TYPES.map((typeOption) => {
                    const isSelected = rentalType === typeOption;
                    return (
                      <label
                        key={typeOption}
                        className={cn(
                          "flex cursor-pointer items-center justify-center gap-2 rounded-xl border px-3 py-2.5 text-sm font-medium transition-all",
                          isSelected
                            ? "border-[#b7555a] bg-[#b7555a]/10 text-[#b7555a] ring-2 ring-[#b7555a]/20 dark:bg-[#b7555a]/20"
                            : "border-[#d9d9d9] bg-white text-[#000000] hover:border-[#b7555a]/50 dark:border-white/15 dark:bg-[#0d0d0d] dark:text-white",
                          isSubmitting && "pointer-events-none opacity-60"
                        )}
                      >
                        <input
                          type="radio"
                          name="rentalType"
                          value={typeOption}
                          checked={isSelected}
                          onChange={() => setRentalType(typeOption)}
                          disabled={isSubmitting}
                          className="sr-only"
                        />
                        <span>{typeOption}</span>
                      </label>
                    );
                  })}
                </div>
              </fieldset>

              {/* Location */}
              <div className="space-y-1.5 sm:col-span-2">
                <label
                  htmlFor="equipment-location"
                  className="block text-sm font-medium text-[#000000] dark:text-white"
                >
                  Location
                </label>
                <div className="relative">
                  <MapPin
                    className="pointer-events-none absolute top-1/2 left-3.5 size-4 -translate-y-1/2 text-[#979797]"
                    aria-hidden="true"
                  />
                  <input
                    id="equipment-location"
                    name="location"
                    type="text"
                    required
                    value={location}
                    onChange={(e) => setLocation(e.target.value)}
                    placeholder="e.g., Dhaka — Uttara Sector 7 Depot"
                    disabled={isSubmitting}
                    className="h-11 w-full rounded-xl border border-[#d9d9d9] bg-white pr-4 pl-10 text-sm text-[#000000] transition-colors outline-none placeholder:text-[#979797] focus:border-[#b7555a] focus:ring-3 focus:ring-[#b7555a]/15 disabled:opacity-60 dark:border-white/15 dark:bg-[#0d0d0d] dark:text-white"
                  />
                </div>
              </div>
            </div>
          </div>

          {/* Rental Terms and Conditions */}
          <div className="space-y-4 rounded-3xl border border-[#d9d9d9] bg-white p-6 shadow-xs dark:border-white/15 dark:bg-[#1e1e1e]">
            <div className="flex items-start gap-3 border-b border-[#d9d9d9]/70 pb-4 dark:border-white/10">
              <span className="flex size-9 shrink-0 items-center justify-center rounded-xl bg-[#b7555a]/10 text-[#b7555a]">
                <FileText className="size-4" aria-hidden="true" />
              </span>
              <div className="space-y-1">
                <h2 className="text-base font-semibold text-[#000000] dark:text-white">
                  Rental Terms and Conditions
                </h2>
                <p className="text-xs text-[#979797]">
                  Specify deposit requirements, ID verification, late return
                  policies, and maintenance care.
                </p>
              </div>
            </div>

            <div className="space-y-1.5">
              <label
                htmlFor="equipment-terms"
                className="sr-only"
              >
                Rental Terms and Conditions
              </label>
              <textarea
                id="equipment-terms"
                name="termsAndConditions"
                rows={4}
                required
                value={termsAndConditions}
                onChange={(e) => setTermsAndConditions(e.target.value)}
                placeholder="Example: Valid NID required at pickup. Refundable security deposit applies. Equipment must be returned clean and in working condition; late returns incur a pro-rated daily fee."
                disabled={isSubmitting}
                className="w-full rounded-xl border border-[#d9d9d9] bg-white p-3.5 text-sm text-[#000000] transition-colors outline-none placeholder:text-[#979797] focus:border-[#b7555a] focus:ring-3 focus:ring-[#b7555a]/15 disabled:opacity-60 dark:border-white/15 dark:bg-[#0d0d0d] dark:text-white"
              />
            </div>
          </div>
        </div>

        {/* Right image & publish summary column */}
        <div className="space-y-6 lg:sticky lg:top-6 lg:col-span-4">
          {/* Equipment Image */}
          <div className="space-y-4 rounded-3xl border border-[#d9d9d9] bg-white p-6 shadow-xs dark:border-white/15 dark:bg-[#1e1e1e]">
            <div className="flex items-center justify-between gap-2">
              <h2 className="text-base font-semibold text-[#000000] dark:text-white">
                Equipment Image
              </h2>

              <div className="inline-flex rounded-lg border border-[#d9d9d9] p-0.5 text-xs dark:border-white/15">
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
              </div>
            </div>

            {/* Live Image Preview */}
            <div className="relative flex aspect-[4/3] w-full items-center justify-center overflow-hidden rounded-2xl border border-[#d9d9d9] bg-[#f5f5f5] dark:border-white/10 dark:bg-[#0d0d0d]">
              {hasValidPreview ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={trimmedImageUrl}
                  alt={name.trim() || "Equipment preview"}
                  className="size-full object-cover"
                />
              ) : (
                <div className="flex flex-col items-center gap-2 px-4 text-center text-xs text-[#979797]">
                  <ImageIcon className="size-8 text-[#979797]/70" aria-hidden="true" />
                  <span>Add an image URL or upload via ImgBB to preview</span>
                </div>
              )}
            </div>

            {imageMode === "link" ? (
              <div className="space-y-1.5">
                <label
                  htmlFor="equipment-image-url"
                  className="block text-xs font-medium text-[#979797]"
                >
                  Direct Image URL
                </label>
                <input
                  id="equipment-image-url"
                  name="imageUrl"
                  type="url"
                  value={imageUrl}
                  onChange={(e) => setImageUrl(e.target.value)}
                  placeholder="https://images.unsplash.com/photo-..."
                  disabled={isSubmitting || isUploadingImage}
                  className="h-10 w-full rounded-xl border border-[#d9d9d9] bg-white px-3.5 text-sm text-[#000000] transition-colors outline-none placeholder:text-[#979797] focus:border-[#b7555a] focus:ring-3 focus:ring-[#b7555a]/15 disabled:opacity-60 dark:border-white/15 dark:bg-[#0d0d0d] dark:text-white"
                />
              </div>
            ) : (
              <label
                htmlFor="equipment-image-file"
                className={cn(
                  "flex h-11 w-full cursor-pointer items-center justify-center gap-2 rounded-xl border border-dashed border-[#d9d9d9] bg-white px-3 text-xs font-medium text-[#000000] transition-colors hover:border-[#b7555a] hover:text-[#b7555a] dark:border-white/20 dark:bg-[#0d0d0d] dark:text-white",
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
                        : "Choose equipment photo (ImgBB)"}
                    </span>
                  </>
                )}
                <input
                  id="equipment-image-file"
                  type="file"
                  accept="image/*"
                  onChange={handleImgbbUpload}
                  disabled={isUploadingImage || isSubmitting}
                  className="sr-only"
                />
              </label>
            )}
          </div>

          {/* Summary & Submit */}
          <div className="space-y-4 rounded-3xl border border-[#d9d9d9] bg-white p-6 shadow-xs dark:border-white/15 dark:bg-[#1e1e1e]">
            <div className="flex items-center justify-between gap-2">
              <span className="text-xs font-semibold tracking-wider text-[#979797] uppercase">
                Listing Summary
              </span>
              <span className="inline-flex items-center gap-1.5 rounded-full bg-[#ffb700]/20 px-2.5 py-0.5 text-[11px] font-semibold text-[#000000] dark:text-[#ffb700]">
                {category}
              </span>
            </div>

            <div className="space-y-1">
              <p className="truncate text-sm font-semibold text-[#000000] dark:text-white">
                {name.trim() || "Untitled Equipment"}
              </p>
              <p className="text-lg font-bold text-[#b7555a]">
                {Number.isFinite(parsedPrice) && parsedPrice > 0
                  ? `$${parsedPrice.toFixed(2)}`
                  : "$0.00"}{" "}
                <span className="text-xs font-medium text-[#979797]">
                  / {rentalType}
                </span>
              </p>
              <p className="text-xs text-[#979797]">
                Qty: {Number.isInteger(parsedQuantity) && parsedQuantity > 0 ? parsedQuantity : 0} •{" "}
                {location.trim() || "Location pending"}
              </p>
            </div>

            <div className="space-y-2.5 pt-2">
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
                    Publishing equipment...
                  </>
                ) : (
                  <>
                    <PlusCircle className="size-4" aria-hidden="true" />
                    Add Equipment
                  </>
                )}
              </Button>

              <Link
                href="/dashboard/owner/equipments"
                className={cn(
                  buttonVariants({ variant: "outline", size: "lg" }),
                  "h-10 w-full rounded-full border-[#d9d9d9] text-sm font-medium text-[#000000] hover:bg-[#d9d9d9]/30 dark:border-white/15 dark:text-white"
                )}
              >
                <ArrowLeft className="size-4" aria-hidden="true" />
                Back to Equipments
              </Link>
            </div>
          </div>
        </div>
      </div>
    </form>
  );
}
