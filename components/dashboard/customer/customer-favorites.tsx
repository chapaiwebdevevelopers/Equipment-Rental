"use client"

import { useCallback, useEffect, useState } from "react"
import Link from "next/link"
import {
  AlertCircle,
  ArrowRight,
  Heart,
  HeartOff,
  Layers,
  Loader2,
  MapPin,
  RefreshCw,
  Trash2,
  Wrench,
} from "lucide-react"

import { Button, buttonVariants } from "@/components/ui/button"
import { removeFavorite } from "@/lib/actions/actions"
import { getMethodApi } from "@/lib/api/equipment"
import { authClient } from "@/lib/auth-client"
import { isValidHttpUrl } from "@/lib/auth/validation"
import { getEquipmentAvailability } from "@/lib/equipment-display"
import { toast } from "@/lib/toast"
import { cn } from "@/lib/utils"
import type { FavoriteItem, FavoriteRecord } from "@/type"

type FavoritesApiResponse =
  FavoriteRecord[] | { data?: FavoriteRecord[]; favorites?: FavoriteRecord[] }

function normalizeFavorites(raw: FavoritesApiResponse): FavoriteItem[] {
  const list = Array.isArray(raw)
    ? raw
    : Array.isArray(raw?.data)
      ? raw.data
      : Array.isArray(raw?.favorites)
        ? raw.favorites
        : []

  return list.flatMap((record) => {
    const equipment = record.equipment
    if (!equipment) return []

    const equipmentId = String(
      record.equipmentId || equipment.id || equipment._id || ""
    )

    return [
      {
        id: String(record.id || record._id || equipmentId),
        userId: record.userId,
        equipmentId,
        createdAt: record.createdAt,
        equipment: {
          ...equipment,
          id: equipment.id || equipment._id || equipmentId,
          rentalPrice: Number(equipment.rentalPrice ?? 0),
          availableQuantity: Number(equipment.availableQuantity ?? 0),
        },
      },
    ]
  })
}

export function CustomerFavorites() {
  const { data: session, isPending } = authClient.useSession()
  const userId = session?.user?.id ?? ""

  const [favorites, setFavorites] = useState<FavoriteItem[]>([])
  const [isLoading, setIsLoading] = useState(false)
  const [fetchError, setFetchError] = useState<string | null>(null)
  const [removingId, setRemovingId] = useState<string | null>(null)

  const loadFavorites = useCallback(async () => {
    if (!userId) {
      setFavorites([])
      return
    }

    setIsLoading(true)
    setFetchError(null)
    try {
      const response = await getMethodApi<FavoritesApiResponse>(
        `favorites?userId=${encodeURIComponent(userId)}`
      )
      setFavorites(normalizeFavorites(response))
    } catch (error) {
      console.error("Failed to load favorites:", error)
      setFavorites([])
      setFetchError(
        error instanceof Error
          ? error.message
          : "Unable to load your saved equipment."
      )
    } finally {
      setIsLoading(false)
    }
  }, [userId])

  useEffect(() => {
    if (isPending || !userId) return

    let cancelled = false
    Promise.resolve().then(() => {
      if (!cancelled) {
        void loadFavorites()
      }
    })

    return () => {
      cancelled = true
    }
  }, [isPending, userId, loadFavorites])

  async function handleRemove(equipmentId: string) {
    if (!userId) return

    setRemovingId(equipmentId)
    try {
      await removeFavorite(userId, equipmentId)
      setFavorites((prev) =>
        prev.filter((favorite) => favorite.equipmentId !== equipmentId)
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

  if (isPending) {
    return (
      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-3">
        {Array.from({ length: 3 }).map((_, index) => (
          <div
            key={index}
            className="overflow-hidden rounded-3xl border border-[#d9d9d9] bg-white dark:border-white/15 dark:bg-[#1e1e1e]"
          >
            <div className="aspect-[4/3] animate-pulse bg-[#d9d9d9]/50 dark:bg-white/10" />
            <div className="space-y-3 p-5">
              <div className="h-4 w-3/4 animate-pulse rounded bg-[#d9d9d9]/60 dark:bg-white/10" />
              <div className="h-3 w-1/2 animate-pulse rounded bg-[#d9d9d9]/60 dark:bg-white/10" />
              <div className="h-10 w-full animate-pulse rounded-full bg-[#d9d9d9]/60 dark:bg-white/10" />
            </div>
          </div>
        ))}
      </div>
    )
  }

  if (!userId) {
    return (
      <div className="flex flex-col items-center gap-4 rounded-3xl border border-[#d9d9d9] bg-white px-6 py-14 text-center dark:border-white/15 dark:bg-[#1e1e1e]">
        <span className="flex size-12 items-center justify-center rounded-2xl bg-[#b7555a]/10 text-[#b7555a]">
          <Heart className="size-6" aria-hidden="true" />
        </span>
        <div className="space-y-1">
          <p className="text-base font-semibold text-[#000000] dark:text-white">
            Sign in to see your favorites
          </p>
          <p className="max-w-md text-sm text-[#979797]">
            Save equipment you like and they will appear here on your customer
            dashboard.
          </p>
        </div>
        <Link
          href="/login?callbackUrl=%2Fdashboard%2Fcustomer"
          className={cn(
            buttonVariants({ size: "lg" }),
            "h-10 rounded-full bg-[#b7555a] px-5 text-sm font-semibold text-white hover:bg-[#b7555a]/90"
          )}
        >
          Log in to continue
          <ArrowRight className="size-4" aria-hidden="true" />
        </Link>
      </div>
    )
  }

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2 text-sm text-[#979797]">
          <Heart
            className="size-4 fill-[#b7555a] text-[#b7555a]"
            aria-hidden="true"
          />
          <span>
            {isLoading
              ? "Loading saved equipment..."
              : `${favorites.length} saved item${
                  favorites.length === 1 ? "" : "s"
                }`}
          </span>
        </div>

        <Button
          type="button"
          variant="outline"
          size="sm"
          onClick={() => void loadFavorites()}
          disabled={isLoading}
          className="h-9 rounded-lg border-[#d9d9d9] px-3.5 text-xs font-medium text-[#000000] hover:border-[#b7555a] hover:text-[#b7555a] dark:border-white/15 dark:text-white"
        >
          <RefreshCw
            className={cn("size-3.5", isLoading && "animate-spin")}
            aria-hidden="true"
          />
          Refresh
        </Button>
      </div>

      {fetchError && (
        <div
          role="alert"
          className="flex items-start gap-2.5 rounded-2xl border border-[#b7555a]/30 bg-[#ff3c002b]/30 px-4 py-3 text-sm text-[#b7555a] dark:bg-[#b7555a]/15 dark:text-[#ff9aa0]"
        >
          <AlertCircle className="mt-0.5 size-4 shrink-0" aria-hidden="true" />
          <span>{fetchError}</span>
        </div>
      )}

      {isLoading && favorites.length === 0 ? (
        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-3">
          {Array.from({ length: 3 }).map((_, index) => (
            <div
              key={index}
              className="overflow-hidden rounded-3xl border border-[#d9d9d9] bg-white dark:border-white/15 dark:bg-[#1e1e1e]"
            >
              <div className="aspect-[4/3] animate-pulse bg-[#d9d9d9]/50 dark:bg-white/10" />
              <div className="space-y-3 p-5">
                <div className="h-4 w-3/4 animate-pulse rounded bg-[#d9d9d9]/60 dark:bg-white/10" />
                <div className="h-3 w-1/2 animate-pulse rounded bg-[#d9d9d9]/60 dark:bg-white/10" />
                <div className="h-10 w-full animate-pulse rounded-full bg-[#d9d9d9]/60 dark:bg-white/10" />
              </div>
            </div>
          ))}
        </div>
      ) : favorites.length === 0 && !fetchError ? (
        <div className="flex flex-col items-center gap-3 rounded-3xl border border-[#d9d9d9] bg-white px-6 py-14 text-center dark:border-white/15 dark:bg-[#1e1e1e]">
          <span className="flex size-12 items-center justify-center rounded-2xl bg-[#b7555a]/10 text-[#b7555a]">
            <Heart className="size-6" aria-hidden="true" />
          </span>
          <div className="space-y-1">
            <p className="text-base font-semibold text-[#000000] dark:text-white">
              No favorites yet
            </p>
            <p className="max-w-md text-sm text-[#979797]">
              Browse the catalog and tap “Add to Favorites” on any equipment to
              save it here.
            </p>
          </div>
          <Link
            href="/equipments"
            className={cn(
              buttonVariants({ size: "lg" }),
              "mt-1 h-10 rounded-full bg-[#b7555a] px-5 text-sm font-semibold text-white hover:bg-[#b7555a]/90"
            )}
          >
            Browse Equipment
            <ArrowRight className="size-4" aria-hidden="true" />
          </Link>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-3">
          {favorites.map((favorite) => {
            const item = favorite.equipment
            const availability = getEquipmentAvailability(item)
            const validImage = Boolean(
              item.imageUrl && isValidHttpUrl(item.imageUrl)
            )
            const isRemoving = removingId === favorite.equipmentId

            return (
              <article
                key={favorite.id}
                className="group flex flex-col overflow-hidden rounded-3xl border border-[#d9d9d9] bg-white shadow-xs transition-all hover:-translate-y-0.5 hover:border-[#b7555a]/40 hover:shadow-md dark:border-white/15 dark:bg-[#1e1e1e]"
              >
                <div className="relative aspect-[4/3] w-full overflow-hidden bg-[#f5f5f5] dark:bg-[#0d0d0d]">
                  {validImage ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img
                      src={item.imageUrl}
                      alt={item.name}
                      className="size-full object-cover transition-transform duration-300 group-hover:scale-105"
                    />
                  ) : (
                    <div className="flex size-full flex-col items-center justify-center gap-2 text-[#979797]">
                      <Wrench className="size-8" aria-hidden="true" />
                      <span className="text-xs">No image available</span>
                    </div>
                  )}

                  <span className="absolute top-3 left-3 inline-flex max-w-[60%] items-center gap-1.5 truncate rounded-full border border-white/20 bg-[#0d0d0d]/75 px-2.5 py-1 text-[11px] font-semibold text-white backdrop-blur-sm">
                    <Layers className="size-3 shrink-0" aria-hidden="true" />
                    <span className="truncate">{item.category}</span>
                  </span>

                  <span
                    className={cn(
                      "absolute top-3 right-3 inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-[11px] font-semibold backdrop-blur-sm",
                      availability.badgeClass
                    )}
                  >
                    <span
                      aria-hidden="true"
                      className={cn(
                        "size-1.5 rounded-full",
                        availability.dotClass
                      )}
                    />
                    {availability.label}
                  </span>
                </div>

                <div className="flex flex-1 flex-col gap-4 p-5">
                  <div className="space-y-1.5">
                    <h2 className="line-clamp-2 text-base font-semibold text-[#000000] dark:text-white">
                      {item.name}
                    </h2>
                    <p className="flex items-center gap-1.5 text-xs text-[#979797]">
                      <MapPin
                        className="size-3.5 shrink-0 text-[#b7555a]"
                        aria-hidden="true"
                      />
                      <span className="truncate">
                        {item.location || "Location not specified"}
                      </span>
                    </p>
                  </div>

                  <div className="mt-auto space-y-3">
                    <div className="rounded-2xl border border-[#d9d9d9]/80 bg-[#f5f5f5] px-3.5 py-3 dark:border-white/10 dark:bg-[#0d0d0d]">
                      <p className="text-[10px] font-semibold tracking-wider text-[#979797] uppercase">
                        Rental Price
                      </p>
                      <p className="mt-0.5 text-lg font-bold text-[#b7555a]">
                        ${item.rentalPrice.toFixed(2)}
                        <span className="text-xs font-medium text-[#979797]">
                          {" "}
                          / {item.rentalType}
                        </span>
                      </p>
                    </div>

                    <div className="grid grid-cols-2 gap-2">
                      <Link
                        href={`/equipments/${encodeURIComponent(
                          item.id || item._id || favorite.equipmentId
                        )}`}
                        className={cn(
                          buttonVariants({ variant: "outline", size: "lg" }),
                          "h-10 rounded-full border-[#d9d9d9] px-3 text-xs font-semibold text-[#000000] hover:border-[#b7555a] hover:text-[#b7555a] dark:border-white/15 dark:text-white"
                        )}
                      >
                        View Details
                      </Link>

                      <Button
                        type="button"
                        variant="destructive"
                        onClick={() => void handleRemove(favorite.equipmentId)}
                        disabled={isRemoving}
                        className="h-10 rounded-full px-3 text-xs font-semibold"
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
                </div>
              </article>
            )
          })}
        </div>
      )}

      {fetchError && favorites.length === 0 && (
        <div className="flex justify-center">
          <Button
            type="button"
            variant="outline"
            onClick={() => void loadFavorites()}
            disabled={isLoading}
            className="h-9 rounded-full border-[#d9d9d9] px-4 text-xs font-medium text-[#000000] hover:border-[#b7555a] hover:text-[#b7555a] dark:border-white/15 dark:text-white"
          >
            <HeartOff className="size-3.5" aria-hidden="true" />
            Try again
          </Button>
        </div>
      )}
    </div>
  )
}
