"use client"

import { useCallback, useEffect, useState } from "react"
import {
  AlertCircle,
  CalendarDays,
  ChevronDown,
  Loader2,
  RefreshCw,
  Search,
  ShieldCheck,
  User,
  UserCheck,
  UserGroup,
  Users,
} from "lucide-react"

import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { Button } from "@/components/ui/button"
import { ROLES, USER_STATUSES } from "@/const/required"
import { getMethodApi } from "@/lib/api/equipment"
import { authClient } from "@/lib/auth-client"
import { isValidRole } from "@/lib/auth/permissions"
import { isValidHttpUrl } from "@/lib/auth/validation"
import { toast } from "@/lib/toast"
import { cn } from "@/lib/utils"
import type { RawUser, UserItem, UserRole, UserStatus } from "@/type"
import { updateRoles, updateUserStatus } from "@/lib/actions/actions"



type UsersApiResponse =
  | RawUser[]
  | { data?: RawUser[]; users?: RawUser[] }

const ROLE_LABELS: Record<UserRole, string> = {
  admin: "Admin",
  owner: "Owner",
  customer: "Customer",
}

const STATUS_DOTS: Record<UserStatus, string> = {
  Active: "bg-emerald-500",
  Verified: "bg-sky-500",
  Pending: "bg-[#ffb700]",
  Suspended: "bg-orange-500",
  Banned: "bg-[#b7555a]",
  Inactive: "bg-[#979797]",
}

function isValidUserStatus(value: unknown): value is UserStatus {
  return (
    typeof value === "string" &&
    (USER_STATUSES as readonly string[]).includes(value)
  )
}

function getDefaultStatus(raw: RawUser): UserStatus {
  if (isValidUserStatus(raw.status)) return raw.status
  if (raw.banned) return "Banned"
  if (raw.emailVerified) return "Verified"
  return "Pending"
}

function normalizeUsers(raw: UsersApiResponse): UserItem[] {
  const list = Array.isArray(raw)
    ? raw
    : Array.isArray(raw?.data)
      ? raw.data
      : Array.isArray(raw?.users)
        ? raw.users
        : []

  return list.map((user, index) => ({
    id: String(user.id || user._id || index),
    name: user.name?.trim() || "Unnamed user",
    email: user.email || "No email",
    image:
      typeof user.image === "string" && isValidHttpUrl(user.image)
        ? user.image
        : null,
    role: isValidRole(user.role) ? user.role : "customer",
    status: getDefaultStatus(user),
    emailVerified: Boolean(user.emailVerified),
    banned: Boolean(user.banned),
    createdAt: user.createdAt
      ? new Date(user.createdAt).toISOString()
      : undefined,
  }))
}

function getInitials(name: string): string {
  return (
    name
      .split(/\s+/)
      .slice(0, 2)
      .map((part) => part[0]?.toUpperCase() ?? "")
      .join("") || "U"
  )
}

function formatJoinedDate(value?: string): string {
  if (!value) return "—"
  const date = new Date(value)
  if (Number.isNaN(date.getTime())) return "—"
  return new Intl.DateTimeFormat("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  }).format(date)
}

function UserSelect<T extends string>({
  value,
  options,
  labels,
  dotClass,
  ariaLabel,
  onChange,
}: {
  value: T
  options: readonly T[]
  labels?: Partial<Record<T, string>>
  dotClass?: string
  ariaLabel: string
  onChange: (value: T) => void
}) {
  return (
    <div className="relative inline-flex w-full min-w-[7.5rem]">
      {dotClass && (
        <span
          aria-hidden="true"
          className={cn(
            "pointer-events-none absolute top-1/2 left-3 z-10 size-2 -translate-y-1/2 rounded-full",
            dotClass
          )}
        />
      )}
      <select
        value={value}
        onChange={(e) => onChange(e.target.value as T)}
        aria-label={ariaLabel}
        className={cn(
          "h-9 w-full cursor-pointer appearance-none truncate rounded-lg border border-[#d9d9d9] bg-white pr-8 text-xs font-medium text-[#000000] shadow-xs outline-none transition-colors hover:border-[#979797] focus:border-[#b7555a] focus:ring-3 focus:ring-[#b7555a]/15 dark:border-white/15 dark:bg-[#0d0d0d] dark:text-white dark:hover:border-white/30",
          dotClass ? "pl-7" : "pl-3"
        )}
      >
        {options.map((option) => (
          <option
            key={option}
            value={option}
            className="bg-white text-[#000000] dark:bg-[#1e1e1e] dark:text-white"
          >
            {labels?.[option] ?? option}
          </option>
        ))}
      </select>
      <ChevronDown
        className="pointer-events-none absolute top-1/2 right-2.5 size-3.5 -translate-y-1/2 text-[#979797]"
        aria-hidden="true"
      />
    </div>
  )
}

export function UsersTable() {
  const { data: session, isPending: isSessionPending } = authClient.useSession()
  const adminId = session?.user?.id ?? ""

  const [users, setUsers] = useState<UserItem[]>([])
  const [isLoading, setIsLoading] = useState(false)
  const [fetchError, setFetchError] = useState<string | null>(null)
  const [searchQuery, setSearchQuery] = useState("")
  const [roleFilter, setRoleFilter] = useState<UserRole | "All">("All")
  const [statusFilter, setStatusFilter] = useState<UserStatus | "All">("All")

  const loadUsers = useCallback(async () => {
    if (!adminId) {
      setUsers([])
      return
    }

    setIsLoading(true)
    setFetchError(null)
    try {
      const response = await getMethodApi<UsersApiResponse>(
        "users",
        "GET",
        true
      )
      setUsers(normalizeUsers(response))
    } catch (error) {
      console.error("Failed to load users:", error)
      setUsers([])
      setFetchError(
        error instanceof Error ? error.message : "Unable to load users."
      )
    } finally {
      setIsLoading(false)
    }
  }, [adminId])

  useEffect(() => {
    if (isSessionPending || !adminId) return

    let cancelled = false
    Promise.resolve().then(() => {
      if (!cancelled) {
        void loadUsers()
      }
    })

    return () => {
      cancelled = true
    }
  }, [isSessionPending, adminId, loadUsers])

  async function handleRoleChange(userId: string, nextRole: UserRole) {
    // TODO: connect to the update-role endpoint (e.g. PATCH /updaterole).
    const data = {userId,nextRole}
    const isRoleChanged = await updateRoles(data)
    console.log(isRoleChanged)
    if(isRoleChanged.modifiedCount===1){
       setUsers((prev) =>
      prev.map((user) =>
        user.id === userId ? { ...user, role: nextRole } : user
      )
    )
    toast.info(
      `${nextRole} updated`,
      "Thanks"
    )
    }
    else{
       toast.info(
      `Role update Failed`,
      "Connect the update-role endpoint to persist this change."
    )
    }

   
  }

  async function  handleStatusChange(userId: string, nextStatus: UserStatus) {
    // TODO: connect to the update-status endpoint.
    const data = {userId,nextStatus}
    const isUpdate=await updateUserStatus(data)
    // console.log(users)
    if(isUpdate.modifiedCount ===1){
      toast.info(
      `${userId}${nextStatus} successfully`,
      
    )
    setUsers((prev) =>
      prev.map((user) =>
        user.id === userId ? { ...user, status: nextStatus } : user
      )
    )
    }
    
    else{
      toast.info(
      "Status update not saved yet",
      "Connect the update-status endpoint to persist this change."
    )
    }
  }

  const filteredUsers = users.filter((user) => {
    const matchesRole = roleFilter === "All" || user.role === roleFilter
    const matchesStatus =
      statusFilter === "All" || user.status === statusFilter
    const query = searchQuery.trim().toLowerCase()
    const matchesQuery =
      !query ||
      user.name.toLowerCase().includes(query) ||
      user.email.toLowerCase().includes(query)
    return matchesRole && matchesStatus && matchesQuery
  })
console.log(filteredUsers)


  const stats = [
    {
      label: "Total Users",
      value: users.length,
      icon: Users,
      tone: "bg-[#b7555a]/10 text-[#b7555a]",
    },
    {
      label: "Admins",
      value: users.filter((user) => user.role === "admin").length,
      icon: ShieldCheck,
      tone: "bg-[#b7555a]/10 text-[#b7555a]",
    },
    {
      label: "Owners",
      value: users.filter((user) => user.role === "owner").length,
      icon: UserGroup,
      tone: "bg-[#ffb700]/20 text-[#8a6400] dark:text-[#ffb700]",
    },
    {
      label: "Customers",
      value: users.filter((user) => user.role === "customer").length,
      icon: User,
      tone: "bg-sky-500/10 text-sky-700 dark:text-sky-300",
    },
    {
      label: "Active",
      value: users.filter(
        (user) => user.status === "Active" || user.status === "Verified"
      ).length,
      icon: UserCheck,
      tone: "bg-emerald-500/10 text-emerald-700 dark:text-emerald-300",
    },
  ]

  if (isSessionPending) {
    return (
      <div className="rounded-3xl border border-[#d9d9d9] bg-white px-6 py-12 text-center text-sm text-[#979797] dark:border-white/15 dark:bg-[#1e1e1e]">
        Loading your session...
      </div>
    )
  }

  if (!adminId) {
    return (
      <div className="flex flex-col items-center gap-3 rounded-3xl border border-[#d9d9d9] bg-white px-6 py-14 text-center dark:border-white/15 dark:bg-[#1e1e1e]">
        <span className="flex size-12 items-center justify-center rounded-2xl bg-[#b7555a]/10 text-[#b7555a]">
          <ShieldCheck className="size-6" aria-hidden="true" />
        </span>
        <div className="space-y-1">
          <p className="text-base font-semibold text-[#000000] dark:text-white">
            Sign in as admin to manage users
          </p>
          <p className="max-w-md text-sm text-[#979797]">
            Only signed-in administrators can view and update user accounts.
          </p>
        </div>
      </div>
    )
  }

  const emptyState = (
    <div className="mx-auto flex max-w-sm flex-col items-center gap-3 py-14 text-center">
      <span className="flex size-12 items-center justify-center rounded-2xl bg-[#b7555a]/10 text-[#b7555a]">
        <UserGroup className="size-6" aria-hidden="true" />
      </span>
      <div className="space-y-1">
        <p className="text-sm font-semibold text-[#000000] dark:text-white">
          No users found
        </p>
        <p className="text-xs leading-relaxed text-[#979797]">
          {searchQuery || roleFilter !== "All" || statusFilter !== "All"
            ? "Try adjusting your search or filters."
            : "Registered users will appear here."}
        </p>
      </div>
    </div>
  )

  const loadingRows = (
    <div className="flex items-center justify-center gap-2 py-14 text-sm text-[#979797]">
      <Loader2 className="size-4 animate-spin" aria-hidden="true" />
      Loading users...
    </div>
  )

  return (
    <div className="space-y-5">
      {/* Summary cards */}
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 xl:grid-cols-5">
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
                {isLoading && users.length === 0 ? "—" : stat.value}
              </p>
            </div>
          </div>
        ))}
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

      {/* Main directory panel */}
      <section className="overflow-hidden rounded-3xl border border-[#d9d9d9] bg-white shadow-xs dark:border-white/15 dark:bg-[#1e1e1e]">
        {/* Panel header + filters */}
        <div className="space-y-4 border-b border-[#d9d9d9]/80 p-4 sm:p-5 dark:border-white/10">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div className="space-y-1">
              <h2 className="text-base font-bold tracking-tight text-[#000000] dark:text-white">
                User Directory
              </h2>
              <p className="text-xs text-[#979797]">
                {isLoading
                  ? "Loading users..."
                  : `Showing ${filteredUsers.length} of ${users.length} registered user${
                      users.length === 1 ? "" : "s"
                    }`}
              </p>
            </div>

            <Button
              type="button"
              variant="outline"
              onClick={() => void loadUsers()}
              disabled={isLoading}
              className="h-9 rounded-xl border-[#d9d9d9] px-3.5 text-xs font-medium text-[#000000] hover:border-[#b7555a] hover:text-[#b7555a] dark:border-white/15 dark:text-white"
            >
              <RefreshCw
                className={cn("size-3.5", isLoading && "animate-spin")}
                aria-hidden="true"
              />
              Refresh
            </Button>
          </div>

          <div className="flex flex-col gap-2.5 md:flex-row md:items-center">
            <div className="relative flex-1 md:max-w-sm">
              <Search
                className="pointer-events-none absolute top-1/2 left-3.5 size-4 -translate-y-1/2 text-[#979797]"
                aria-hidden="true"
              />
              <input
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search by name or email..."
                aria-label="Search users"
                className="h-10 w-full rounded-xl border border-[#d9d9d9] bg-white pr-3.5 pl-10 text-sm text-[#000000] transition-colors outline-none placeholder:text-[#979797] focus:border-[#b7555a] focus:ring-3 focus:ring-[#b7555a]/15 dark:border-white/15 dark:bg-[#0d0d0d] dark:text-white"
              />
            </div>

            <div className="flex flex-wrap items-center gap-2.5">
              <select
                value={roleFilter}
                onChange={(e) =>
                  setRoleFilter(e.target.value as UserRole | "All")
                }
                aria-label="Filter by role"
                className="h-10 min-w-[8rem] flex-1 rounded-xl border border-[#d9d9d9] bg-white px-3 text-sm text-[#000000] outline-none focus:border-[#b7555a] focus:ring-3 focus:ring-[#b7555a]/15 sm:flex-none dark:border-white/15 dark:bg-[#0d0d0d] dark:text-white"
              >
                <option value="All">All Roles</option>
                {ROLES.map((role) => (
                  <option key={role} value={role}>
                    {ROLE_LABELS[role]}
                  </option>
                ))}
              </select>

              <select
                value={statusFilter}
                onChange={(e) =>
                  setStatusFilter(e.target.value as UserStatus | "All")
                }
                aria-label="Filter by status"
                className="h-10 min-w-[8.5rem] flex-1 rounded-xl border border-[#d9d9d9] bg-white px-3 text-sm text-[#000000] outline-none focus:border-[#b7555a] focus:ring-3 focus:ring-[#b7555a]/15 sm:flex-none dark:border-white/15 dark:bg-[#0d0d0d] dark:text-white"
              >
                <option value="All">All Statuses</option>
                {USER_STATUSES.map((status) => (
                  <option key={status} value={status}>
                    {status}
                  </option>
                ))}
              </select>
            </div>
          </div>
        </div>

        {/* Mobile & Tablet Card View (< lg) */}
        <div className="space-y-3 p-4 lg:hidden sm:p-5">
          {isLoading ? (
            loadingRows
          ) : filteredUsers.length === 0 ? (
            emptyState
          ) : (
            filteredUsers.map((user) => (
              <div
                key={user.id}
                className="space-y-3.5 rounded-2xl border border-[#d9d9d9] bg-[#fafafa] p-4 transition-colors dark:border-white/10 dark:bg-[#0d0d0d]"
              >
                <div className="flex min-w-0 items-center gap-3">
                  <Avatar className="size-11 shrink-0">
                    {user.image && (
                      <AvatarImage src={user.image} alt={user.name} />
                    )}
                    <AvatarFallback className="bg-[#b7555a]/15 text-xs font-semibold text-[#b7555a]">
                      {getInitials(user.name)}
                    </AvatarFallback>
                  </Avatar>
                  <div className="min-w-0">
                    <p className="truncate text-sm font-semibold text-[#000000] dark:text-white">
                      {user.name}
                    </p>
                    <p className="truncate text-xs text-[#979797]">
                      {user.email}
                    </p>
                  </div>
                </div>

                <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                  <label className="grid gap-1 text-[11px]">
                    <span className="font-semibold tracking-wide text-[#979797] uppercase">
                      Role
                    </span>
                    <UserSelect
                      value={user.role}
                      options={ROLES}
                      labels={ROLE_LABELS}
                      ariaLabel={`Update role for ${user.name}`}
                      onChange={(role) => handleRoleChange(user.id, role)}
                    />
                  </label>

                  <label className="grid gap-1 text-[11px]">
                    <span className="font-semibold tracking-wide text-[#979797] uppercase">
                      Status
                    </span>
                    <UserSelect
                      value={user.status}
                      options={USER_STATUSES}
                      dotClass={STATUS_DOTS[user.status]}
                      ariaLabel={`Update status for ${user.name}`}
                      onChange={(status) =>
                        handleStatusChange(user.id, status)
                      }
                    />
                  </label>
                </div>

                <p className="flex items-center gap-1.5 text-xs text-[#979797]">
                  <CalendarDays className="size-3.5" aria-hidden="true" />
                  Joined {formatJoinedDate(user.createdAt)}
                </p>
              </div>
            ))
          )}
        </div>

        {/* Desktop Table View (>= lg) */}
        <div className="hidden overflow-x-auto lg:block">
          <table className="w-full border-collapse text-left text-sm">
            <thead>
              <tr className="border-b border-[#d9d9d9]/80 bg-[#f5f5f5]/70 text-[11px] font-semibold tracking-wider text-[#979797] uppercase dark:border-white/10 dark:bg-[#0d0d0d]/60">
                <th scope="col" className="px-5 py-3.5 xl:px-6">
                  User
                </th>
                <th scope="col" className="w-[180px] px-4 py-3.5 xl:px-5">
                  Role
                </th>
                <th scope="col" className="w-[190px] px-4 py-3.5 xl:px-5">
                  Status
                </th>
                <th
                  scope="col"
                  className="w-[150px] px-5 py-3.5 whitespace-nowrap xl:px-6"
                >
                  Joined
                </th>
              </tr>
            </thead>

            <tbody className="divide-y divide-[#d9d9d9]/70 dark:divide-white/10">
              {isLoading ? (
                <tr>
                  <td colSpan={4} className="px-5">
                    {loadingRows}
                  </td>
                </tr>
              ) : filteredUsers.length === 0 ? (
                <tr>
                  <td colSpan={4} className="px-5">
                    {emptyState}
                  </td>
                </tr>
              ) : (
                filteredUsers.map((user) => (
                  <tr
                    key={user.id}
                    className="transition-colors hover:bg-[#f5f5f5]/60 dark:hover:bg-white/5"
                  >
                    {/* User */}
                    <td className="max-w-[320px] px-5 py-4 xl:px-6">
                      <div className="flex min-w-0 items-center gap-3">
                        <Avatar className="size-10 shrink-0">
                          {user.image && (
                            <AvatarImage src={user.image} alt={user.name} />
                          )}
                          <AvatarFallback className="bg-[#b7555a]/15 text-xs font-semibold text-[#b7555a]">
                            {getInitials(user.name)}
                          </AvatarFallback>
                        </Avatar>
                        <div className="min-w-0">
                          <p className="truncate font-semibold text-[#000000] dark:text-white">
                            {user.name}
                          </p>
                          <p className="truncate text-xs text-[#979797]">
                            {user.email}
                          </p>
                        </div>
                      </div>
                    </td>

                    {/* Role dropdown only */}
                    <td className="px-4 py-4 xl:px-5">
                      <UserSelect
                        value={user.role}
                        options={ROLES}
                        labels={ROLE_LABELS}
                        ariaLabel={`Update role for ${user.name}`}
                        onChange={(role) => handleRoleChange(user.id, role)}
                      />
                    </td>

                    {/* Status dropdown only */}
                    <td className="px-4 py-4 xl:px-5">
                      <UserSelect
                        value={user.status}
                        options={USER_STATUSES}
                        dotClass={STATUS_DOTS[user.status]}
                        ariaLabel={`Update status for ${user.name}`}
                        onChange={(status) =>
                          handleStatusChange(user.id, status)
                        }
                      />
                    </td>

                    {/* Joined */}
                    <td className="px-5 py-4 text-xs whitespace-nowrap text-[#979797] xl:px-6">
                      {formatJoinedDate(user.createdAt)}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  )
}
