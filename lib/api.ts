import type {
  Booking,
  Paginated,
  PaymentRecord,
  Service,
  ServiceQuery,
  User,
} from "@/types"

export const API_BASE =
  process.env.NEXT_PUBLIC_API_URL ?? "https://assignmet9server.vercel.app/api"

export class ApiError extends Error {
  status: number

  constructor(message: string, status: number) {
    super(message)
    this.name = "ApiError"
    this.status = status
  }
}

type RequestOptions = Omit<RequestInit, "body"> & {
  body?: unknown
  auth?: boolean
}

export async function apiFetch<T>(
  path: string,
  options: RequestOptions = {},
): Promise<T> {
  const { body, auth = true, headers, ...rest } = options
  const token =
    typeof window === "undefined" ? null : localStorage.getItem("FixNest_token")

  const isForm = body instanceof FormData
  const requestBody =
    body === undefined ? undefined : isForm ? body : JSON.stringify(body)

  const response = await fetch(`${API_BASE}${path}`, {
    ...rest,
    credentials: "include",
    cache: "no-store",
    headers: {
      ...(body !== undefined && !isForm
        ? { "Content-Type": "application/json" }
        : {}),
      ...(auth && token ? { Authorization: `Bearer ${token}` } : {}),
      ...headers,
    },
    ...(requestBody !== undefined ? { body: requestBody } : {}),
  })

  const data = (await response.json().catch(() => ({}))) as Record<string, unknown>

  if (!response.ok) {
    // If the backend rejects a stale/rotated JWT, clear the actual key used by
    // setToken() so the next ensureToken() call can mint a fresh one from the
    // active session. The old "fixmate_token" key was never written by this
    // client, so leaving it in place caused every dashboard request to keep
    // sending the same rejected token in production.
    if (typeof window !== "undefined" && response.status === 401 && auth) {
      clearToken()
    }

    const message =
      typeof data.message === "string"
        ? data.message
        : typeof data.error === "string"
          ? data.error
          : "Something went wrong"
    throw new ApiError(message, response.status)
  }

  return data as T
}

function toQuery(params: object) {
  const search = new URLSearchParams()
  for (const [key, value] of Object.entries(params)) {
    if (typeof value === "string" || typeof value === "number") {
      search.set(key, String(value))
    }
  }
  const result = search.toString()
  return result ? `?${result}` : ""
}

export const api = {
  services: {
    list(query: ServiceQuery = {}) {
      return apiFetch<Paginated<Service>>(`/services${toQuery(query)}`, {
        auth: false,
      })
    },
    featured() {
      return apiFetch<Service[]>("/services?featured=1", { auth: false })
    },
    get(id: string) {
      return apiFetch<Service>(`/services/${id}`, { auth: false })
    },
    mine() {
      return apiFetch<Service[]>("/services/mine")
    },
    create(payload: Partial<Service>) {
      return apiFetch<Service>("/services", { method: "POST", body: payload })
    },
    update(id: string, payload: Partial<Service>) {
      return apiFetch<Service>(`/services/${id}`, {
        method: "PATCH",
        body: payload,
      })
    },
    remove(id: string) {
      return apiFetch<{ message: string }>(`/services/${id}`, {
        method: "DELETE",
      })
    },
    toggleAvailability(id: string) {
      return apiFetch<Service>(`/services/${id}/availability`, {
        method: "PATCH",
      })
    },
  },
  bookings: {
    create(payload: Record<string, unknown>) {
      return apiFetch<Booking>("/bookings", { method: "POST", body: payload })
    },
    mine() {
      return apiFetch<Booking[]>("/bookings/my")
    },
    technician() {
      return apiFetch<Booking[]>("/bookings/technician")
    },
    cancel(id: string) {
      return apiFetch<Booking>(`/bookings/${id}/cancel`, { method: "PATCH" })
    },
    updateStatus(
      id: string,
      payload: { status: string; finalAmount?: number },
    ) {
      return apiFetch<Booking>(`/bookings/${id}/status`, {
        method: "PATCH",
        body: payload,
      })
    },
  },
  payments: {
    mine() {
      return apiFetch<PaymentRecord[]>("/payments/my")
    },
    checkout(bookingId: string) {
      return apiFetch<{ url: string }>("/payments/create-checkout-session", {
        method: "POST",
        body: { bookingId },
      })
    },
    verify(sessionId: string) {
      return apiFetch<{
        amount: number
        transactionId: string
        bookingId: string
      }>(`/payments/verify?session_id=${encodeURIComponent(sessionId)}`)
    },
  },
  admin: {
    users() {
      return apiFetch<User[]>("/admin/users")
    },
    updateRole(id: string, role: string) {
      return apiFetch<User>(`/admin/users/${id}/role`, {
        method: "PATCH",
        body: { role },
      })
    },
    services() {
      return apiFetch<Service[]>("/admin/services")
    },
    setApproval(id: string, approvalStatus: string) {
      return apiFetch<Service>(`/admin/services/${id}/approval`, {
        method: "PATCH",
        body: { approvalStatus },
      })
    },
    bookings() {
      return apiFetch<Booking[]>("/admin/bookings")
    },
    payments() {
      return apiFetch<PaymentRecord[]>("/admin/payments")
    },
  },
  users: {
    profile(payload: Record<string, unknown>) {
      return apiFetch<User>("/users/profile", {
        method: "PATCH",
        body: payload,
      })
    },
  },
  upload: {
    image(file: File) {
      const token = localStorage.getItem("FixNest_token")
      const form = new FormData()
      form.append("image", file)
      return apiFetch<{ url: string }>("/uploads/image", {
        method: "POST",
        body: form,
        headers: token ? { Authorization: `Bearer ${token}` } : undefined,
      })
    },
  },
}

export function getToken() {
  if (typeof window === "undefined") return null
  return localStorage.getItem("FixNest_token")
}

export function setToken(token: string) {
  localStorage.setItem("FixNest_token", token)
}

export function clearToken() {
  localStorage.removeItem("FixNest_token")
}
