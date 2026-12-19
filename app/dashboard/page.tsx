"use client"

import { useEffect } from "react"
import { useRouter } from "next/navigation"
import { Loader2 } from "lucide-react"

import { authClient } from "@/lib/auth-client"

export default function DashboardPage() {
  const router = useRouter()
  const { data: session, isPending } = authClient.useSession()

  useEffect(() => {
    if (isPending) return

    if (!session?.user) {
      router.replace("/login?callbackUrl=%2Fdashboard")
      return
    }

    const role = session.user.role ?? "customer"
    router.replace(`/dashboard/${role}`)
  }, [isPending, router, session])

  return (
    <div className="flex min-h-[60vh] items-center justify-center gap-2 text-sm text-[#979797]">
      <Loader2 className="size-4 animate-spin" aria-hidden="true" />
      Loading your dashboard...
    </div>
  )
}
