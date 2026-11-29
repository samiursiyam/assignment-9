import type { ChartDatum } from "@/components/dashboard/charts"
import { STATUS_LABELS, type Booking, type BookingStatus } from "@/types"

const STATUS_COLORS: Record<BookingStatus, string> = {
  requested: "#38bdf8",
  accepted: "#6366f1",
  "in-progress": "#f59e0b",
  completed: "#10b981",
  rejected: "#f43f5e",
  cancelled: "#94a3b8",
}

const STATUS_ORDER: BookingStatus[] = [
  "requested",
  "accepted",
  "in-progress",
  "completed",
  "rejected",
  "cancelled",
]

export function bookingStatusChartData(bookings: Booking[]): ChartDatum[] {
  return STATUS_ORDER.map((status) => ({
    name: STATUS_LABELS[status],
    value: bookings.filter((booking) => booking.status === status).length,
    color: STATUS_COLORS[status],
  }))
}

export function approvalChartData(
  services: { approvalStatus: "pending" | "approved" | "rejected" }[],
): ChartDatum[] {
  const colors = {
    Approved: "#10b981",
    Pending: "#f59e0b",
    Rejected: "#f43f5e",
  }
  return (["Approved", "Pending", "Rejected"] as const).map((name) => ({
    name,
    value: services.filter(
      (service) => service.approvalStatus.toLowerCase() === name.toLowerCase(),
    ).length,
    color: colors[name],
  }))
}
