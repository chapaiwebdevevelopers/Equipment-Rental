import type { GETMETHOD } from "@/type"
import { server } from "@/lib/actions/actions"
import { authFetch } from "@/lib/actions/roles"

export const getMethodApi = async <TResponse = unknown>(
  api: string,
  method: GETMETHOD = "GET",
  authenticated = false
): Promise<TResponse> => {
  const path = api.replace(/^\/+/, "")

  if (authenticated) {
    return (await authFetch(`${server}/${path}`, {
      method,
    })) as TResponse
  }

  const res = await fetch(`${server}/${path}`, {
    method,
    cache: "no-store",
  })

  if (!res.ok) {
    let message = `Request failed (${res.status} ${res.statusText})`
    try {
      const body = (await res.json()) as { message?: string; error?: string }
      message = body.message || body.error || message
    } catch {
      // Keep the default HTTP error message when the body is not JSON.
    }
    throw new Error(message)
  }

  return (await res.json()) as TResponse
}

