"use client"

import { useCallback } from "react"
import { CreditCard, ReceiptText, Wallet } from "lucide-react"

import { DataTable } from "@/components/dashboard/data-table"
import { EmptyState, ErrorState } from "@/components/dashboard/empty-state"
import { TableSkeleton } from "@/components/dashboard/loading"
import { LinkButton } from "@/components/dashboard/link-button"
import { PageHeader } from "@/components/dashboard/page-header"
import { Panel } from "@/components/dashboard/panel"
import { StatCard } from "@/components/dashboard/stat-card"
import { PaymentBadge } from "@/components/dashboard/status-badge"
import { useAsyncData } from "@/components/dashboard/use-async-data"
import { formatDate, formatMoney } from "@/components/dashboard/format"
import { useAuth } from "@/lib/auth-provider"
import { api } from "@/lib/api"

export default function CustomerPaymentsPage() {
  const { ensureToken } = useAuth()
  const load = useCallback(async () => {
    await ensureToken()
    return api.payments.mine()
  }, [ensureToken])
  const { data: payments, loading, error, reload } = useAsyncData(load)

  if (loading) return <TableSkeleton />
  if (error || !payments) return <ErrorState message={error ?? undefined} onRetry={reload} />

  const total = payments.reduce((sum, payment) => sum + payment.amount, 0)

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Customer workspace"
        title="Payment history"
        description="A clear record of every completed and paid job."
      />

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
        <StatCard
          label="Total paid"
          value={formatMoney(total)}
          icon={Wallet}
          tone="emerald"
          hint="Across all completed jobs"
        />
        <StatCard
          label="Transactions"
          value={payments.length}
          icon={ReceiptText}
          tone="sky"
          hint="Successful payments only"
        />
      </div>

      <Panel title="Transactions" description="Receipts from your service bookings" bodyClassName="p-0">
        <DataTable
          caption="Your payment history"
          rows={payments}
          rowKey={(payment) => payment.id}
          columns={[
            {
              key: "service",
              header: "Service",
              cell: (payment) => (
                <div className="min-w-0">
                  <p className="truncate font-medium">{payment.serviceTitle}</p>
                  <p className="text-xs text-muted-foreground">
                    Booking {payment.bookingId.slice(0, 8)}
                  </p>
                </div>
              ),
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
            {
              key: "status",
              header: "Status",
              cell: () => <PaymentBadge status="paid" />,
            },
          ]}
          empty={
            <EmptyState
              icon={CreditCard}
              title="No payments yet"
              description="Payments appear here after you complete and pay for a job."
              action={
                <LinkButton href="/dashboard/customer/bookings" size="sm">
                  View bookings
                </LinkButton>
              }
            />
          }
        />
      </Panel>
    </div>
  )
}
