import { auth } from "@/lib/auth"
import { isValidHttpUrl } from "@/lib/auth/validation"
import {
  attachStripeSession,
  getCheckoutOrder,
  isValidBookingId,
} from "@/lib/checkout"
import { getStripe } from "@/lib/stripe"

export const runtime = "nodejs"

function getRequestOrigin(request: Request): string {
  const forwardedHost = request.headers.get("x-forwarded-host")
  const host = forwardedHost || request.headers.get("host")
  const forwardedProto = request.headers.get("x-forwarded-proto")

  if (host) {
    const proto =
      forwardedProto ||
      (host.startsWith("localhost") || host.startsWith("127.0.0.1")
        ? "http"
        : "https")
    return `${proto}://${host}`
  }

  const origin = request.headers.get("origin")
  if (origin) return origin

  const configured = process.env.BETTER_AUTH_URL?.trim()
  if (configured) return configured.replace(/\/+$/, "")

  return new URL(request.url).origin
}

function formatPeriodDate(value: string): string {
  const monthMatch = /^(\d{4})-(\d{2})$/.exec(value)
  if (monthMatch) {
    const date = new Date(Number(monthMatch[1]), Number(monthMatch[2]) - 1, 1)
    return date.toLocaleDateString("en-US", {
      month: "short",
      year: "numeric",
    })
  }

  const dayMatch = /^(\d{4})-(\d{2})-(\d{2})$/.exec(value)
  if (dayMatch) {
    const date = new Date(
      Number(dayMatch[1]),
      Number(dayMatch[2]) - 1,
      Number(dayMatch[3])
    )
    return date.toLocaleDateString("en-US", {
      month: "short",
      day: "numeric",
      year: "numeric",
    })
  }

  return value || "—"
}

function formatUnits(units: number, rentalType: string): string {
  if (rentalType === "Monthly") {
    return `${units} ${units === 1 ? "month" : "months"}`
  }
  if (rentalType === "Weekly") {
    return `${units} ${units === 1 ? "week" : "weeks"}`
  }
  return `${units} ${units === 1 ? "day" : "days"}`
}

export async function POST(request: Request) {
  try {
    const session = await auth.api.getSession({ headers: request.headers })

    if (!session?.user?.id) {
      return Response.json(
        { error: "Please sign in to continue with payment." },
        { status: 401 }
      )
    }

    const body = (await request.json().catch(() => null)) as {
      bookingId?: unknown
    } | null
    const bookingId = String(body?.bookingId ?? "").trim()

    if (!bookingId || !isValidBookingId(bookingId)) {
      return Response.json(
        { error: "Invalid booking id." },
        { status: 400 }
      )
    }

    const order = await getCheckoutOrder(bookingId)

    if (!order) {
      return Response.json({ error: "Booking not found." }, { status: 404 })
    }

    if (order.customerId && order.customerId !== session.user.id) {
      return Response.json(
        { error: "You are not allowed to pay for this booking." },
        { status: 403 }
      )
    }

    if (order.paymentStatus === "PAID") {
      return Response.json(
        { error: "This booking has already been paid." },
        { status: 409 }
      )
    }

    if (!Number.isFinite(order.totalPrice) || order.totalPrice <= 0) {
      return Response.json(
        { error: "This booking has an invalid total amount." },
        { status: 400 }
      )
    }

    const origin = getRequestOrigin(request)
    const stripe = getStripe()
    const imageUrl = order.equipment?.imageUrl
    const images =
      imageUrl && isValidHttpUrl(imageUrl) ? [imageUrl] : undefined

    const checkoutSession = await stripe.checkout.sessions.create({
      mode: "payment",
      line_items: [
        {
          quantity: 1,
          price_data: {
            currency: "usd",
            unit_amount: Math.round(order.totalPrice * 100),
            product_data: {
              name: order.equipmentName,
              description: `${order.rentalType} rental • ${formatUnits(
                order.units,
                order.rentalType
              )} • ${formatPeriodDate(order.startDate)} to ${formatPeriodDate(
                order.endDate
              )}`,
              ...(images ? { images } : {}),
            },
          },
        },
      ],
      metadata: {
        bookingId: order.id,
        equipmentId: order.equipmentId,
        customerId: order.customerId,
      },
      client_reference_id: order.id,
      ...(session.user.email ? { customer_email: session.user.email } : {}),
      success_url: `${origin}/checkout/success?session_id={CHECKOUT_SESSION_ID}&bookingId=${encodeURIComponent(
        order.id
      )}`,
      cancel_url: `${origin}/checkout/${encodeURIComponent(
        order.equipmentId
      )}?bookingId=${encodeURIComponent(order.id)}&cancelled=1`,
    })

    if (!checkoutSession.url) {
      throw new Error("Stripe did not return a checkout URL.")
    }

    await attachStripeSession(order.id, checkoutSession.id)

    return Response.json({
      url: checkoutSession.url,
      sessionId: checkoutSession.id,
    })
  } catch (error) {
    console.error("Failed to create Stripe checkout session:", error)

    return Response.json(
      { error: "Unable to start Stripe checkout. Please try again." },
      { status: 500 }
    )
  }
}
