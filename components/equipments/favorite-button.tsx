"use client"

import { useEffect, useState } from "react"
import { usePathname, useRouter } from "next/navigation"
import { Heart, Loader2 } from "lucide-react"

import { Button } from "@/components/ui/button"
import { addFavorite, removeFavorite } from "@/lib/actions/actions"
import { getMethodApi } from "@/lib/api/equipment"
import { authClient } from "@/lib/auth-client"
import { toast } from "@/lib/toast"
import { cn } from "@/lib/utils"

interface FavoriteButtonProps {
  equipmentId: string
  className?: string
}

export function FavoriteButton({
  equipmentId,
  className,
}: FavoriteButtonProps) {
  const router = useRouter()
  const pathname = usePathname()
  const { data: session, isPending } = authClient.useSession()
  const userId = session?.user?.id ?? ""
  const queryKey = userId && equipmentId ? `${userId}:${equipmentId}` : ""
  console.log(queryKey)
  const [favoriteState, setFavoriteState] = useState<{
    key: string
    favorited: boolean
  } | null>(null)
  const [isSaving, setIsSaving] = useState(false)

  useEffect(() => {

    if (!queryKey) return

    let cancelled = false
    getMethodApi<{ favorited?: boolean }>(
      `favorites/status?userId=${encodeURIComponent(
        userId
      )}&equipmentId=${encodeURIComponent(equipmentId)}`,
      "GET",
      true
    )
      .then((result) => {
        if (!cancelled) {
          setFavoriteState({
            key: queryKey,
            favorited: Boolean(result?.favorited),
          })
        }
      })
      .catch((error) => {
        if (!cancelled) {
          console.error("Failed to check favorite:", error)
          setFavoriteState({ key: queryKey, favorited: false })
        }
      })

    return () => {
      cancelled = true
    }
  }, [queryKey, userId, equipmentId])

  
  const isChecking = Boolean(queryKey) && favoriteState?.key !== queryKey
  console.log("isChecking",isChecking)
  const isFavorite =Boolean (
    queryKey && favoriteState?.key === queryKey && favoriteState.favorited
    
  )
  console.log("isFavorite:",isFavorite)

  async function handleToggle() {
    if (!userId) {
      toast.info(
        "Sign in to save favorites",
        "Log in as a customer to keep track of equipment you like."
      )
      router.push(
        `/login?callbackUrl=${encodeURIComponent(pathname || "/equipments")}`
      )
      return
    }

    setIsSaving(true)
    try {
      if (isFavorite) {
        await removeFavorite(userId, equipmentId)
        setFavoriteState({ key: queryKey, favorited: false })
        toast.success("Removed from favorites")
      } else {
        await addFavorite(userId, equipmentId)
        setFavoriteState({ key: queryKey, favorited: true })
        toast.success(
          "Added to favorites",
          "Find it any time in your customer dashboard."
        )
      }
    } catch (error) {
      toast.error(
        "Could not update favorites",
        error instanceof Error ? error.message : "Please try again."
      )
    } finally {
      setIsSaving(false)
    }
  }

  const isBusy = isSaving || isChecking || isPending

  return (
    <Button
      type="button"
      variant={isFavorite ? "secondary" : "outline"}
      onClick={handleToggle}
      disabled={isBusy || !equipmentId}
      aria-pressed={isFavorite}
      className={cn(
        "h-10 w-full rounded-xl text-sm font-semibold",
        isFavorite
          ? "border-[#b7555a]/40 bg-[#b7555a]/10 text-[#b7555a] hover:bg-[#b7555a]/15"
          : "border-[#d9d9d9] text-[#000000] hover:border-[#b7555a] hover:text-[#b7555a] dark:border-white/15 dark:text-white",
        className
      )}
    >
      {isBusy ? (
        <Loader2 className="size-4 animate-spin" aria-hidden="true" />
      ) : (
        <Heart
          className={cn("size-4", isFavorite && "fill-current")}
          aria-hidden="true"
        />
      )}
      {isFavorite ? "Saved to Favorites" : "Add to Favorites"}
    </Button>
  )
}
