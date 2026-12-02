export type Role = "customer" | "technician" | "admin"

export type ApprovalStatus = "pending" | "approved" | "rejected"

export type BookingStatus =
  | "requested"
  | "approved"
  | "quoted"
  | "quote-accepted"
  | "in-progress"
  | "completed"
  | "rejected"
  | "cancelled"

export type PaymentStatus = "unpaid" | "paid"

export type ServiceCategory =
  | "Smartphone"
  | "Laptop & PC"
  | "AC"
  | "Refrigerator"
  | "TV"
  | "Washing Machine"
  | "Electrical"

export type ServiceMode = "Home Visit" | "Shop Drop-off"

export interface User {
  id: string
  name: string
  email: string
  image?: string
  role: Role
  phone?: string
  area?: string
  bio?: string
  plan?: "free" | "pro"
  createdAt?: string
}

export interface Service {
  id: string
  title: string
  category: ServiceCategory
  description: string
  image: string
  basePrice: number
  estimatedDuration: string
  serviceMode: ServiceMode
  serviceArea: string
  technicianName: string
  technicianEmail: string
  technicianImage?: string
  technicianBio?: string
  approvalStatus: ApprovalStatus
  isAvailable: boolean
  createdAt: string
}

export interface Booking {
  id: string
  serviceId: string
  serviceTitle: string
  serviceImage: string
  category: ServiceCategory
  basePrice: number
  technicianName: string
  technicianEmail: string
  customerName: string
  customerEmail: string
  customerPhone: string
  address: string
  preferredDate: string
  problemDescription: string
  status: BookingStatus
  finalAmount: number
  paymentStatus: PaymentStatus
  createdAt: string
  statusHistory?: { status: BookingStatus; changedAt: string }[]
  approvedBy?: string
  approvedAt?: string
  quoteNote?: string
  quotedAt?: string
  quoteAcceptedAt?: string
  workStartedAt?: string
  completedAt?: string
  paidAt?: string
  rating?: number
  review?: string
}

export interface PaymentRecord {
  id: string
  bookingId: string
  serviceTitle: string
  customerName: string
  customerEmail: string
  technicianName: string
  technicianEmail: string
  amount: number
  currency: string
  transactionId: string
  stripeSessionId: string
  paymentStatus: "paid"
  paidAt: string
}

export interface Paginated<T> {
  items: T[]
  total: number
  page: number
  limit: number
  totalPages: number
}

export interface ServiceQuery {
  search?: string
  category?: string
  mode?: string
  sort?: "newest" | "price-asc" | "price-desc"
  page?: number
  limit?: number
}

export const CATEGORIES: ServiceCategory[] = [
  "Smartphone",
  "Laptop & PC",
  "AC",
  "Refrigerator",
  "TV",
  "Washing Machine",
  "Electrical",
]

export const STATUS_LABELS: Record<BookingStatus, string> = {
  requested: "Pending review",
  approved: "Awaiting quote",
  quoted: "Quote sent",
  "quote-accepted": "Quote accepted",
  "in-progress": "In progress",
  completed: "Completed",
  rejected: "Rejected",
  cancelled: "Cancelled",
}

/** Statuses that still represent a live job (block a duplicate request). */
export const ACTIVE_BOOKING_STATUSES: BookingStatus[] = [
  "requested",
  "approved",
  "quoted",
  "quote-accepted",
  "in-progress",
]

/** Statuses a customer may still cancel from. */
export const CANCELLABLE_BOOKING_STATUSES: BookingStatus[] = [
  "requested",
  "approved",
  "quoted",
  "quote-accepted",
]
