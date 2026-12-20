"use client"

import { useState } from "react"
import { AlertCircle, CreditCard, Loader2, ShieldCheck } from "lucide-react"

import { Button } from "@/components/ui/button"
import { toast } from "@/lib/toast"

interface StripePaymentButtonProps {
  bookingId: string
  amount: number
}

export function StripePaymentButton({
  bookingId,
  amount,
}: StripePaymentButtonProps) {
  const [isRedirecting, setIsRedirecting] = useState(false)
  const [error, setError] = useState<string | null>(null)

  async function handlePayment() {
    if (isRedirecting) return

    setIsRedirecting(true)
    setError(null)

    try {
      const response = await fetch("/api/checkout/session", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ bookingId }),
      })

      const data = (await response.json().catch(() => null)) as {
        url?: string
        error?: string
      } | null

      if (!response.ok || !data?.url) {
        throw new Error(data?.error || "Unable to start Stripe checkout.")
      }

      window.location.assign(data.url)
    } catch (paymentError) {
      const message =
        paymentError instanceof Error
          ? paymentError.message
          : "Unable to start Stripe checkout."

      setError(message)
      toast.error("Stripe checkout failed", message)
      setIsRedirecting(false)
    }
  }

  return (
    <div className="space-y-3">
      {error && (
        <div
          role="alert"
          className="flex items-start gap-2.5 rounded-2xl border border-[#b7555a]/30 bg-[#ff3c002b]/30 px-4 py-3 text-sm text-[#b7555a] dark:bg-[#b7555a]/15 dark:text-[#ff9aa0]"
        >
          <AlertCircle className="mt-0.5 size-4 shrink-0" aria-hidden="true" />
          <span>{error}</span>
        </div>
      )}

      <Button
        type="button"
        onClick={() => void handlePayment()}
        disabled={isRedirecting}
        className="h-12 w-full rounded-xl bg-[#b7555a] text-sm font-semibold text-white shadow-sm shadow-[#b7555a]/20 transition-all hover:bg-[#b7555a]/90"
      >
        {isRedirecting ? (
          <Loader2 className="size-4 animate-spin" aria-hidden="true" />
        ) : (
          <CreditCard className="size-4" aria-hidden="true" />
        )}
        {isRedirecting ? (
          "Redirecting to Stripe..."
        ) : (
          <>
            Pay Now
            <span className="ml-1 rounded-full bg-white/20 px-2 py-0.5 text-xs font-bold">
              ${amount.toFixed(2)}
            </span>
          </>
        )}
      </Button>

      <p className="flex items-center justify-center gap-1.5 text-center text-[11px] text-[#979797]">
        <ShieldCheck className="size-3.5 shrink-0" aria-hidden="true" />
        Secured by Stripe. You will be redirected to complete your payment.
      </p>
    </div>
  )
}
