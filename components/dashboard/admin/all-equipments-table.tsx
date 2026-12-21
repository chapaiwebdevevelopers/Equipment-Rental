"use client"

import { useCallback, useEffect, useState } from "react"
import {
  AlertCircle,
  Check,
  Loader2,
  Pencil,
  RefreshCw,
  Search,
  ShieldCheck,
  Trash2,
  Wrench,
  X,
} from "lucide-react"

import { AddEquipmentForm } from "@/components/dashboard/owner/equipments/add-equipment-form"
import { Button } from "@/components/ui/button"
import { DEFAULT_EQUIPMENT_STATUS, EQUIPMENT_STATUSES } from "@/const/required"
import { deleteEquipment, updateEquipmentApi } from "@/lib/actions/actions"
import { getMethodApi } from "@/lib/api/equipment"
import { toast } from "@/lib/toast"
import { cn } from "@/lib/utils"
import type { EquipmentItem, EquipmentStatus } from "@/type"

type EquipmentApiItem = Omit<EquipmentItem, "status"> & { status?: string }

type EquipmentsApiResponse =
  | EquipmentApiItem[]
  | { data?: EquipmentApiItem[]; equipments?: EquipmentApiItem[] }

const ADMIN_EQUIPMENT_STATUSES = ["Pending", "Approved", "Rejected"] as const

type AdminEquipmentStatus = (typeof ADMIN_EQUIPMENT_STATUSES)[number]

function isValidEquipmentStatus(value: unknown): value is EquipmentStatus {
  return (
    typeof value === "string" &&
    (EQUIPMENT_STATUSES as readonly string[]).includes(value)
  )
}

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
    status: isValidEquipmentStatus(item.status)
      ? item.status
      : DEFAULT_EQUIPMENT_STATUS,
    rentalPrice: Number(item.rentalPrice ?? 0),
    availableQuantity: Number(item.availableQuantity ?? 0),
  }))
}

function getStatusBadgeClass(status: EquipmentStatus): string {
  switch (status) {
    case "Approved":
    case "Available":
      return "border-emerald-500/30 bg-emerald-500/10 text-emerald-700 dark:text-emerald-300"
    case "Rented":
      return "border-sky-500/30 bg-sky-500/10 text-sky-700 dark:text-sky-300"
    case "Maintenance":
      return "border-[#979797]/40 bg-[#979797]/15 text-[#000000] dark:text-white/80"
    case "Rejected":
      return "border-[#b7555a]/40 bg-[#b7555a]/15 text-[#b7555a]"
    case "Pending":
    default:
      return "border-[#ffb700]/45 bg-[#ffb700]/20 text-[#000000] dark:text-[#ffb700]"
  }
}

export function AllEquipmentsTable() {
  const [equipments, setEquipments] = useState<EquipmentItem[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [fetchError, setFetchError] = useState<string | null>(null)
  const [searchQuery, setSearchQuery] = useState("")
  const [statusFilter, setStatusFilter] = useState<
    AdminEquipmentStatus | "All"
  >("All")
  const [busy, setBusy] = useState<{
    id: string
    action: "approve" | "reject" | "delete"
  } | null>(null)
  const [editingEquipment, setEditingEquipment] =
    useState<EquipmentItem | null>(null)

  const loadEquipments = useCallback(async () => {
    setIsLoading(true)
    setFetchError(null)
    try {
      const response = await getMethodApi<EquipmentsApiResponse>("equipments")
      setEquipments(normalizeEquipments(response))
    } catch (error) {
      console.error("Failed to load equipments:", error)
      setEquipments([])
      setFetchError(
        error instanceof Error
          ? error.message
          : "Unable to load equipments from server."
      )
    } finally {
      setIsLoading(false)
    }
  }, [])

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

  async function handleStatusChange(
    equipment: EquipmentItem,
    nextStatus: EquipmentStatus
  ) {
    const equipmentId = equipment.id || equipment._id || ""
    if (!equipmentId) return

    setBusy({
      id: equipmentId,
      action: nextStatus === "Approved" ? "approve" : "reject",
    })

    try {
      const result = await updateEquipmentApi({
        equipmentId,
        nextStatus,
      })

      if (result?.matchedCount === 1 || result?.modifiedCount === 1) {
        setEquipments((prev) =>
          prev.map((item) =>
            (item.id || item._id) === equipmentId
              ? { ...item, status: nextStatus }
              : item
          )
        )
        toast.success(`Equipment ${nextStatus.toLowerCase()}`, equipment.name)
      } else {
        toast.error(
          "Status update failed",
          result?.message || "The equipment could not be updated."
        )
      }
    } catch (error) {
      console.error("Failed to update equipment status:", error)
      toast.error(
        "Status update failed",
        error instanceof Error ? error.message : "Please try again."
      )
    } finally {
      setBusy(null)
    }
  }

  async function handleDelete(equipment: EquipmentItem) {
    const equipmentId = equipment.id || equipment._id || ""
    if (!equipmentId) return

    const shouldDelete = window.confirm(
      `Delete "${equipment.name}"? This action cannot be undone.`
    )
    if (!shouldDelete) return

    setBusy({ id: equipmentId, action: "delete" })

    try {
      const result = await deleteEquipment(equipmentId)

      if (result?.deletedCount) {
        setEquipments((prev) =>
          prev.filter((item) => (item.id || item._id) !== equipmentId)
        )
        setEditingEquipment((prev) =>
          prev && (prev.id || prev._id) === equipmentId ? null : prev
        )
        toast.success("Equipment deleted", equipment.name)
      } else {
        toast.error(
          "Failed to delete equipment",
          result?.message || "The equipment could not be deleted."
        )
      }
    } catch (error) {
      console.error("Failed to delete equipment:", error)
      toast.error(
        "Failed to delete equipment",
        error instanceof Error ? error.message : "Please try again."
      )
    } finally {
      setBusy(null)
    }
  }

  function renderActions(
    equipment: EquipmentItem,
    rowId: string,
    status: EquipmentStatus,
    showLabels: boolean
  ) {
    const isRowBusy = busy?.id === rowId
    const labelClass = showLabels ? "inline" : "hidden xl:inline"

    return (
      <div
        className={cn(
          "flex flex-wrap items-center gap-1.5",
          !showLabels && "justify-end"
        )}
      >
        <Button
          type="button"
          size="sm"
          variant="outline"
          onClick={() => void handleStatusChange(equipment, "Approved")}
          disabled={isRowBusy || status === "Approved"}
          aria-label={`Approve ${equipment.name}`}
          className="h-8 rounded-lg border-emerald-500/40 px-2 text-xs font-medium text-emerald-700 hover:border-emerald-500 hover:bg-emerald-500 hover:text-white dark:text-emerald-300 dark:hover:text-white"
        >
          {isRowBusy && busy?.action === "approve" ? (
            <Loader2 className="size-3.5 animate-spin" aria-hidden="true" />
          ) : (
            <Check className="size-3.5" aria-hidden="true" />
          )}
          <span className={labelClass}>Approve</span>
        </Button>

        <Button
          type="button"
          size="sm"
          variant="outline"
          onClick={() => void handleStatusChange(equipment, "Rejected")}
          disabled={isRowBusy || status === "Rejected"}
          aria-label={`Reject ${equipment.name}`}
          className="h-8 rounded-lg border-[#b7555a]/40 px-2 text-xs font-medium text-[#b7555a] hover:bg-[#b7555a] hover:text-white"
        >
          {isRowBusy && busy?.action === "reject" ? (
            <Loader2 className="size-3.5 animate-spin" aria-hidden="true" />
          ) : (
            <X className="size-3.5" aria-hidden="true" />
          )}
          <span className={labelClass}>Reject</span>
        </Button>

        <Button
          type="button"
          size="sm"
          variant="outline"
          onClick={() => setEditingEquipment(equipment)}
          disabled={isRowBusy}
          aria-label={`Update ${equipment.name}`}
          className="h-8 rounded-lg border-[#d9d9d9] px-2 text-xs font-medium text-[#000000] hover:border-[#ffb700] hover:bg-[#ffb700]/15 dark:border-white/15 dark:text-white"
        >
          <Pencil className="size-3.5" aria-hidden="true" />
          <span className={labelClass}>Update</span>
        </Button>

        <Button
          type="button"
          size="sm"
          variant="outline"
          onClick={() => void handleDelete(equipment)}
          disabled={isRowBusy}
          aria-label={`Delete ${equipment.name}`}
          className="h-8 rounded-lg border-[#b7555a]/40 px-2 text-xs font-medium text-[#b7555a] hover:bg-[#b7555a] hover:text-white"
        >
          {isRowBusy && busy?.action === "delete" ? (
            <Loader2 className="size-3.5 animate-spin" aria-hidden="true" />
          ) : (
            <Trash2 className="size-3.5" aria-hidden="true" />
          )}
          <span className={labelClass}>Delete</span>
        </Button>
      </div>
    )
  }

  const filteredEquipments = equipments.filter((item) => {
    const effectiveStatus = item.status ?? DEFAULT_EQUIPMENT_STATUS
    const matchesStatus =
      statusFilter === "All" || effectiveStatus === statusFilter
    const query = searchQuery.trim().toLowerCase()
    const matchesQuery =
      !query ||
      [item.name, item.category, item.location, item.brand, item.model]
        .filter(Boolean)
        .some((value) => value.toLowerCase().includes(query)) ||
      (item.ownerId ?? "").toLowerCase().includes(query)

    return matchesStatus && matchesQuery
  })

  const countByStatus = (status: AdminEquipmentStatus) =>
    equipments.filter(
      (item) => (item.status ?? DEFAULT_EQUIPMENT_STATUS) === status
    ).length

  const stats = [
    {
      label: "Total Equipment",
      value: equipments.length,
      icon: Wrench,
      tone: "bg-[#b7555a]/10 text-[#b7555a]",
    },
    {
      label: "Pending",
      value: countByStatus("Pending"),
      icon: AlertCircle,
      tone: "bg-[#ffb700]/20 text-[#8a6400] dark:text-[#ffb700]",
    },
    {
      label: "Approved",
      value: countByStatus("Approved"),
      icon: ShieldCheck,
      tone: "bg-emerald-500/10 text-emerald-700 dark:text-emerald-300",
    },
    {
      label: "Rejected",
      value: countByStatus("Rejected"),
      icon: X,
      tone: "bg-[#b7555a]/10 text-[#b7555a]",
    },
  ]

  const emptyState = (
    <div className="mx-auto flex max-w-sm flex-col items-center gap-3 py-12 text-center">
      <span className="flex size-12 items-center justify-center rounded-2xl bg-[#b7555a]/10 text-[#b7555a]">
        <Wrench className="size-6" aria-hidden="true" />
      </span>
      <div className="space-y-1">
        <p className="text-sm font-semibold text-[#000000] dark:text-white">
          No equipments found
        </p>
        <p className="text-xs text-[#979797]">
          {searchQuery || statusFilter !== "All"
            ? "Try adjusting your search or status filter."
            : "Equipment listings from every owner will appear here."}
        </p>
      </div>
    </div>
  )

  const loadingRows = (
    <div className="flex items-center justify-center gap-2 py-12 text-sm text-[#979797]">
      <Loader2 className="size-4 animate-spin" aria-hidden="true" />
      Loading equipments...
    </div>
  )

  return (
    <div className="space-y-4">
      {/* Summary cards */}
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        {stats.map((stat) => (
          <div
            key={stat.label}
            className="flex items-center gap-3 rounded-2xl border border-[#d9d9d9] bg-white p-3.5 shadow-xs transition-colors hover:border-[#b7555a]/40 sm:p-4 dark:border-white/15 dark:bg-[#1e1e1e]"
          >
            <span
              className={cn(
                "flex size-10 shrink-0 items-center justify-center rounded-xl",
                stat.tone
              )}
            >
              <stat.icon className="size-5" aria-hidden="true" />
            </span>
            <div className="min-w-0">
              <p className="truncate text-[11px] font-medium tracking-wide text-[#979797] uppercase">
                {stat.label}
              </p>
              <p className="text-xl font-bold text-[#000000] dark:text-white">
                {isLoading && equipments.length === 0 ? "—" : stat.value}
              </p>
            </div>
          </div>
        ))}
      </div>

      {/* Toolbar: search, status filter, refresh */}
      <div className="flex flex-col gap-3 rounded-2xl border border-[#d9d9d9] bg-white p-4 sm:flex-row sm:items-center sm:justify-between dark:border-white/15 dark:bg-[#1e1e1e]">
        <div className="relative flex-1 sm:max-w-xs">
          <Search
            className="pointer-events-none absolute top-1/2 left-3.5 size-4 -translate-y-1/2 text-[#979797]"
            aria-hidden="true"
          />
          <input
            type="search"
            value={searchQuery}
            onChange={(event) => setSearchQuery(event.target.value)}
            placeholder="Search equipment, category, owner..."
            aria-label="Search equipments"
            className="h-10 w-full rounded-xl border border-[#d9d9d9] bg-white pr-3.5 pl-10 text-sm text-[#000000] transition-colors outline-none placeholder:text-[#979797] focus:border-[#b7555a] focus:ring-3 focus:ring-[#b7555a]/15 dark:border-white/15 dark:bg-[#0d0d0d] dark:text-white"
          />
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <select
            value={statusFilter}
            onChange={(event) =>
              setStatusFilter(
                event.target.value as AdminEquipmentStatus | "All"
              )
            }
            aria-label="Filter by status"
            className="h-10 rounded-xl border border-[#d9d9d9] bg-white px-3 text-sm text-[#000000] outline-none focus:border-[#b7555a] focus:ring-3 focus:ring-[#b7555a]/15 dark:border-white/15 dark:bg-[#0d0d0d] dark:text-white"
          >
            <option value="All">All Statuses</option>
            {ADMIN_EQUIPMENT_STATUSES.map((status) => (
              <option key={status} value={status}>
                {status}
              </option>
            ))}
          </select>

          <Button
            type="button"
            variant="outline"
            onClick={() => void loadEquipments()}
            disabled={isLoading}
            className="h-10 rounded-xl border-[#d9d9d9] px-3.5 text-sm font-medium text-[#000000] hover:border-[#b7555a] hover:text-[#b7555a] dark:border-white/15 dark:text-white"
          >
            <RefreshCw
              className={cn("size-4", isLoading && "animate-spin")}
              aria-hidden="true"
            />
            Refresh
          </Button>
        </div>
      </div>

      {fetchError && (
        <div
          role="alert"
          className="flex items-center gap-2.5 rounded-2xl border border-[#b7555a]/30 bg-[#ff3c002b]/30 px-4 py-3 text-sm text-[#b7555a] dark:bg-[#b7555a]/15 dark:text-[#ff9aa0]"
        >
          <AlertCircle className="size-4 shrink-0" aria-hidden="true" />
          <span>{fetchError}</span>
        </div>
      )}

      {/* Mobile & Tablet Card View (< lg) */}
      <div className="space-y-3 lg:hidden">
        {isLoading ? (
          <div className="rounded-2xl border border-[#d9d9d9] bg-white dark:border-white/15 dark:bg-[#1e1e1e]">
            {loadingRows}
          </div>
        ) : filteredEquipments.length === 0 ? (
          <div className="rounded-2xl border border-[#d9d9d9] bg-white px-4 dark:border-white/15 dark:bg-[#1e1e1e]">
            {emptyState}
          </div>
        ) : (
          filteredEquipments.map((item, index) => {
            const status = item.status ?? DEFAULT_EQUIPMENT_STATUS
            const rowId = item.id || item._id || `${item.name}-${index}`

            return (
              <div
                key={rowId}
                className="space-y-3 rounded-2xl border border-[#d9d9d9] bg-white p-4 shadow-xs dark:border-white/15 dark:bg-[#1e1e1e]"
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="flex min-w-0 items-center gap-3">
                    <div className="size-12 shrink-0 overflow-hidden rounded-xl border border-[#d9d9d9] bg-[#f5f5f5] dark:border-white/10 dark:bg-[#0d0d0d]">
                      {item.imageUrl ? (
                        // eslint-disable-next-line @next/next/no-img-element
                        <img
                          src={item.imageUrl}
                          alt={item.name}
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
                        {item.name}
                      </p>
                      <p className="truncate text-xs text-[#979797]">
                        {item.category}
                      </p>
                    </div>
                  </div>

                  <span
                    className={cn(
                      "inline-flex shrink-0 items-center rounded-full border px-2.5 py-0.5 text-xs font-semibold",
                      getStatusBadgeClass(status)
                    )}
                  >
                    {status}
                  </span>
                </div>

                <div className="grid grid-cols-2 gap-2 rounded-xl bg-[#f5f5f5] px-3 py-2 text-xs dark:bg-[#0d0d0d]">
                  <div>
                    <span className="text-[#979797]">Rental Price</span>
                    <p className="font-semibold text-[#000000] dark:text-white">
                      ${Number(item.rentalPrice).toFixed(2)} / {item.rentalType}
                    </p>
                  </div>
                  <div>
                    <span className="text-[#979797]">Available Quantity</span>
                    <p className="font-semibold text-[#000000] dark:text-white">
                      {item.availableQuantity}
                    </p>
                  </div>
                  <div className="col-span-2">
                    <span className="text-[#979797]">Owner</span>
                    <p
                      className="truncate font-medium text-[#000000] dark:text-white"
                      title={item.ownerId}
                    >
                      {item.ownerId || "—"}
                    </p>
                  </div>
                </div>

                {renderActions(item, rowId, status, true)}
              </div>
            )
          })
        )}
      </div>

      {/* Desktop Table View (>= lg) */}
      <div className="hidden overflow-x-auto rounded-3xl border border-[#d9d9d9] bg-white shadow-xs lg:block dark:border-white/15 dark:bg-[#1e1e1e]">
        <table className="w-full border-collapse text-left text-sm">
          <thead>
            <tr className="border-b border-[#d9d9d9] bg-[#f5f5f5]/80 text-xs font-semibold tracking-wider text-[#979797] uppercase dark:border-white/10 dark:bg-[#0d0d0d]/60">
              <th scope="col" className="rounded-tl-3xl px-4 py-3.5 xl:px-5">
                Equipment Name
              </th>
              <th scope="col" className="px-3 py-3.5 xl:px-4">
                Category
              </th>
              <th scope="col" className="px-3 py-3.5 whitespace-nowrap xl:px-4">
                Rental Price
              </th>
              <th scope="col" className="px-3 py-3.5 whitespace-nowrap xl:px-4">
                Available Qty
              </th>
              <th scope="col" className="px-3 py-3.5 xl:px-4">
                Status
              </th>
              <th
                scope="col"
                className="rounded-tr-3xl px-4 py-3.5 text-right xl:px-5"
              >
                Actions
              </th>
            </tr>
          </thead>

          <tbody className="divide-y divide-[#d9d9d9]/70 dark:divide-white/10">
            {isLoading ? (
              <tr>
                <td colSpan={6} className="px-5">
                  {loadingRows}
                </td>
              </tr>
            ) : filteredEquipments.length === 0 ? (
              <tr>
                <td colSpan={6} className="px-5">
                  {emptyState}
                </td>
              </tr>
            ) : (
              filteredEquipments.map((item, index) => {
                const status = item.status ?? DEFAULT_EQUIPMENT_STATUS
                const rowId = item.id || item._id || `${item.name}-${index}`

                return (
                  <tr
                    key={rowId}
                    className="transition-colors hover:bg-[#f5f5f5]/60 dark:hover:bg-white/5"
                  >
                    {/* Equipment */}
                    <td className="max-w-[260px] px-4 py-3.5 xl:px-5">
                      <div className="flex min-w-0 items-center gap-3">
                        <div className="size-10 shrink-0 overflow-hidden rounded-xl border border-[#d9d9d9] bg-[#f5f5f5] dark:border-white/10 dark:bg-[#0d0d0d]">
                          {item.imageUrl ? (
                            // eslint-disable-next-line @next/next/no-img-element
                            <img
                              src={item.imageUrl}
                              alt={item.name}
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
                            {item.name}
                          </p>
                          <p
                            className="truncate text-xs text-[#979797]"
                            title={item.ownerId}
                          >
                            Owner: {item.ownerId || "—"}
                          </p>
                        </div>
                      </div>
                    </td>

                    {/* Category */}
                    <td className="max-w-[150px] px-3 py-3.5 xl:px-4">
                      <span className="inline-flex max-w-full truncate rounded-full border border-[#d9d9d9] bg-[#f5f5f5] px-2.5 py-1 text-xs font-medium text-[#000000] dark:border-white/15 dark:bg-[#0d0d0d] dark:text-white">
                        {item.category}
                      </span>
                    </td>

                    {/* Rental Price */}
                    <td className="px-3 py-3.5 whitespace-nowrap xl:px-4">
                      <span className="font-semibold text-[#000000] dark:text-white">
                        ${Number(item.rentalPrice).toFixed(2)}
                      </span>
                      <span className="text-xs text-[#979797]">
                        {" "}
                        / {item.rentalType}
                      </span>
                    </td>

                    {/* Available Quantity */}
                    <td className="px-3 py-3.5 font-medium whitespace-nowrap text-[#000000] xl:px-4 dark:text-white">
                      {item.availableQuantity}
                    </td>

                    {/* Status badge */}
                    <td className="px-3 py-3.5 whitespace-nowrap xl:px-4">
                      <span
                        className={cn(
                          "inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-semibold",
                          getStatusBadgeClass(status)
                        )}
                      >
                        {status}
                      </span>
                    </td>

                    {/* Actions: approve, reject, update, delete */}
                    <td className="px-4 py-3.5 xl:px-5">
                      {renderActions(item, rowId, status, false)}
                    </td>
                  </tr>
                )
              })
            )}
          </tbody>
        </table>
      </div>

      {/* Update Equipment Modal */}
      {editingEquipment && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="edit-equipment-title"
          className="fixed inset-0 z-50 flex items-start justify-center overflow-y-auto bg-black/50 p-4 backdrop-blur-xs"
        >
          <div className="my-4 w-full max-w-6xl rounded-3xl border border-[#d9d9d9] bg-white p-4 shadow-xl sm:p-6 dark:border-white/15 dark:bg-[#1e1e1e]">
            <div className="mb-4 flex items-start justify-between gap-4 border-b border-[#d9d9d9]/70 pb-4 dark:border-white/10">
              <div className="space-y-1">
                <span className="inline-flex items-center gap-2 text-xs font-semibold tracking-wider text-[#b7555a] uppercase">
                  <span
                    aria-hidden="true"
                    className="size-2 rounded-full bg-[#ffb700]"
                  />
                  Admin Control
                </span>
                <h2
                  id="edit-equipment-title"
                  className="text-lg font-bold text-[#000000] dark:text-white"
                >
                  Update Equipment
                </h2>
                <p className="text-xs text-[#979797]">
                  Editing {editingEquipment.name}. Changes are saved to the
                  existing listing.
                </p>
              </div>

              <button
                type="button"
                onClick={() => setEditingEquipment(null)}
                aria-label="Close update form"
                className="rounded-lg p-1.5 text-[#979797] hover:bg-[#d9d9d9]/40 hover:text-[#000000] dark:hover:bg-white/10 dark:hover:text-white"
              >
                <X className="size-4" aria-hidden="true" />
              </button>
            </div>

            <AddEquipmentForm
              key={
                editingEquipment.id ||
                editingEquipment._id ||
                editingEquipment.name
              }
              equipment={editingEquipment}
              onCancel={() => setEditingEquipment(null)}
              onSuccess={() => {
                setEditingEquipment(null)
                void loadEquipments()
              }}
            />
          </div>
        </div>
      )}
    </div>
  )
}
