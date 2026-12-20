"use client"

import { useCallback, useEffect, useRef, useState } from "react"
import Link from "next/link"
import {
  AlertCircle,
  ArrowRight,
  ArrowUpDown,
  ChevronDown,
  DollarSign,
  Eye,
  Layers,
  MapPin,
  RefreshCw,
  RotateCcw,
  Search,
  SlidersHorizontal,
  Wrench,
  X,
} from "lucide-react"

import { Button, buttonVariants } from "@/components/ui/button"
import { EQUIPMENT_CATEGORIES } from "@/const/features"
import { RENTAL_TYPES } from "@/const/required"
import { getMethodApi } from "@/lib/api/equipment"
import { isValidHttpUrl } from "@/lib/auth/validation"
import { getEquipmentAvailability } from "@/lib/equipment-display"
import { cn } from "@/lib/utils"
import type {
  EquipmentCategory,
  EquipmentItem,
  PublicAvailabilityFilter,
  PublicEquipmentSort,
  RentalType,
} from "@/type"

type EquipmentsApiResponse =
  EquipmentItem[] | { data?: EquipmentItem[]; equipments?: EquipmentItem[] }

const SORT_OPTIONS: { value: PublicEquipmentSort; label: string }[] = [
  { value: "recent", label: "Recently Added" },
  { value: "price-asc", label: "Price: Low to High" },
  { value: "price-desc", label: "Price: High to Low" },
]

const AVAILABILITY_OPTIONS: {
  value: PublicAvailabilityFilter
  label: string
}[] = [
  { value: "Available", label: "Available" },
  { value: "Rented", label: "Rented" },
  { value: "Maintenance", label: "Maintenance" },
]

const SELECT_CLASS =
  "h-11 w-full rounded-xl border border-[#d9d9d9] bg-white px-3.5 text-sm text-[#000000] transition-colors outline-none focus:border-[#b7555a] focus:ring-3 focus:ring-[#b7555a]/15 disabled:opacity-60 dark:border-white/15 dark:bg-[#0d0d0d] dark:text-white"

function normalizeEquipments(raw: EquipmentsApiResponse): EquipmentItem[] {
  const list = Array.isArray(raw)
    ? raw
    : Array.isArray(raw?.data)
      ? raw.data
      : Array.isArray(raw?.equipments)
        ? raw.equipments
        : []

  return list.map((item) => ({
    ...item,
    id: item.id || item._id || "",
    rentalPrice: Number(item.rentalPrice ?? 0),
    availableQuantity: Number(item.availableQuantity ?? 0),
  }))
}

type EquipmentCatalogProps = {
  initialCategory?: EquipmentCategory | ""
}

export function EquipmentCatalog({
  initialCategory = "",
}: EquipmentCatalogProps) {
  const [searchInput, setSearchInput] = useState("")
  const [searchQuery, setSearchQuery] = useState("")
  const [category, setCategory] = useState<EquipmentCategory | "">(
    initialCategory
  )
  const [rentalType, setRentalType] = useState<RentalType | "">("")
  const [minPrice, setMinPrice] = useState("")
  const [maxPrice, setMaxPrice] = useState("")
  const [availability, setAvailability] = useState<
    PublicAvailabilityFilter | ""
  >("")
  const [sort, setSort] = useState<PublicEquipmentSort>("recent")
  const [isFiltersOpen, setIsFiltersOpen] = useState(false)

  const [equipments, setEquipments] = useState<EquipmentItem[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [fetchError, setFetchError] = useState<string | null>(null)
  const [selectedEquipment, setSelectedEquipment] =
    useState<EquipmentItem | null>(null)
  const requestIdRef = useRef(0)

  // Debounce search so the backend is not called on every keystroke.
  useEffect(() => {
    const timer = window.setTimeout(() => {
      setSearchQuery(searchInput.trim())
    }, 350)

    return () => window.clearTimeout(timer)
  }, [searchInput])

  useEffect(() => {
    if (!selectedEquipment) return

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setSelectedEquipment(null)
      }
    }

    window.addEventListener("keydown", handleKeyDown)
    return () => window.removeEventListener("keydown", handleKeyDown)
  }, [selectedEquipment])

  const loadEquipments = useCallback(async () => {
    const requestId = ++requestIdRef.current
    setFetchError(null)

    const trimmedMin = minPrice.trim()
    const trimmedMax = maxPrice.trim()
    const minValue = trimmedMin === "" ? undefined : Number(trimmedMin)
    const maxValue = trimmedMax === "" ? undefined : Number(trimmedMax)

    if (
      (minValue !== undefined &&
        (!Number.isFinite(minValue) || minValue < 0)) ||
      (maxValue !== undefined && (!Number.isFinite(maxValue) || maxValue < 0))
    ) {
      setEquipments([])
      setIsLoading(false)
      setFetchError("Please enter valid non-negative prices.")
      return
    }

    if (
      minValue !== undefined &&
      maxValue !== undefined &&
      minValue > maxValue
    ) {
      setEquipments([])
      setIsLoading(false)
      setFetchError("Minimum price cannot be greater than maximum price.")
      return
    }

    const params = new URLSearchParams()
    params.set("approved", "true")
    params.set("sort", sort)

    if (searchQuery) params.set("search", searchQuery)
    if (category) params.set("category", category)
    if (rentalType) params.set("rentalType", rentalType)
    if (minValue !== undefined) params.set("minPrice", String(minValue))
    if (maxValue !== undefined) params.set("maxPrice", String(maxValue))
    if (availability) params.set("availability", availability)

    setIsLoading(true)
    try {
      const response = await getMethodApi<EquipmentsApiResponse>(
        `equipments?${params.toString()}`
      )

      if (requestId !== requestIdRef.current) return
      setEquipments(normalizeEquipments(response))
    } catch (error) {
      if (requestId !== requestIdRef.current) return
      console.error("Failed to load equipments:", error)
      setEquipments([])
      setFetchError(
        error instanceof Error
          ? error.message
          : "Unable to load equipment from the server."
      )
    } finally {
      if (requestId === requestIdRef.current) {
        setIsLoading(false)
      }
    }
  }, [
    searchQuery,
    category,
    rentalType,
    minPrice,
    maxPrice,
    availability,
    sort,
  ])

  useEffect(() => {
    let cancelled = false

    Promise.resolve().then(() => {
      if (!cancelled) {
        void loadEquipments()
      }
    })

    return () => {
      cancelled = true
    }
  }, [loadEquipments])

  const hasActiveFilters = Boolean(
    searchInput.trim() ||
    category ||
    rentalType ||
    minPrice.trim() ||
    maxPrice.trim() ||
    availability ||
    sort !== "recent"
  )

  const activeFilterCount = [
    category,
    rentalType,
    availability,
    minPrice.trim(),
    maxPrice.trim(),
  ].filter(Boolean).length

  function handleClearFilters() {
    setSearchInput("")
    setSearchQuery("")
    setCategory("")
    setRentalType("")
    setMinPrice("")
    setMaxPrice("")
    setAvailability("")
    setSort("recent")
    setFetchError(null)
  }

  return (
    <div className="space-y-6">
      {/* Mobile filter toggle */}
      <div className="lg:hidden">
        <Button
          type="button"
          variant="outline"
          onClick={() => setIsFiltersOpen((open) => !open)}
          aria-expanded={isFiltersOpen}
          aria-controls="equipment-filter-sidebar"
          className="h-11 w-full justify-between rounded-full border-[#d9d9d9]/80 bg-white px-4 text-sm font-medium text-[#000000] shadow-sm hover:border-[#b7555a]/50 hover:text-[#b7555a] dark:border-white/15 dark:bg-[#1e1e1e] dark:text-white"
        >
          <span className="inline-flex items-center gap-2">
            <SlidersHorizontal className="size-4" aria-hidden="true" />
            Filters &amp; Search
            {activeFilterCount > 0 && (
              <span className="inline-flex size-5 items-center justify-center rounded-full bg-[#b7555a] text-[11px] font-semibold text-white">
                {activeFilterCount}
              </span>
            )}
          </span>
          <ChevronDown
            className={cn(
              "size-4 transition-transform",
              isFiltersOpen && "rotate-180"
            )}
            aria-hidden="true"
          />
        </Button>
      </div>

      {/* Catalog layout: sidebar + results */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-[280px_minmax(0,1fr)]">
        <aside
          id="equipment-filter-sidebar"
          className={cn(
            "lg:sticky lg:top-24 lg:block lg:self-start",
            isFiltersOpen ? "block" : "hidden"
          )}
        >
          <div className="space-y-4 rounded-3xl border border-[#d9d9d9] bg-white p-5 shadow-xs dark:border-white/15 dark:bg-[#1e1e1e]">
            {/* Search */}
            <div className="space-y-1.5">
              <label
                htmlFor="equipment-search"
                className="block text-xs font-semibold tracking-wider text-[#979797] uppercase"
              >
                Search Equipment
              </label>
              <div className="relative">
                <Search
                  className="pointer-events-none absolute top-1/2 left-3.5 size-4 -translate-y-1/2 text-[#979797]"
                  aria-hidden="true"
                />
                <input
                  id="equipment-search"
                  type="search"
                  value={searchInput}
                  onChange={(e) => setSearchInput(e.target.value)}
                  placeholder="Name or location..."
                  className="h-11 w-full rounded-xl border border-[#d9d9d9] bg-white pr-4 pl-10 text-sm text-[#000000] transition-colors outline-none placeholder:text-[#979797] focus:border-[#b7555a] focus:ring-3 focus:ring-[#b7555a]/15 dark:border-white/15 dark:bg-[#0d0d0d] dark:text-white"
                />
              </div>
            </div>

            <div className="flex items-center justify-between gap-3 border-b border-[#d9d9d9]/70 pb-4 dark:border-white/10">
              <span className="inline-flex items-center gap-2 text-xs font-semibold tracking-wider text-[#979797] uppercase">
                <SlidersHorizontal className="size-3.5" aria-hidden="true" />
                Filters
                {activeFilterCount > 0 && (
                  <span className="inline-flex size-5 items-center justify-center rounded-full bg-[#b7555a] text-[11px] font-semibold text-white">
                    {activeFilterCount}
                  </span>
                )}
              </span>
              <button
                type="button"
                onClick={() => setIsFiltersOpen(false)}
                aria-label="Close filters"
                className="rounded-lg p-1 text-[#979797] hover:bg-[#d9d9d9]/40 hover:text-[#000000] lg:hidden dark:hover:bg-white/10 dark:hover:text-white"
              >
                <X className="size-4" aria-hidden="true" />
              </button>
            </div>

            <div className="space-y-4">
              {/* Category */}
              <div className="space-y-1.5">
                <label
                  htmlFor="filter-category"
                  className="block text-xs font-medium text-[#979797]"
                >
                  Equipment Category
                </label>
                <select
                  id="filter-category"
                  value={category}
                  onChange={(e) =>
                    setCategory(e.target.value as EquipmentCategory | "")
                  }
                  className={SELECT_CLASS}
                >
                  <option value="">All Categories</option>
                  {EQUIPMENT_CATEGORIES.map((item) => (
                    <option key={item} value={item}>
                      {item}
                    </option>
                  ))}
                </select>
              </div>

              {/* Rental Type */}
              <div className="space-y-1.5">
                <label
                  htmlFor="filter-rental-type"
                  className="block text-xs font-medium text-[#979797]"
                >
                  Rental Type
                </label>
                <select
                  id="filter-rental-type"
                  value={rentalType}
                  onChange={(e) =>
                    setRentalType(e.target.value as RentalType | "")
                  }
                  className={SELECT_CLASS}
                >
                  <option value="">All Rental Types</option>
                  {RENTAL_TYPES.map((item) => (
                    <option key={item} value={item}>
                      {item}
                    </option>
                  ))}
                </select>
              </div>

              {/* Availability */}
              <div className="space-y-1.5">
                <label
                  htmlFor="filter-availability"
                  className="block text-xs font-medium text-[#979797]"
                >
                  Availability
                </label>
                <select
                  id="filter-availability"
                  value={availability}
                  onChange={(e) =>
                    setAvailability(
                      e.target.value as PublicAvailabilityFilter | ""
                    )
                  }
                  className={SELECT_CLASS}
                >
                  <option value="">All Availability</option>
                  {AVAILABILITY_OPTIONS.map((option) => (
                    <option key={option.value} value={option.value}>
                      {option.label}
                    </option>
                  ))}
                </select>
              </div>

              {/* Min Price */}
              <div className="space-y-1.5">
                <label
                  htmlFor="filter-min-price"
                  className="block text-xs font-medium text-[#979797]"
                >
                  Min Price
                </label>
                <div className="relative">
                  <DollarSign
                    className="pointer-events-none absolute top-1/2 left-3.5 size-4 -translate-y-1/2 text-[#979797]"
                    aria-hidden="true"
                  />
                  <input
                    id="filter-min-price"
                    type="number"
                    min="0"
                    step="0.01"
                    value={minPrice}
                    onChange={(e) => setMinPrice(e.target.value)}
                    placeholder="0.00"
                    className="h-11 w-full rounded-xl border border-[#d9d9d9] bg-white pr-4 pl-9 text-sm text-[#000000] transition-colors outline-none placeholder:text-[#979797] focus:border-[#b7555a] focus:ring-3 focus:ring-[#b7555a]/15 dark:border-white/15 dark:bg-[#0d0d0d] dark:text-white"
                  />
                </div>
              </div>

              {/* Max Price */}
              <div className="space-y-1.5">
                <label
                  htmlFor="filter-max-price"
                  className="block text-xs font-medium text-[#979797]"
                >
                  Max Price
                </label>
                <div className="relative">
                  <DollarSign
                    className="pointer-events-none absolute top-1/2 left-3.5 size-4 -translate-y-1/2 text-[#979797]"
                    aria-hidden="true"
                  />
                  <input
                    id="filter-max-price"
                    type="number"
                    min="0"
                    step="0.01"
                    value={maxPrice}
                    onChange={(e) => setMaxPrice(e.target.value)}
                    placeholder="Any"
                    className="h-11 w-full rounded-xl border border-[#d9d9d9] bg-white pr-4 pl-9 text-sm text-[#000000] transition-colors outline-none placeholder:text-[#979797] focus:border-[#b7555a] focus:ring-3 focus:ring-[#b7555a]/15 dark:border-white/15 dark:bg-[#0d0d0d] dark:text-white"
                  />
                </div>
              </div>
            </div>

            <Button
              type="button"
              variant="outline"
              onClick={handleClearFilters}
              disabled={!hasActiveFilters}
              className="h-10 w-full rounded-xl border-[#d9d9d9] text-sm font-medium text-[#000000] hover:border-[#b7555a] hover:text-[#b7555a] dark:border-white/15 dark:text-white"
            >
              <RotateCcw className="size-4" aria-hidden="true" />
              Clear Filters
            </Button>
          </div>
        </aside>

        <div className="min-w-0 space-y-6">
          {/* Results summary */}
          <div className="flex flex-wrap items-center justify-between gap-3">
            <p className="text-sm text-[#979797]">
              {isLoading
                ? "Loading equipment..."
                : `Showing ${equipments.length} equipment`}
            </p>
            <div className="flex w-full items-center gap-2 sm:w-auto">
              <div className="relative flex-1 sm:w-52 sm:flex-none">
                <label htmlFor="equipment-sort" className="sr-only">
                  Sort By
                </label>
                <ArrowUpDown
                  className="pointer-events-none absolute top-1/2 left-3.5 size-3.5 -translate-y-1/2 text-[#b7555a]"
                  aria-hidden="true"
                />
                <select
                  id="equipment-sort"
                  value={sort}
                  onChange={(e) =>
                    setSort(e.target.value as PublicEquipmentSort)
                  }
                  className="h-9 w-full appearance-none rounded-lg border border-[#d9d9d9] bg-white pr-8 pl-9 text-xs font-medium text-[#000000] transition-colors outline-none hover:border-[#b7555a]/50 focus:border-[#b7555a] focus:ring-3 focus:ring-[#b7555a]/15 dark:border-white/15 dark:bg-[#1e1e1e] dark:text-white"
                >
                  {SORT_OPTIONS.map((option) => (
                    <option key={option.value} value={option.value}>
                      {option.label}
                    </option>
                  ))}
                </select>
                <ChevronDown
                  className="pointer-events-none absolute top-1/2 right-2.5 size-3.5 -translate-y-1/2 text-[#979797]"
                  aria-hidden="true"
                />
              </div>

              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() => void loadEquipments()}
                disabled={isLoading}
                className="h-9 shrink-0 rounded-lg border-[#d9d9d9] px-3.5 text-xs font-medium text-[#000000] hover:border-[#b7555a] hover:text-[#b7555a] dark:border-white/15 dark:text-white"
              >
                <RefreshCw
                  className={cn("size-3.5", isLoading && "animate-spin")}
                  aria-hidden="true"
                />
                Refresh
              </Button>
            </div>
          </div>

          {fetchError && (
            <div
              role="alert"
              className="flex items-start gap-2.5 rounded-2xl border border-[#b7555a]/30 bg-[#ff3c002b]/30 px-4 py-3 text-sm text-[#b7555a] dark:bg-[#b7555a]/15 dark:text-[#ff9aa0]"
            >
              <AlertCircle
                className="mt-0.5 size-4 shrink-0"
                aria-hidden="true"
              />
              <span>{fetchError}</span>
            </div>
          )}

          {/* Loading state */}
          {isLoading ? (
            <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-3">
              {Array.from({ length: 6 }).map((_, index) => (
                <div
                  key={index}
                  className="overflow-hidden rounded-3xl border border-[#d9d9d9] bg-white dark:border-white/15 dark:bg-[#1e1e1e]"
                >
                  <div className="aspect-[4/3] animate-pulse bg-[#d9d9d9]/50 dark:bg-white/10" />
                  <div className="space-y-3 p-5">
                    <div className="h-4 w-3/4 animate-pulse rounded bg-[#d9d9d9]/60 dark:bg-white/10" />
                    <div className="h-3 w-1/2 animate-pulse rounded bg-[#d9d9d9]/60 dark:bg-white/10" />
                    <div className="h-8 w-full animate-pulse rounded-full bg-[#d9d9d9]/60 dark:bg-white/10" />
                  </div>
                </div>
              ))}
            </div>
          ) : equipments.length === 0 ? (
            /* Empty state */
            <div className="flex flex-col items-center gap-3 rounded-3xl border border-[#d9d9d9] bg-white px-6 py-14 text-center dark:border-white/15 dark:bg-[#1e1e1e]">
              <span className="flex size-12 items-center justify-center rounded-2xl bg-[#b7555a]/10 text-[#b7555a]">
                <Wrench className="size-6" aria-hidden="true" />
              </span>
              <div className="space-y-1">
                <p className="text-base font-semibold text-[#000000] dark:text-white">
                  No equipment found
                </p>
                <p className="max-w-md text-sm text-[#979797]">
                  {hasActiveFilters
                    ? "Try adjusting your search, filters, or price range to find more equipment."
                    : "There are no approved equipment listings available right now."}
                </p>
              </div>
              {hasActiveFilters && (
                <Button
                  type="button"
                  variant="outline"
                  onClick={handleClearFilters}
                  className="mt-1 h-9 rounded-full border-[#d9d9d9] px-4 text-xs font-medium text-[#000000] hover:border-[#b7555a] hover:text-[#b7555a] dark:border-white/15 dark:text-white"
                >
                  <RotateCcw className="size-3.5" aria-hidden="true" />
                  Clear Filters
                </Button>
              )}
            </div>
          ) : (
            /* Equipment grid */
            <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-3">
              {equipments.map((item, index) => {
                const rowId = item.id || item._id || `${item.name}-${index}`
                const availabilityDisplay = getEquipmentAvailability(item)
                const validImage = Boolean(
                  item.imageUrl && isValidHttpUrl(item.imageUrl)
                )

                return (
                  <article
                    key={rowId}
                    className="group flex flex-col overflow-hidden rounded-3xl border border-[#d9d9d9] bg-white shadow-xs transition-all hover:-translate-y-0.5 hover:border-[#b7555a]/40 hover:shadow-md dark:border-white/15 dark:bg-[#1e1e1e]"
                  >
                    {/* Image */}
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

                      {/* Category badge */}
                      <span className="absolute top-3 left-3 inline-flex max-w-[60%] items-center gap-1.5 truncate rounded-full border border-white/20 bg-[#0d0d0d]/75 px-2.5 py-1 text-[11px] font-semibold text-white backdrop-blur-sm">
                        <Layers
                          className="size-3 shrink-0"
                          aria-hidden="true"
                        />
                        <span className="truncate">{item.category}</span>
                      </span>

                      {/* Availability badge */}
                      <span
                        className={cn(
                          "absolute top-3 right-3 inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-[11px] font-semibold backdrop-blur-sm",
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
                    </div>

                    {/* Card body */}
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
                          <Button
                            type="button"
                            variant="outline"
                            onClick={() => setSelectedEquipment(item)}
                            className="h-10 rounded-full border-[#d9d9d9] px-3 text-xs font-semibold text-[#000000] hover:border-[#b7555a] hover:text-[#b7555a] dark:border-white/15 dark:text-white"
                          >
                            <Eye className="size-3.5" aria-hidden="true" />
                            Quick View
                          </Button>

                          <Link
                            href={`/equipments/${encodeURIComponent(
                              item.id || item._id || ""
                            )}`}
                            className={cn(
                              buttonVariants({ size: "default" }),
                              "h-10 rounded-full bg-[#b7555a] px-3 text-xs font-semibold text-white shadow-sm shadow-[#b7555a]/20 transition-all hover:bg-[#b7555a]/90"
                            )}
                          >
                            View Details
                            <ArrowRight
                              className="size-3.5"
                              aria-hidden="true"
                            />
                          </Link>
                        </div>
                      </div>
                    </div>
                  </article>
                )
              })}
            </div>
          )}
        </div>
      </div>

      {/* Quick View Modal */}
      {selectedEquipment && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="public-equipment-details-title"
          onClick={() => setSelectedEquipment(null)}
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 backdrop-blur-xs"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-3xl border border-[#d9d9d9] bg-white p-6 shadow-xl dark:border-white/15 dark:bg-[#1e1e1e]"
          >
            <div className="flex items-start justify-between gap-4 border-b border-[#d9d9d9]/70 pb-4 dark:border-white/10">
              <div className="min-w-0">
                <span className="inline-flex items-center gap-1.5 text-xs font-semibold tracking-wider text-[#b7555a] uppercase">
                  <Eye className="size-3.5" aria-hidden="true" />
                  Quick View · {selectedEquipment.category}
                </span>
                <h2
                  id="public-equipment-details-title"
                  className="text-lg font-bold text-[#000000] dark:text-white"
                >
                  {selectedEquipment.name}
                </h2>
              </div>

              <button
                type="button"
                onClick={() => setSelectedEquipment(null)}
                aria-label="Close details"
                className="rounded-lg p-1.5 text-[#979797] hover:bg-[#d9d9d9]/40 hover:text-[#000000] dark:hover:bg-white/10 dark:hover:text-white"
              >
                <X className="size-4" aria-hidden="true" />
              </button>
            </div>

            <div className="mt-4 space-y-4 text-sm">
              {selectedEquipment.imageUrl &&
                isValidHttpUrl(selectedEquipment.imageUrl) && (
                  <div className="aspect-[16/9] overflow-hidden rounded-2xl border border-[#d9d9d9] dark:border-white/10">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={selectedEquipment.imageUrl}
                      alt={selectedEquipment.name}
                      className="size-full object-cover"
                    />
                  </div>
                )}

              <div className="grid grid-cols-2 gap-3 rounded-2xl bg-[#f5f5f5] p-3.5 text-xs dark:bg-[#0d0d0d]">
                <div>
                  <span className="text-[#979797]">Rental Price</span>
                  <p className="font-semibold text-[#000000] dark:text-white">
                    ${selectedEquipment.rentalPrice.toFixed(2)} /{" "}
                    {selectedEquipment.rentalType}
                  </p>
                </div>
                <div>
                  <span className="text-[#979797]">Rental Type</span>
                  <p className="font-semibold text-[#000000] dark:text-white">
                    {selectedEquipment.rentalType}
                  </p>
                </div>
                <div>
                  <span className="text-[#979797]">Availability</span>
                  <p className="font-semibold text-[#000000] dark:text-white">
                    {getEquipmentAvailability(selectedEquipment).label}
                  </p>
                </div>
                <div>
                  <span className="text-[#979797]">Available Quantity</span>
                  <p className="font-semibold text-[#000000] dark:text-white">
                    {selectedEquipment.availableQuantity}
                  </p>
                </div>
                <div>
                  <span className="text-[#979797]">Condition</span>
                  <p className="font-semibold text-[#000000] dark:text-white">
                    {selectedEquipment.condition}
                  </p>
                </div>
                <div>
                  <span className="text-[#979797]">Brand &amp; Model</span>
                  <p className="font-semibold text-[#000000] dark:text-white">
                    {[selectedEquipment.brand, selectedEquipment.model]
                      .filter(Boolean)
                      .join(" • ") || "—"}
                  </p>
                </div>
                <div className="col-span-2">
                  <span className="text-[#979797]">Location</span>
                  <p className="font-semibold text-[#000000] dark:text-white">
                    {selectedEquipment.location || "Location not specified"}
                  </p>
                </div>
              </div>

              {selectedEquipment.description && (
                <div className="space-y-1">
                  <p className="text-xs font-semibold text-[#979797] uppercase">
                    Description
                  </p>
                  <p className="text-sm leading-relaxed text-[#000000]/85 dark:text-white/85">
                    {selectedEquipment.description}
                  </p>
                </div>
              )}

              {selectedEquipment.termsAndConditions && (
                <div className="space-y-1">
                  <p className="text-xs font-semibold text-[#979797] uppercase">
                    Rental Terms &amp; Conditions
                  </p>
                  <p className="text-sm leading-relaxed text-[#000000]/85 dark:text-white/85">
                    {selectedEquipment.termsAndConditions}
                  </p>
                </div>
              )}

              <Link
                href={`/equipments/${encodeURIComponent(
                  selectedEquipment.id || selectedEquipment._id || ""
                )}`}
                className={cn(
                  buttonVariants({ size: "lg" }),
                  "h-11 w-full rounded-full bg-[#b7555a] text-sm font-semibold text-white shadow-md shadow-[#b7555a]/25 transition-all hover:bg-[#b7555a]/90"
                )}
              >
                View Full Details
                <ArrowRight className="size-4" aria-hidden="true" />
              </Link>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
