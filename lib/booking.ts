import type { RentalType } from "@/type"

const DAY_IN_MS = 24 * 60 * 60 * 1000

export type BookingEstimate =
  | { status: "incomplete" }
  | { status: "invalid"; message: string }
  | {
      status: "valid"
      units: number
      unitLabel: string
      totalPrice: number
      days: number | null
      rawWeeks: number | null
    }

function parseDateOnly(value: string): number | null {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(value)
  if (!match) return null

  const year = Number(match[1])
  const month = Number(match[2])
  const day = Number(match[3])
  const time = Date.UTC(year, month - 1, day)
  const date = new Date(time)

  if (
    date.getUTCFullYear() !== year ||
    date.getUTCMonth() !== month - 1 ||
    date.getUTCDate() !== day
  ) {
    return null
  }

  return time
}

function parseMonthOnly(value: string): { year: number; month: number } | null {
  const match = /^(\d{4})-(\d{2})$/.exec(value)
  if (!match) return null

  const year = Number(match[1])
  const month = Number(match[2])
  if (month < 1 || month > 12) return null

  return { year, month }
}

export function getBookingEstimate(
  rentalPrice: number,
  rentalType: RentalType,
  start: string,
  end: string
): BookingEstimate {
  if (!start || !end) {
    return { status: "incomplete" }
  }

  const price =
    Number.isFinite(rentalPrice) && rentalPrice > 0 ? rentalPrice : 0

  if (rentalType === "Monthly") {
    const startMonth = parseMonthOnly(start)
    const endMonth = parseMonthOnly(end)

    if (!startMonth || !endMonth) {
      return {
        status: "invalid",
        message: "Please select valid start and end months.",
      }
    }

    const units =
      (endMonth.year - startMonth.year) * 12 +
      (endMonth.month - startMonth.month) +
      1

    if (units < 1) {
      return {
        status: "invalid",
        message: "End month must be on or after the start month.",
      }
    }

    return {
      status: "valid",
      units,
      unitLabel: units === 1 ? "month" : "months",
      totalPrice: Math.round(price * units * 100) / 100,
      days: null,
      rawWeeks: null,
    }
  }

  const startDate = parseDateOnly(start)
  const endDate = parseDateOnly(end)

  if (startDate === null || endDate === null) {
    return {
      status: "invalid",
      message: "Please select valid start and end dates.",
    }
  }

  // Rentals include both the pick-up and return day.
  const days = Math.floor((endDate - startDate) / DAY_IN_MS) + 1

  if (days < 1) {
    return {
      status: "invalid",
      message: "End date must be on or after the start date.",
    }
  }

  const units = rentalType === "Weekly" ? Math.ceil(days / 7) : days
  const unitLabel =
    rentalType === "Weekly"
      ? units === 1
        ? "week"
        : "weeks"
      : units === 1
        ? "day"
        : "days"

  return {
    status: "valid",
    units,
    unitLabel,
    totalPrice: Math.round(price * units * 100) / 100,
    days,
    rawWeeks: rentalType === "Weekly" ? days / 7 : null,
  }
}

export function toDateInputValue(date = new Date()): string {
  const year = date.getFullYear()
  const month = String(date.getMonth() + 1).padStart(2, "0")
  const day = String(date.getDate()).padStart(2, "0")
  return `${year}-${month}-${day}`
}

export function toMonthInputValue(date = new Date()): string {
  const year = date.getFullYear()
  const month = String(date.getMonth() + 1).padStart(2, "0")
  return `${year}-${month}`
}
