"use client"

import { useEffect } from "react"
import { House, RotateCcw, TriangleAlert } from "lucide-react"

import { LinkButton } from "@/components/dashboard/link-button"
import { Button } from "@/components/ui/button"

export default function DashboardError({
  error,
  retry,
}: {
  error: unknown
  retry: () => void
}) {
  useEffect(() => {
    console.error(error)
  }, [error])

  const message = error instanceof Error ? error.message : "An unexpected error occurred."

  return (
    <div className="flex min-h-[60vh] items-center justify-center px-4">
      <div className="w-full max-w-md rounded-2xl border border-border/70 bg-card p-8 text-center shadow-sm">
        <span className="mx-auto mb-5 flex size-12 items-center justify-center rounded-2xl bg-destructive/10 text-destructive ring-1 ring-destructive/15">
          <TriangleAlert className="size-5" aria-hidden="true" />
        </span>
        <h1 className="text-xl font-semibold tracking-tight">We hit a snag</h1>
        <p className="mt-2 text-sm text-muted-foreground">{message}</p>
        <div className="mt-6 flex flex-col-reverse justify-center gap-2 sm:flex-row">
          <LinkButton href="/" variant="outline">
            <House className="size-4" aria-hidden="true" />
            Back home
          </LinkButton>
          <Button type="button" onClick={retry}>
            <RotateCcw className="size-4" aria-hidden="true" />
            Try again
          </Button>
        </div>
      </div>
    </div>
  )
}
