"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import {
  AlertCircle,
  Eye,
  Pencil,
  PlusCircle,
  RefreshCw,
  Search,
  Trash2,
  Wrench,
  X,
} from "lucide-react";

import { Button, buttonVariants } from "@/components/ui/button";
import { AddEquipmentForm } from "@/components/dashboard/owner/equipments/add-equipment-form";
import { DEFAULT_EQUIPMENT_STATUS, EQUIPMENT_STATUSES } from "@/const/required";
import { getMethodApi } from "@/lib/api/equipment";
import { authClient } from "@/lib/auth-client";
import { cn } from "@/lib/utils";
import type { EquipmentItem, EquipmentStatus } from "@/type";
import { deleteEquipment } from "@/lib/actions/actions";
import { toast } from "@/lib/toast";

type EquipmentsApiResponse =
  | EquipmentItem[]
  | { data?: EquipmentItem[]; equipments?: EquipmentItem[] };

function normalizeEquipments(raw: EquipmentsApiResponse): EquipmentItem[] {
  const list = Array.isArray(raw)
    ? raw
    : Array.isArray(raw?.data)
      ? raw.data
      : Array.isArray(raw?.equipments)
        ? raw.equipments
        : [];

  return list.map((item) => ({
    ...item,
    id: item.id || item._id || "",
    status: item.status ?? DEFAULT_EQUIPMENT_STATUS,
  }));
}

function getStatusBadgeClass(status: EquipmentStatus): string {
  switch (status) {
    case "Approved":
    case "Available":
      return "border-emerald-500/30 bg-emerald-500/10 text-emerald-700 dark:text-emerald-300";
    case "Rented":
      return "border-sky-500/30 bg-sky-500/10 text-sky-700 dark:text-sky-300";
    case "Maintenance":
      return "border-[#979797]/40 bg-[#979797]/15 text-[#000000] dark:text-white/80";
    case "Rejected":
      return "border-[#b7555a]/40 bg-[#b7555a]/15 text-[#b7555a]";
    case "Pending":
    default:
      return "border-[#ffb700]/45 bg-[#ffb700]/20 text-[#000000] dark:text-[#ffb700]";
  }
}

export function EquipmentsTable() {
  const { data: session } = authClient.useSession();
  const ownerId = session?.user?.id ?? "";

  const [equipments, setEquipments] = useState<EquipmentItem[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [fetchError, setFetchError] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState<EquipmentStatus | "All">(
    "All"
  );
  const [selectedEquipment, setSelectedEquipment] =
    useState<EquipmentItem | null>(null);
  const [editingEquipment, setEditingEquipment] =
    useState<EquipmentItem | null>(null);

  const handleFetchEquipments = useCallback(async () => {
    if (!ownerId) return;

    setIsLoading(true);
    setFetchError(null);
    try {
      const response = await getMethodApi<EquipmentsApiResponse>(
        `equipments?ownerId=${encodeURIComponent(ownerId)}`,
        "GET"
      );
      setEquipments(normalizeEquipments(response));
    } catch (error) {
      console.error("Failed to load equipments:", error);
      setFetchError(
        error instanceof Error
          ? error.message
          : "Unable to load equipments from server."
      );
    } finally {
      setIsLoading(false);
    }
  }, [ownerId]);

  useEffect(() => {
    if (!ownerId) return;
    let cancelled = false;
    Promise.resolve().then(() => {
      if (!cancelled) {
        void handleFetchEquipments();
      }
    });
    return () => {
      cancelled = true;
    };
  }, [ownerId, handleFetchEquipments]);

  // Opens the shared equipment form pre-filled with the selected record.
  function handleUpdate(equipment: EquipmentItem) {
    setSelectedEquipment(null);
    setEditingEquipment(equipment);
  }

  async function handleDelete(equipmentId: string) {
    try {
      const result = await deleteEquipment(equipmentId);

      if (result?.deletedCount) {
        setEquipments((prev) =>
          prev.filter((item) => (item.id || item._id) !== equipmentId)
        );
        setSelectedEquipment((prev) =>
          prev && (prev.id || prev._id) === equipmentId ? null : prev
        );
        toast.success("Equipment deleted successfully");
        await handleFetchEquipments();
      } else {
        toast.error("Failed to delete equipment");
      }
    } catch (error) {
      console.error("Failed to delete equipment:", error);
      toast.error(
        "Failed to delete equipment",
        error instanceof Error ? error.message : "Please try again."
      );
    }
  }

  function handleViewDetails(equipment: EquipmentItem) {
    setSelectedEquipment(equipment);
  }

  const filteredEquipments = equipments.filter((item) => {
    const effectiveStatus = item.status ?? DEFAULT_EQUIPMENT_STATUS;
    const matchesStatus =
      statusFilter === "All" || effectiveStatus === statusFilter;
    const query = searchQuery.trim().toLowerCase();
    const matchesQuery =
      !query ||
      item.name.toLowerCase().includes(query) ||
      item.category.toLowerCase().includes(query);
    return matchesStatus && matchesQuery;
  });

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
            : "Add your first rental equipment to see it listed here."}
        </p>
      </div>
      <Link
        href="/dashboard/owner/addequipment"
        className={cn(
          buttonVariants({ size: "sm" }),
          "mt-1 h-9 rounded-full bg-[#b7555a] px-4 text-xs font-semibold text-white hover:bg-[#b7555a]/90"
        )}
      >
        <PlusCircle className="size-3.5" aria-hidden="true" />
        Add Equipment
      </Link>
    </div>
  );

  return (
    <div className="space-y-4">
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
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search equipment or category..."
            aria-label="Search equipments"
            className="h-10 w-full rounded-xl border border-[#d9d9d9] bg-white pr-3.5 pl-10 text-sm text-[#000000] transition-colors outline-none placeholder:text-[#979797] focus:border-[#b7555a] focus:ring-3 focus:ring-[#b7555a]/15 dark:border-white/15 dark:bg-[#0d0d0d] dark:text-white"
          />
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <select
            value={statusFilter}
            onChange={(e) =>
              setStatusFilter(e.target.value as EquipmentStatus | "All")
            }
            aria-label="Filter by status"
            className="h-10 rounded-xl border border-[#d9d9d9] bg-white px-3 text-sm text-[#000000] outline-none focus:border-[#b7555a] dark:border-white/15 dark:bg-[#0d0d0d] dark:text-white"
          >
            <option value="All">All Statuses</option>
            {EQUIPMENT_STATUSES.map((status) => (
              <option key={status} value={status}>
                {status}
              </option>
            ))}
          </select>

          <Button
            type="button"
            variant="outline"
            onClick={() => void handleFetchEquipments()}
            disabled={isLoading || !ownerId}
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
          <div className="rounded-2xl border border-[#d9d9d9] bg-white p-8 text-center text-sm text-[#979797] dark:border-white/15 dark:bg-[#1e1e1e]">
            Loading your equipments...
          </div>
        ) : filteredEquipments.length === 0 ? (
          <div className="rounded-2xl border border-[#d9d9d9] bg-white px-4 dark:border-white/15 dark:bg-[#1e1e1e]">
            {emptyState}
          </div>
        ) : (
          filteredEquipments.map((item, index) => {
            const status = item.status ?? DEFAULT_EQUIPMENT_STATUS;
            const rowId = item.id || item._id || `${item.name}-${index}`;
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
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  <Button
                    type="button"
                    size="sm"
                    variant="outline"
                    onClick={() => handleViewDetails(item)}
                    className="h-8 flex-1 rounded-lg border-[#d9d9d9] text-xs font-medium text-[#000000] hover:border-[#b7555a] hover:text-[#b7555a] dark:border-white/15 dark:text-white"
                  >
                    <Eye className="size-3.5" aria-hidden="true" />
                    View Details
                  </Button>
                  <Button
                    type="button"
                    size="sm"
                    variant="outline"
                    onClick={() => void handleUpdate(item)}
                    className="h-8 flex-1 rounded-lg border-[#d9d9d9] text-xs font-medium text-[#000000] hover:border-[#ffb700] hover:bg-[#ffb700]/15 dark:border-white/15 dark:text-white"
                  >
                    <Pencil className="size-3.5" aria-hidden="true" />
                    Update
                  </Button>
                  <Button
                    type="button"
                    size="sm"
                    variant="outline"
                    onClick={() => void handleDelete(rowId)}
                    className="h-8 flex-1 rounded-lg border-[#b7555a]/40 text-xs font-medium text-[#b7555a] hover:bg-[#b7555a] hover:text-white"
                  >
                    <Trash2 className="size-3.5" aria-hidden="true" />
                    Delete
                  </Button>
                </div>
              </div>
            );
          })
        )}
      </div>

      {/* Desktop Table View (>= lg, zero overflow) */}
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
                <td
                  colSpan={6}
                  className="px-5 py-12 text-center text-sm text-[#979797]"
                >
                  Loading your equipments...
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
                const status = item.status ?? DEFAULT_EQUIPMENT_STATUS;
                const rowId = item.id || item._id || `${item.name}-${index}`;
                return (
                  <tr
                    key={rowId}
                    className="transition-colors hover:bg-[#f5f5f5]/60 dark:hover:bg-white/5"
                  >
                    {/* Equipment Name */}
                    <td className="max-w-[220px] px-4 py-3.5 xl:max-w-[260px] xl:px-5">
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
                        <div className="min-w-0 flex-1">
                          <p className="truncate font-semibold text-[#000000] dark:text-white">
                            {item.name}
                          </p>
                          {(item.brand || item.model) && (
                            <p className="truncate text-xs text-[#979797]">
                              {[item.brand, item.model]
                                .filter(Boolean)
                                .join(" • ")}
                            </p>
                          )}
                        </div>
                      </div>
                    </td>

                    {/* Category */}
                    <td className="max-w-[160px] px-3 py-3.5 xl:px-4">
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
                    <td className="px-3 py-3.5 font-medium whitespace-nowrap text-[#000000] dark:text-white xl:px-4">
                      {item.availableQuantity}
                    </td>

                    {/* Status */}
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

                    {/* Actions */}
                    <td className="px-4 py-3.5 xl:px-5">
                      <div className="flex flex-wrap items-center justify-end gap-1.5">
                        <Button
                          type="button"
                          size="sm"
                          variant="outline"
                          onClick={() => handleViewDetails(item)}
                          className="h-8 rounded-lg border-[#d9d9d9] px-2.5 text-xs font-medium text-[#000000] hover:border-[#b7555a] hover:text-[#b7555a] dark:border-white/15 dark:text-white"
                        >
                          <Eye className="size-3.5" aria-hidden="true" />
                          <span>View Details</span>
                        </Button>

                        <Button
                          type="button"
                          size="sm"
                          variant="outline"
                          onClick={() => void handleUpdate(item)}
                          className="h-8 rounded-lg border-[#d9d9d9] px-2.5 text-xs font-medium text-[#000000] hover:border-[#ffb700] hover:bg-[#ffb700]/15 dark:border-white/15 dark:text-white"
                        >
                          <Pencil className="size-3.5" aria-hidden="true" />
                          <span>Update</span>
                        </Button>

                        <Button
                          type="button"
                          size="sm"
                          variant="outline"
                          onClick={() => void handleDelete(rowId)}
                          className="h-8 rounded-lg border-[#b7555a]/40 px-2.5 text-xs font-medium text-[#b7555a] hover:bg-[#b7555a] hover:text-white"
                        >
                          <Trash2 className="size-3.5" aria-hidden="true" />
                          <span>Delete</span>
                        </Button>
                      </div>
                    </td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>

      {/* View Details Modal */}
      {selectedEquipment && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="equipment-details-title"
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 backdrop-blur-xs"
        >
          <div className="max-h-[90vh] w-full max-w-lg overflow-y-auto rounded-3xl border border-[#d9d9d9] bg-white p-6 shadow-xl dark:border-white/15 dark:bg-[#1e1e1e]">
            <div className="flex items-start justify-between gap-4 border-b border-[#d9d9d9]/70 pb-4 dark:border-white/10">
              <div>
                <span className="text-xs font-semibold tracking-wider text-[#b7555a] uppercase">
                  {selectedEquipment.category}
                </span>
                <h2
                  id="equipment-details-title"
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
              {selectedEquipment.imageUrl && (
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
                    ${Number(selectedEquipment.rentalPrice).toFixed(2)} /{" "}
                    {selectedEquipment.rentalType}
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
                  <span className="text-[#979797]">Status</span>
                  <p className="font-semibold text-[#000000] dark:text-white">
                    {selectedEquipment.status ?? DEFAULT_EQUIPMENT_STATUS}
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
                <div>
                  <span className="text-[#979797]">Location</span>
                  <p className="font-semibold text-[#000000] dark:text-white">
                    {selectedEquipment.location}
                  </p>
                </div>
              </div>

              <div className="space-y-1">
                <p className="text-xs font-semibold text-[#979797] uppercase">
                  Description
                </p>
                <p className="text-sm leading-relaxed text-[#000000]/85 dark:text-white/85">
                  {selectedEquipment.description}
                </p>
              </div>

              <div className="space-y-1">
                <p className="text-xs font-semibold text-[#979797] uppercase">
                  Rental Terms &amp; Conditions
                </p>
                <p className="text-sm leading-relaxed text-[#000000]/85 dark:text-white/85">
                  {selectedEquipment.termsAndConditions}
                </p>
              </div>
            </div>
          </div>
        </div>
      )}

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
                  Owner Inventory
                </span>
                <h2
                  id="edit-equipment-title"
                  className="text-lg font-bold text-[#000000] dark:text-white"
                >
                  Update Equipment
                </h2>
                <p className="text-xs text-[#979797]">
                  Editing {editingEquipment.name}. Changes are saved to your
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
                setEditingEquipment(null);
                void handleFetchEquipments();
              }}
            />
          </div>
        </div>
      )}
    </div>
  );
}
