import type { ReactNode } from "react"

import { EmptyState } from "@/components/dashboard/empty-state"
import { cn } from "@/lib/utils"

export type DataTableColumn<T> = {
  key: string
  header: string
  cell: (row: T) => ReactNode
  headerClassName?: string
  cellClassName?: string
  hideOnMobile?: boolean
}

export function DataTable<T>({
  columns,
  rows,
  rowKey,
  empty,
  mobileCard,
  caption,
}: {
  columns: DataTableColumn<T>[]
  rows: T[]
  rowKey: (row: T) => string
  empty?: ReactNode
  mobileCard?: (row: T) => ReactNode
  caption?: string
}) {
  if (!rows.length) {
    return (
      <>
        {empty ?? (
          <EmptyState title="Nothing to show yet" description="Check back soon." />
        )}
      </>
    )
  }

  return (
    <>
      <div className="hidden overflow-x-auto md:block">
        <table className="w-full min-w-[720px] border-collapse text-left text-sm">
          {caption ? <caption className="sr-only">{caption}</caption> : null}
          <thead>
            <tr className="border-b border-border/70">
              {columns.map((column) => (
                <th
                  key={column.key}
                  scope="col"
                  className={cn(
                    "px-3 py-3 text-[0.7rem] font-semibold tracking-wider text-muted-foreground uppercase first:pl-5 last:pr-5",
                    column.headerClassName,
                  )}
                >
                  {column.header}
                </th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-border/60">
            {rows.map((row) => (
              <tr key={rowKey(row)} className="transition-colors hover:bg-muted/35">
                {columns.map((column) => (
                  <td
                    key={column.key}
                    className={cn(
                      "px-3 py-3 align-middle first:pl-5 last:pr-5",
                      column.cellClassName,
                    )}
                  >
                    {column.cell(row)}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <div className="space-y-3 md:hidden">
        {rows.map((row) => (
          <div key={rowKey(row)}>
            {mobileCard ? (
              mobileCard(row)
            ) : (
              <div className="rounded-xl border border-border/70 bg-background/40 p-4">
                {columns
                  .filter((column) => !column.hideOnMobile)
                  .map((column) => (
                    <div
                      key={column.key}
                      className="flex items-start justify-between gap-4 py-1.5"
                    >
                      <span className="text-xs text-muted-foreground">
                        {column.header}
                      </span>
                      <span className="min-w-0 text-right text-sm font-medium">
                        {column.cell(row)}
                      </span>
                    </div>
                  ))}
              </div>
            )}
          </div>
        ))}
      </div>
    </>
  )
}
