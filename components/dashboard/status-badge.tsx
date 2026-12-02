import type {
  ApprovalStatus,
  BookingStatus,
  PaymentStatus,
} from "@/types"
import { STATUS_LABELS } from "@/types"
import { cn } from "cn"

const base =
  "inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[0.7rem] leading-none font-semibold whitespace-nowrap ring-1 ring-inset"

const bookingTones: Record<BookingStatus, string> = {
  requested: "bg-sky-500/10 text-sky-700 ring-sky-500/20 dark:text-sky-300",
  approved:
    "bg-indigo-500/10 text-indigo-700 ring-indigo-500/20 dark:text-indigo-300",
  quoted:
    "bg-violet-500/10 text-violet-700 ring-violet-500/20 dark:text-violet-300",
  "quote-accepted":
    "bg-cyan-500/10 text-cyan-700 ring-cyan-500/20 dark:text-cyan-300",
  "in-progress":
    "bg-amber-500/10 text-amber-700 ring-amber-500/20 dark:text-amber-300",
  completed:
    "bg-emerald-500/10 text-emerald-700 ring-emerald-500/20 dark:text-emerald-300",
  rejected: "bg-rose-500/10 text-rose-700 ring-rose-500/20 dark:text-rose-300",
  cancelled:
    "bg-slate-500/10 text-slate-600 ring-slate-500/20 dark:text-slate-300",
}

const approvalTones: Record<ApprovalStatus, string> = {
  pending: "bg-amber-500/10 text-amber-700 ring-amber-500/20 dark:text-amber-300",
  approved:
    "bg-emerald-500/10 text-emerald-700 ring-emerald-500/20 dark:text-emerald-300",
  rejected: "bg-rose-500/10 text-rose-700 ring-rose-500/20 dark:text-rose-300",
}

function Dot() {
  return <span className="size-1.5 rounded-full bg-current" aria-hidden="true" />
}

export function StatusBadge({
  status,
  className,
}: {
  status: BookingStatus
  className?: string
}) {
  return (
    <span className={cn(base, bookingTones[status], className)}>
      <Dot />
      {STATUS_LABELS[status]}
    </span>
  )
}

export function ApprovalBadge({
  status,
  className,
}: {
  status: ApprovalStatus
  className?: string
}) {
  return (
    <span className={cn(base, approvalTones[status], className)}>
      <Dot />
      {status.charAt(0).toUpperCase() + status.slice(1)}
    </span>
  )
}

export function PaymentBadge({
  status,
  className,
}: {
  status: PaymentStatus
  className?: string
}) {
  const paid = status === "paid"
  return (
    <span
      className={cn(
        base,
        paid
          ? "bg-emerald-500/10 text-emerald-700 ring-emerald-500/20 dark:text-emerald-300"
          : "bg-amber-500/10 text-amber-700 ring-amber-500/20 dark:text-amber-300",
        className,
      )}
    >
      <Dot />
      {paid ? "Paid" : "Unpaid"}
    </span>
  )
}

export function RoleBadge({
  role,
  className,
}: {
  role: "customer" | "technician" | "admin"
  className?: string
}) {
  return (
    <span
      className={cn(
        base,
        "bg-primary/8 text-primary ring-primary/15 capitalize",
        className,
      )}
    >
      {role}
    </span>
  )
}
