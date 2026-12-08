"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import {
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
import { DEFAULT_EQUIPMENT_STATUS, EQUIPMENT_STATUSES } from "@/const/required";
import { authClient } from "@/lib/auth-client";
import { cn } from "@/lib/utils";
import type { EquipmentItem, EquipmentStatus } from "@/type";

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
  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState<EquipmentStatus | "All">(
    "All"
  );
  const [selectedEquipment, setSelectedEquipment] =
    useState<EquipmentItem | null>(null);

  // TODO: Implement backend fetch for owner equipments
  const handleFetchEquipments = useCallback(async () => {
    setIsLoading(true);
    try {
      // Example:
      // const data = await apiMethod("GET", `equipments?ownerId=${ownerId}`);
      // setEquipments(data);
      console.log("Fetch equipments for ownerId:", ownerId);
      setEquipments((prev) => prev);
    } catch (error) {
      console.error("Failed to load equipments:", error);
    } finally {
      setIsLoading(false);
    }
  }, [ownerId]);

  useEffect(() => {
    let cancelled = false;
    Promise.resolve().then(() => {
      if (!cancelled) {
        void handleFetchEquipments();
      }
    });
    return () => {
      cancelled = true;
    };
  }, [handleFetchEquipments]);

  // TODO: Implement update handler (e.g., navigate to edit route or send PUT/PATCH)
  async function handleUpdate(equipment: EquipmentItem) {
    console.log("Update equipment:", equipment);
  }

  // TODO: Implement delete handler (call DELETE endpoint and update state)
  async function handleDelete(equipmentId: string) {
    console.log("Delete equipment id:", equipmentId);
  }

  // TODO: Customize view details behavior if needed (currently opens details modal)
  function handleViewDetails(equipment: EquipmentItem) {
    console.log("View equipment details:", equipment);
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

      {/* Equipments Table */}
      <div className="overflow-hidden rounded-3xl border border-[#d9d9d9] bg-white shadow-xs dark:border-white/15 dark:bg-[#1e1e1e]">
        <div className="overflow-x-auto">
          <table className="w-full min-w-[780px] border-collapse text-left text-sm">
            <thead>
              <tr className="border-b border-[#d9d9d9] bg-[#f5f5f5]/70 text-xs font-semibold tracking-wider text-[#979797] uppercase dark:border-white/10 dark:bg-[#0d0d0d]/60">
                <th scope="col" className="px-5 py-3.5">
                  Equipment Name
                </th>
                <th scope="col" className="px-5 py-3.5">
                  Category
                </th>
                <th scope="col" className="px-5 py-3.5">
                  Rental Price
                </th>
                <th scope="col" className="px-5 py-3.5">
                  Available Quantity
                </th>
                <th scope="col" className="px-5 py-3.5">
                  Status
                </th>
                <th scope="col" className="px-5 py-3.5 text-right">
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
                  <td colSpan={6} className="px-5 py-14 text-center">
                    <div className="mx-auto flex max-w-sm flex-col items-center gap-3">
                      <span className="flex size-12 items-center justify-center rounded-2xl bg-[#b7555a]/10 text-[#b7555a]">
                        <Wrench className="size-6" aria-hidden="true" />
                      </span>
                      <div className="space-y-1">
                        <p className="text-sm font-semibold text-[#000000] dark:text-white">
                          No equipments found
                        </p>
                        <p className="text-xs text-[#979797]">
                          Connect `handleFetchEquipments` to your backend or add
                          your first rental equipment.
                        </p>
                      </div>
                      <Link
                        href="/dashboard/owner/add"
                        className={cn(
                          buttonVariants({ size: "sm" }),
                          "mt-1 h-9 rounded-full bg-[#b7555a] px-4 text-xs font-semibold text-white hover:bg-[#b7555a]/90"
                        )}
                      >
                        <PlusCircle className="size-3.5" aria-hidden="true" />
                        Add Equipment
                      </Link>
                    </div>
                  </td>
                </tr>
              ) : (
                filteredEquipments.map((item) => {
                  const status = item.status ?? DEFAULT_EQUIPMENT_STATUS;
                  return (
                    <tr
                      key={item.id}
                      className="transition-colors hover:bg-[#f5f5f5]/50 dark:hover:bg-white/5"
                    >
                      {/* Equipment Name */}
                      <td className="px-5 py-4">
                        <div className="flex items-center gap-3">
                          <div className="size-11 shrink-0 overflow-hidden rounded-xl border border-[#d9d9d9] bg-[#f5f5f5] dark:border-white/10 dark:bg-[#0d0d0d]">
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
                      <td className="px-5 py-4">
                        <span className="inline-flex rounded-full border border-[#d9d9d9] bg-[#f5f5f5] px-2.5 py-1 text-xs font-medium text-[#000000] dark:border-white/15 dark:bg-[#0d0d0d] dark:text-white">
                          {item.category}
                        </span>
                      </td>

                      {/* Rental Price */}
                      <td className="px-5 py-4 whitespace-nowrap">
                        <span className="font-semibold text-[#000000] dark:text-white">
                          ${Number(item.rentalPrice).toFixed(2)}
                        </span>
                        <span className="text-xs text-[#979797]">
                          {" "}
                          / {item.rentalType}
                        </span>
                      </td>

                      {/* Available Quantity */}
                      <td className="px-5 py-4 font-medium text-[#000000] dark:text-white">
                        {item.availableQuantity}
                      </td>

                      {/* Status */}
                      <td className="px-5 py-4">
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
                      <td className="px-5 py-4">
                        <div className="flex items-center justify-end gap-1.5">
                          <Button
                            type="button"
                            size="sm"
                            variant="outline"
                            onClick={() => handleViewDetails(item)}
                            className="h-8 rounded-lg border-[#d9d9d9] px-2.5 text-xs font-medium text-[#000000] hover:border-[#b7555a] hover:text-[#b7555a] dark:border-white/15 dark:text-white"
                          >
                            <Eye className="size-3.5" aria-hidden="true" />
                            View Details
                          </Button>

                          <Button
                            type="button"
                            size="sm"
                            variant="outline"
                            onClick={() => void handleUpdate(item)}
                            className="h-8 rounded-lg border-[#d9d9d9] px-2.5 text-xs font-medium text-[#000000] hover:border-[#ffb700] hover:bg-[#ffb700]/15 dark:border-white/15 dark:text-white"
                          >
                            <Pencil className="size-3.5" aria-hidden="true" />
                            Update
                          </Button>

                          <Button
                            type="button"
                            size="sm"
                            variant="outline"
                            onClick={() => void handleDelete(item.id)}
                            className="h-8 rounded-lg border-[#b7555a]/40 px-2.5 text-xs font-medium text-[#b7555a] hover:bg-[#b7555a] hover:text-white"
                          >
                            <Trash2 className="size-3.5" aria-hidden="true" />
                            Delete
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
    </div>
  );
}
