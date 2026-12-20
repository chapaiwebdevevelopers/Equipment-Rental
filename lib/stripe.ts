import Stripe from "stripe"

const globalForStripe = globalThis as typeof globalThis & {
  __stripe?: Stripe
}

export function getStripe(): Stripe {
  const secretKey = process.env.STRIPE_SECRET_KEY?.trim()

  if (!secretKey) {
    throw new Error("Missing STRIPE_SECRET_KEY environment variable.")
  }

  if (!globalForStripe.__stripe) {
    globalForStripe.__stripe = new Stripe(secretKey)
  }

  return globalForStripe.__stripe
}
