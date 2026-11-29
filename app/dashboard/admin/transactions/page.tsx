"use client"

import { useCallback } from "react"
import { ReceiptText, Wallet } from "lucide-react"

import { DataTable } from "@/components/dashboard/data-table"
import { EmptyState, ErrorState } from "@/components/dashboard/empty-state"
import { TableSkeleton } from "@/components/dashboard/loading"
import { PageHeader } from "@/components/dashboard/page-header"
import { Panel } from "@/components/dashboard/panel"
import { StatCard } from "@/components/dashboard/stat-card"
import { useAsyncData } from "@/components/dashboard/use-async-data"
import { formatDate, formatMoney } from "@/components/dashboard/format"
import { useAuth } from "@/lib/auth-provider"
import { api } from "@/lib/api"
import type { PaymentRecord } from "@/types"

export default function AdminTransactionsPage() {
  const { ensureToken } = useAuth()
  const load = useCallback(async () => {
    await ensureToken()
    return api.admin.payments()
  }, [ensureToken])
  const { data: payments, loading, error, reload } = useAsyncData(load)

  if (loading) return <TableSkeleton />
  if (error || !payments) return <ErrorState message={error ?? undefined} onRetry={reload} />

  const revenue = payments.reduce((sum, payment) => sum + payment.amount, 0)

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Admin workspace"
        title="Transactions"
        description="Track payments across every completed service."
      />

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
        <StatCard
          label="Total revenue"
          value={formatMoney(revenue)}
          icon={Wallet}
          tone="emerald"
          hint="Sum of all successful payments"
        />
        <StatCard
          label="Transactions"
          value={payments.length}
          icon={ReceiptText}
          tone="sky"
          hint="Paid bookings on the platform"
        />
      </div>

      <Panel title="Payment log" description="Newest records first" bodyClassName="p-0">
        <DataTable
          caption="All platform payments"
          rows={[...payments].sort((a, b) => b.paidAt.localeCompare(a.paidAt))}
          rowKey={(payment) => payment.id}
          columns={[
            {
              key: "service",
              header: "Service",
              cell: (payment) => (
                <div className="min-w-0">
                  <p className="truncate font-medium">{payment.serviceTitle}</p>
                  <p className="truncate text-xs text-muted-foreground">
                    Booking {payment.bookingId.slice(0, 8)}
                  </p>
                </div>
              ),
            },
            {
              key: "customer",
              header: "Customer",
              cell: (payment) => payment.customerName,
            },
            {
              key: "technician",
              header: "Technician",
              cell: (payment) => payment.technicianName,
            },
            {
              key: "amount",
              header: "Amount",
              cell: (payment) => (
                <span className="font-semibold tabular-nums">
                  {formatMoney(payment.amount, payment.currency)}
                </span>
              ),
            },
            {
              key: "transaction",
              header: "Transaction ID",
              cell: (payment) => (
                <span className="font-mono text-xs text-muted-foreground">
                  {payment.transactionId}
                </span>
              ),
            },
            {
              key: "date",
              header: "Paid on",
              cell: (payment) => formatDate(payment.paidAt),
            },
          ]}
          empty={
            <EmptyState
              icon={ReceiptText}
              title="No transactions yet"
              description="Payments will appear here as jobs are completed."
            />
          }
          mobileCard={(payment: PaymentRecord) => (
            <div className="rounded-2xl border border-border/70 bg-card p-4">
              <div className="flex items-start justify-between gap-3">
                <div className="min-w-0">
                  <p className="truncate text-sm font-semibold">{payment.serviceTitle}</p>
                  <p className="mt-0.5 text-xs text-muted-foreground">
                    {payment.customerName} → {payment.technicianName}
                  </p>
                </div>
                <span className="shrink-0 text-sm font-semibold tabular-nums text-emerald-600 dark:text-emerald-300">
                  {formatMoney(payment.amount, payment.currency)}
                </span>
              </div>
              <div className="mt-3 flex items-center justify-between gap-2 border-t border-border/60 pt-3 text-xs text-muted-foreground">
                <span className="truncate font-mono">{payment.transactionId}</span>
                <span>{formatDate(payment.paidAt)}</span>
              </div>
            </div>
          )}
        />
      </Panel>
    </div>
  )
}
