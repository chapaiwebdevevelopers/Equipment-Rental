"use client"

import { useEffect, useState } from "react"
import Link from "next/link"
import {
  AlertCircle,
  CalendarDays,
  Check,
  Eye,
  Heart,
  Loader2,
  MapPin,
  RefreshCw,
  Search,
  Trash2,
  Wrench,
  X,
  type LucideIcon,
} from "lucide-react"

import { EquipmentBooking } from "@/components/equipments/equipment-booking"
import { Button, buttonVariants } from "@/components/ui/button"
import { removeFavorite } from "@/lib/actions/actions"
import { getMethodApi } from "@/lib/api/equipment"
import { useSession } from "@/lib/auth-client"
import { getEquipmentAvailability } from "@/lib/equipment-display"
import { toast } from "@/lib/toast"
import { cn } from "@/lib/utils"
import type { EquipmentItem, FavoriteRecord } from "@/type"

// Shape returned by GET /favorites?userId=... on the Express server.
interface RawFavorite {
  _id?: string
  userId: string
  equipmentId: string
  createdAt: string
  equipment?: (EquipmentItem & { _id?: string }) | null
}

function normalizeFavorite(raw: RawFavorite): FavoriteRecord {
  const equipment = raw.equipment
    ? {
        ...raw.equipment,
        id: raw.equipment.id || raw.equipment._id || "",
        rentalPrice: Number(raw.equipment.rentalPrice ?? 0),
        availableQuantity: Number(raw.equipment.availableQuantity ?? 0),
      }
    : null

  return {
    id: raw._id,
    _id: raw._id,
    userId: raw.userId,
    equipmentId: String(raw.equipmentId ?? equipment?.id ?? ""),
    createdAt: raw.createdAt,
    equipment,
  }
}

function formatSavedDate(value: string) {
  const date = new Date(value)
  if (Number.isNaN(date.getTime())) return ""

  return date.toLocaleDateString(undefined, {
    year: "numeric",
    month: "short",
    day: "numeric",
  })
}

interface FavoriteStatCardProps {
  label: string
  value: string | number
  icon: LucideIcon
  accentClass: string
}

function FavoriteStatCard({
  label,
  value,
  icon: Icon,
  accentClass,
}: FavoriteStatCardProps) {
  return (
    <div className="flex items-center gap-3 rounded-2xl border border-[#d9d9d9] bg-white p-4 shadow-xs dark:border-white/15 dark:bg-[#1e1e1e]">
      <span
        className={cn(
          "flex size-10 shrink-0 items-center justify-center rounded-xl",
          accentClass
        )}
      >
        <Icon className="size-5" aria-hidden="true" />
      </span>
      <div className="min-w-0">
        <p className="truncate text-[11px] font-semibold tracking-wider text-[#979797] uppercase">
          {label}
        </p>
        <p className="text-xl font-bold text-[#000000] dark:text-white">
          {value}
        </p>
      </div>
    </div>
  )
}

const CustomerFavourites = () => {
  const { data: session, isPending } = useSession()
  const userId = session?.user?.id ?? ""

  const [favorites, setFavorites] = useState<FavoriteRecord[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [fetchError, setFetchError] = useState<string | null>(null)
  const [removingId, setRemovingId] = useState<string | null>(null)
  const [reloadKey, setReloadKey] = useState(0)
  const [searchQuery, setSearchQuery] = useState("")
  const [bookingEquipment, setBookingEquipment] =
    useState<EquipmentItem | null>(null)

  useEffect(() => {
    if (!bookingEquipment) return

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setBookingEquipment(null)
      }
    }

    window.addEventListener("keydown", handleKeyDown)
    return () => window.removeEventListener("keydown", handleKeyDown)
  }, [bookingEquipment])

  useEffect(() => {
    if (isPending || !userId) return

    let cancelled = false

    // Run the fetch in a microtask so state updates happen outside the effect body.
    Promise.resolve().then(async () => {
      if (cancelled) return

      setIsLoading(true)
      setFetchError(null)
      setFavorites([])

      try {
        const response = await getMethodApi<RawFavorite[]>(
          `favorites?userId=${encodeURIComponent(userId)}`,
          "GET",
          true
        )
        if (cancelled) return

        const list = Array.isArray(response) ? response : []
        setFavorites(list.map(normalizeFavorite))
      } catch (error) {
        if (cancelled) return
        console.error("Failed to load favorites:", error)
        setFavorites([])
        setFetchError(
          error instanceof Error
            ? error.message
            : "Unable to load your favorites."
        )
      } finally {
        if (!cancelled) setIsLoading(false)
      }
    })

    return () => {
      cancelled = true
    }
  }, [userId, isPending, reloadKey])

  const isLoadingFavorites = isPending || (Boolean(userId) && isLoading)
  const hasSearch = searchQuery.trim().length > 0

  const stats = favorites.reduce(
    (acc, favorite) => {
      acc.total += 1
      const label = favorite.equipment
        ? getEquipmentAvailability(favorite.equipment).label
        : "Unavailable"

      if (label === "Available") acc.available += 1
      else if (label === "Rented") acc.rented += 1
      else acc.unavailable += 1
      return acc
    },
    { total: 0, available: 0, rented: 0, unavailable: 0 }
  )

  const query = searchQuery.trim().toLowerCase()
  const filteredFavorites = favorites.filter((favorite) => {
    if (!query) return true
    const equipment = favorite.equipment
    if (!equipment) return "equipment no longer available".includes(query)

    return (
      equipment.name.toLowerCase().includes(query) ||
      equipment.category.toLowerCase().includes(query) ||
      equipment.location.toLowerCase().includes(query)
    )
  })

  async function handleRemove(equipmentId: string) {
    if (!userId || !equipmentId) return

    setRemovingId(equipmentId)
    try {
      await removeFavorite(userId, equipmentId)
      setFavorites((current) =>
        current.filter((item) => item.equipmentId !== equipmentId)
      )
      toast.success("Removed from favorites")
    } catch (error) {
      toast.error(
        "Could not remove favorite",
        error instanceof Error ? error.message : "Please try again."
      )
    } finally {
      setRemovingId(null)
    }
  }

  const emptyState = hasSearch ? (
    <div className="mx-auto flex max-w-sm flex-col items-center gap-3 py-12 text-center">
      <span className="flex size-12 items-center justify-center rounded-2xl bg-[#b7555a]/10 text-[#b7555a]">
        <Search className="size-6" aria-hidden="true" />
      </span>
      <div className="space-y-1">
        <p className="text-sm font-semibold text-[#000000] dark:text-white">
          No matching favorites
        </p>
        <p className="text-xs text-[#979797]">
          Try a different name, category, or location.
        </p>
      </div>
      <Button
        type="button"
        variant="outline"
        size="sm"
        onClick={() => setSearchQuery("")}
        className="mt-1 h-9 rounded-full border-[#d9d9d9] px-4 text-xs font-medium text-[#000000] hover:border-[#b7555a] hover:text-[#b7555a] dark:border-white/15 dark:text-white"
      >
        Clear Search
      </Button>
    </div>
  ) : (
    <div className="mx-auto flex max-w-sm flex-col items-center gap-3 py-12 text-center">
      <span className="flex size-12 items-center justify-center rounded-2xl bg-[#b7555a]/10 text-[#b7555a]">
        <Heart className="size-6" aria-hidden="true" />
      </span>
      <div className="space-y-1">
        <p className="text-sm font-semibold text-[#000000] dark:text-white">
          No favorites yet
        </p>
        <p className="text-xs text-[#979797]">
          Tap the heart on any equipment to save it here for later.
        </p>
      </div>
      <Link
        href="/equipments"
        className={cn(
          buttonVariants({ size: "sm" }),
          "mt-1 h-9 rounded-full bg-[#b7555a] px-4 text-xs font-semibold text-white hover:bg-[#b7555a]/90"
        )}
      >
        Browse Equipment
      </Link>
    </div>
  )

  return (
    <div className="mx-auto w-full max-w-7xl space-y-6 p-4 sm:p-6 lg:p-8">
      {/* Page header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="space-y-1.5">
          <span className="inline-flex items-center gap-2 text-xs font-semibold tracking-wider text-[#b7555a] uppercase">
            <span
              aria-hidden="true"
              className="size-2 rounded-full bg-[#ffb700]"
            />
            Customer Dashboard
          </span>
          <h1 className="text-2xl font-bold tracking-tight text-[#000000] sm:text-3xl dark:text-white">
            My Favorites
          </h1>
          <p className="text-sm text-[#979797]">
            Keep track of equipment you love and check availability at a glance.
          </p>
        </div>

        <Link
          href="/equipments"
          className={cn(
            buttonVariants({ size: "lg" }),
            "h-11 rounded-full bg-[#b7555a] px-6 text-sm font-semibold text-white shadow-md shadow-[#b7555a]/25 transition-all hover:bg-[#b7555a]/90"
          )}
        >
          <Heart className="size-4" aria-hidden="true" />
          Browse Equipment
        </Link>
      </div>

      {/* Summary stats */}
      {userId && (
        <div className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
          <FavoriteStatCard
            label="Total Saved"
            value={isLoadingFavorites ? "—" : stats.total}
            icon={Heart}
            accentClass="bg-[#b7555a]/10 text-[#b7555a]"
          />
          <FavoriteStatCard
            label="Available"
            value={isLoadingFavorites ? "—" : stats.available}
            icon={Check}
            accentClass="bg-emerald-500/10 text-emerald-700 dark:text-emerald-300"
          />
          <FavoriteStatCard
            label="Rented"
            value={isLoadingFavorites ? "—" : stats.rented}
            icon={CalendarDays}
            accentClass="bg-sky-500/10 text-sky-700 dark:text-sky-300"
          />
          <FavoriteStatCard
            label="Unavailable"
            value={isLoadingFavorites ? "—" : stats.unavailable}
            icon={Wrench}
            accentClass="bg-[#979797]/15 text-[#000000] dark:text-white/80"
          />
        </div>
      )}

      {!isPending && !userId && (
        <div className="flex flex-col items-center gap-3 rounded-3xl border border-[#d9d9d9] bg-white px-6 py-14 text-center dark:border-white/15 dark:bg-[#1e1e1e]">
          <span className="flex size-12 items-center justify-center rounded-2xl bg-[#b7555a]/10 text-[#b7555a]">
            <Heart className="size-6" aria-hidden="true" />
          </span>
          <div className="space-y-1">
            <p className="text-base font-semibold text-[#000000] dark:text-white">
              Sign in to see your favorites
            </p>
            <p className="max-w-md text-sm text-[#979797]">
              Log in as a customer to keep track of equipment you like.
            </p>
          </div>
          <Link
            href={`/login?callbackUrl=${encodeURIComponent(
              "/dashboard/customer/favorites"
            )}`}
            className={cn(
              buttonVariants({ size: "sm" }),
              "mt-1 h-9 rounded-full bg-[#b7555a] px-4 text-xs font-semibold text-white hover:bg-[#b7555a]/90"
            )}
          >
            Sign in
          </Link>
        </div>
      )}

      {userId && fetchError && (
        <div
          role="alert"
          className="flex items-start gap-2.5 rounded-2xl border border-[#b7555a]/30 bg-[#ff3c002b]/30 px-4 py-3 text-sm text-[#b7555a] dark:bg-[#b7555a]/15 dark:text-[#ff9aa0]"
        >
          <AlertCircle className="mt-0.5 size-4 shrink-0" aria-hidden="true" />
          <span>{fetchError}</span>
        </div>
      )}

      {/* Toolbar: search + refresh */}
      {userId && !fetchError && (
        <div className="flex flex-col gap-3 rounded-2xl border border-[#d9d9d9] bg-white p-4 sm:flex-row sm:items-center sm:justify-between dark:border-white/15 dark:bg-[#1e1e1e]">
          <div className="relative flex-1 sm:max-w-xs">
            <Search
              className="pointer-events-none absolute top-1/2 left-3.5 size-4 -translate-y-1/2 text-[#979797]"
              aria-hidden="true"
            />
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search favorites..."
              aria-label="Search favorites"
              className="h-10 w-full rounded-xl border border-[#d9d9d9] bg-white pr-3.5 pl-10 text-sm text-[#000000] transition-colors outline-none placeholder:text-[#979797] focus:border-[#b7555a] focus:ring-3 focus:ring-[#b7555a]/15 dark:border-white/15 dark:bg-[#0d0d0d] dark:text-white"
            />
          </div>

          <div className="flex items-center gap-3">
            <span className="text-xs text-[#979797]">
              {isLoadingFavorites
                ? "Loading..."
                : `${filteredFavorites.length} of ${favorites.length} saved`}
            </span>
            <Button
              type="button"
              variant="outline"
              onClick={() => setReloadKey((key) => key + 1)}
              disabled={isLoadingFavorites}
              className="h-10 rounded-xl border-[#d9d9d9] px-3.5 text-sm font-medium text-[#000000] hover:border-[#b7555a] hover:text-[#b7555a] dark:border-white/15 dark:text-white"
            >
              <RefreshCw
                className={cn("size-4", isLoadingFavorites && "animate-spin")}
                aria-hidden="true"
              />
              Refresh
            </Button>
          </div>
        </div>
      )}

      {/* Mobile & Tablet Card View (< lg) */}
      {userId && !fetchError && (
        <div className="space-y-3 lg:hidden">
          {isLoadingFavorites ? (
            <div className="rounded-2xl border border-[#d9d9d9] bg-white p-8 text-center text-sm text-[#979797] dark:border-white/15 dark:bg-[#1e1e1e]">
              Loading your favorites...
            </div>
          ) : filteredFavorites.length === 0 ? (
            <div className="rounded-2xl border border-[#d9d9d9] bg-white px-4 dark:border-white/15 dark:bg-[#1e1e1e]">
              {emptyState}
            </div>
          ) : (
            filteredFavorites.map((favorite, index) => {
              const equipment = favorite.equipment
              const rowId =
                favorite.id ||
                favorite._id ||
                favorite.equipmentId ||
                `favorite-${index}`
              const availabilityDisplay = equipment
                ? getEquipmentAvailability(equipment)
                : null
              const isRemoving = removingId === favorite.equipmentId

              return (
                <div
                  key={rowId}
                  className="space-y-3 rounded-2xl border border-[#d9d9d9] bg-white p-4 shadow-xs dark:border-white/15 dark:bg-[#1e1e1e]"
                >
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex min-w-0 items-center gap-3">
                      <div className="size-12 shrink-0 overflow-hidden rounded-xl border border-[#d9d9d9] bg-[#f5f5f5] dark:border-white/10 dark:bg-[#0d0d0d]">
                        {equipment?.imageUrl ? (
                          // eslint-disable-next-line @next/next/no-img-element
                          <img
                            src={equipment.imageUrl}
                            alt={equipment.name}
                            className="size-full object-cover"
                          />
                        ) : (
                          <div className="flex size-full items-center justify-center text-[#979797]">
                            <Wrench className="size-4" aria-hidden="true" />
                          </div>
                        )}
                      </div>
                      <div className="min-w-0">
                        <p className="truncate text-sm font-semibold text-[#000000] dark:text-white">
                          {equipment?.name ?? "Equipment no longer available"}
                        </p>
                        <p className="truncate text-xs text-[#979797]">
                          {equipment ? equipment.category : "Removed listing"}
                        </p>
                      </div>
                    </div>

                    {equipment && availabilityDisplay ? (
                      <span
                        className={cn(
                          "inline-flex shrink-0 items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-xs font-semibold",
                          availabilityDisplay.badgeClass
                        )}
                      >
                        <span
                          aria-hidden="true"
                          className={cn(
                            "size-1.5 rounded-full",
                            availabilityDisplay.dotClass
                          )}
                        />
                        {availabilityDisplay.label}
                      </span>
                    ) : (
                      <span className="inline-flex shrink-0 items-center rounded-full border border-[#b7555a]/40 bg-[#b7555a]/10 px-2.5 py-0.5 text-xs font-semibold text-[#b7555a]">
                        Unavailable
                      </span>
                    )}
                  </div>

                  <div className="grid grid-cols-2 gap-2 rounded-xl bg-[#f5f5f5] px-3 py-2 text-xs dark:bg-[#0d0d0d]">
                    <div className="col-span-2">
                      <span className="text-[#979797]">Location</span>
                      <p className="flex items-center gap-1 font-semibold text-[#000000] dark:text-white">
                        <MapPin
                          className="size-3.5 shrink-0 text-[#b7555a]"
                          aria-hidden="true"
                        />
                        <span className="truncate">
                          {equipment?.location || "—"}
                        </span>
                      </p>
                    </div>
                    <div>
                      <span className="text-[#979797]">Rental Price</span>
                      <p className="font-semibold break-words text-[#000000] dark:text-white">
                        {equipment
                          ? `$${equipment.rentalPrice.toFixed(2)} / ${
                              equipment.rentalType
                            }`
                          : "—"}
                      </p>
                    </div>
                    <div>
                      <span className="text-[#979797]">Saved On</span>
                      <p className="font-semibold text-[#000000] dark:text-white">
                        {formatSavedDate(favorite.createdAt) || "—"}
                      </p>
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-2">
                    {equipment && (
                      <Button
                        type="button"
                        size="sm"
                        onClick={() => setBookingEquipment(equipment)}
                        className="col-span-2 h-9 rounded-lg bg-[#b7555a] text-xs font-semibold text-white shadow-sm shadow-[#b7555a]/20 hover:bg-[#b7555a]/90"
                      >
                        <CalendarDays className="size-3.5" aria-hidden="true" />
                        Book Now
                      </Button>
                    )}

                    {equipment && (
                      <Link
                        href={`/equipments/${encodeURIComponent(
                          equipment.id || equipment._id || ""
                        )}`}
                        className={cn(
                          buttonVariants({ variant: "outline", size: "sm" }),
                          "h-9 rounded-lg border-[#d9d9d9] text-xs font-medium text-[#000000] hover:border-[#b7555a] hover:text-[#b7555a] dark:border-white/15 dark:text-white"
                        )}
                      >
                        <Eye className="size-3.5" aria-hidden="true" />
                        View Details
                      </Link>
                    )}

                    <Button
                      type="button"
                      size="sm"
                      variant="outline"
                      onClick={() => void handleRemove(favorite.equipmentId)}
                      disabled={isRemoving}
                      className={cn(
                        "h-9 rounded-lg border-[#b7555a]/40 text-xs font-medium text-[#b7555a] hover:bg-[#b7555a] hover:text-white",
                        !equipment && "col-span-2"
                      )}
                    >
                      {isRemoving ? (
                        <Loader2
                          className="size-3.5 animate-spin"
                          aria-hidden="true"
                        />
                      ) : (
                        <Trash2 className="size-3.5" aria-hidden="true" />
                      )}
                      Remove
                    </Button>
                  </div>
                </div>
              )
            })
          )}
        </div>
      )}

      {/* Desktop Table View (>= lg) */}
      {userId && !fetchError && (
        <div className="hidden overflow-x-auto rounded-3xl border border-[#d9d9d9] bg-white shadow-xs lg:block dark:border-white/15 dark:bg-[#1e1e1e]">
          <table className="w-full border-collapse text-left text-sm">
            <thead>
              <tr className="border-b border-[#d9d9d9] bg-[#f5f5f5]/80 text-xs font-semibold tracking-wider text-[#979797] uppercase dark:border-white/10 dark:bg-[#0d0d0d]/60">
                <th scope="col" className="px-4 py-3.5 xl:px-5">
                  Equipment
                </th>
                <th scope="col" className="px-3 py-3.5 xl:px-4">
                  Location
                </th>
                <th
                  scope="col"
                  className="px-3 py-3.5 whitespace-nowrap xl:px-4"
                >
                  Rental Price
                </th>
                <th
                  scope="col"
                  className="px-3 py-3.5 whitespace-nowrap xl:px-4"
                >
                  Availability
                </th>
                <th
                  scope="col"
                  className="px-3 py-3.5 whitespace-nowrap xl:px-4"
                >
                  Saved On
                </th>
                <th
                  scope="col"
                  className="px-3 py-3.5 whitespace-nowrap xl:px-4"
                >
                  Book Now
                </th>
                <th scope="col" className="px-4 py-3.5 text-right xl:px-5">
                  Actions
                </th>
              </tr>
            </thead>

            <tbody className="divide-y divide-[#d9d9d9]/70 dark:divide-white/10">
              {isLoadingFavorites ? (
                <tr>
                  <td
                    colSpan={7}
                    className="px-5 py-12 text-center text-sm text-[#979797]"
                  >
                    Loading your favorites...
                  </td>
                </tr>
              ) : filteredFavorites.length === 0 ? (
                <tr>
                  <td colSpan={7} className="px-5">
                    {emptyState}
                  </td>
                </tr>
              ) : (
                filteredFavorites.map((favorite, index) => {
                  const equipment = favorite.equipment
                  const rowId =
                    favorite.id ||
                    favorite._id ||
                    favorite.equipmentId ||
                    `favorite-${index}`
                  const availabilityDisplay = equipment
                    ? getEquipmentAvailability(equipment)
                    : null
                  const isRemoving = removingId === favorite.equipmentId

                  return (
                    <tr
                      key={rowId}
                      className="transition-colors hover:bg-[#f5f5f5]/60 dark:hover:bg-white/5"
                    >
                      {/* Equipment */}
                      <td className="max-w-[240px] px-4 py-3.5 xl:max-w-[280px] xl:px-5">
                        <div className="flex min-w-0 items-center gap-3">
                          <div className="size-10 shrink-0 overflow-hidden rounded-xl border border-[#d9d9d9] bg-[#f5f5f5] dark:border-white/10 dark:bg-[#0d0d0d]">
                            {equipment?.imageUrl ? (
                              // eslint-disable-next-line @next/next/no-img-element
                              <img
                                src={equipment.imageUrl}
                                alt={equipment.name}
                                className="size-full object-cover"
                              />
                            ) : (
                              <div className="flex size-full items-center justify-center text-[#979797]">
                                <Wrench className="size-4" aria-hidden="true" />
                              </div>
                            )}
                          </div>
                          <div className="min-w-0">
                            <p className="truncate font-semibold text-[#000000] dark:text-white">
                              {equipment?.name ??
                                "Equipment no longer available"}
                            </p>
                            <p className="truncate text-xs text-[#979797]">
                              {equipment
                                ? equipment.category
                                : "Removed listing"}
                            </p>
                          </div>
                        </div>
                      </td>

                      {/* Location */}
                      <td className="max-w-[160px] px-3 py-3.5 xl:px-4">
                        <span className="inline-flex max-w-full items-center gap-1.5 text-xs text-[#000000] dark:text-white">
                          <MapPin
                            className="size-3.5 shrink-0 text-[#b7555a]"
                            aria-hidden="true"
                          />
                          <span className="truncate">
                            {equipment?.location || "—"}
                          </span>
                        </span>
                      </td>

                      {/* Rental Price */}
                      <td className="px-3 py-3.5 whitespace-nowrap xl:px-4">
                        {equipment ? (
                          <>
                            <span className="font-semibold text-[#000000] dark:text-white">
                              ${equipment.rentalPrice.toFixed(2)}
                            </span>
                            <span className="text-xs text-[#979797]">
                              {" "}
                              / {equipment.rentalType}
                            </span>
                          </>
                        ) : (
                          <span className="text-xs text-[#979797]">—</span>
                        )}
                      </td>

                      {/* Availability */}
                      <td className="px-3 py-3.5 whitespace-nowrap xl:px-4">
                        {equipment && availabilityDisplay ? (
                          <span
                            className={cn(
                              "inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-xs font-semibold",
                              availabilityDisplay.badgeClass
                            )}
                          >
                            <span
                              aria-hidden="true"
                              className={cn(
                                "size-1.5 rounded-full",
                                availabilityDisplay.dotClass
                              )}
                            />
                            {availabilityDisplay.label}
                          </span>
                        ) : (
                          <span className="inline-flex items-center rounded-full border border-[#b7555a]/40 bg-[#b7555a]/10 px-2.5 py-0.5 text-xs font-semibold text-[#b7555a]">
                            Unavailable
                          </span>
                        )}
                      </td>

                      {/* Saved On */}
                      <td className="px-3 py-3.5 text-xs whitespace-nowrap text-[#979797] xl:px-4">
                        {formatSavedDate(favorite.createdAt) || "—"}
                      </td>

                      {/* Book Now */}
                      <td className="px-3 py-3.5 whitespace-nowrap xl:px-4">
                        {equipment ? (
                          <Button
                            type="button"
                            size="sm"
                            onClick={() => setBookingEquipment(equipment)}
                            className="h-8 rounded-lg bg-[#b7555a] px-2.5 text-xs font-semibold text-white shadow-sm shadow-[#b7555a]/20 hover:bg-[#b7555a]/90"
                          >
                            <CalendarDays
                              className="size-3.5"
                              aria-hidden="true"
                            />
                            Book Now
                          </Button>
                        ) : (
                          <span className="text-xs text-[#979797]">—</span>
                        )}
                      </td>

                      {/* Actions */}
                      <td className="px-4 py-3.5 xl:px-5">
                        <div className="flex flex-wrap items-center justify-end gap-1.5">
                          {equipment && (
                            <Link
                              href={`/equipments/${encodeURIComponent(
                                equipment.id || equipment._id || ""
                              )}`}
                              className={cn(
                                buttonVariants({
                                  variant: "outline",
                                  size: "sm",
                                }),
                                "h-8 rounded-lg border-[#d9d9d9] px-2.5 text-xs font-medium text-[#000000] hover:border-[#b7555a] hover:text-[#b7555a] dark:border-white/15 dark:text-white"
                              )}
                            >
                              <Eye className="size-3.5" aria-hidden="true" />
                              View
                            </Link>
                          )}

                          <Button
                            type="button"
                            size="sm"
                            variant="outline"
                            onClick={() =>
                              void handleRemove(favorite.equipmentId)
                            }
                            disabled={isRemoving}
                            className="h-8 rounded-lg border-[#b7555a]/40 px-2.5 text-xs font-medium text-[#b7555a] hover:bg-[#b7555a] hover:text-white"
                          >
                            {isRemoving ? (
                              <Loader2
                                className="size-3.5 animate-spin"
                                aria-hidden="true"
                              />
                            ) : (
                              <Trash2
                                className="size-3.5"
                                aria-hidden="true"
                              />
                            )}
                            Remove
                          </Button>
                        </div>
                      </td>
                    </tr>
                  )
                })
              )}
            </tbody>
          </table>
        </div>
      )}

      {/* Booking Popup */}
      {bookingEquipment && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={`Book ${bookingEquipment.name}`}
          onClick={() => setBookingEquipment(null)}
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 backdrop-blur-xs"
        >
          <div
            onClick={(event) => event.stopPropagation()}
            className="relative max-h-[90vh] w-full max-w-lg overflow-y-auto rounded-3xl"
          >
            <button
              type="button"
              onClick={() => setBookingEquipment(null)}
              aria-label="Close booking form"
              className="absolute top-4 right-4 z-10 rounded-lg p-1.5 text-[#979797] hover:bg-[#d9d9d9]/40 hover:text-[#000000] dark:hover:bg-white/10 dark:hover:text-white"
            >
              <X className="size-4" aria-hidden="true" />
            </button>

            <EquipmentBooking equipment={bookingEquipment} />
          </div>
        </div>
      )}
    </div>
  )
}

export default CustomerFavourites
