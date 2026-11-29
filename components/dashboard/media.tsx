"use client"

import { useState } from "react"
import { UserRound, Wrench } from "lucide-react"

import { initials } from "@/components/dashboard/format"
import { cn } from "@/lib/utils"

export function Avatar({
  src,
  name,
  className,
}: {
  src?: string | null
  name?: string | null
  className?: string
}) {
  const [failedSrc, setFailedSrc] = useState<string | null>(null)
  const failed = Boolean(src) && failedSrc === src

  return (
    <span
      className={cn(
        "inline-flex size-9 shrink-0 items-center justify-center overflow-hidden rounded-full bg-primary/10 text-xs font-semibold text-primary ring-2 ring-background",
        className,
      )}
    >
      {src && !failed ? (
        // Service images can come from any configured upload host.
        // eslint-disable-next-line @next/next/no-img-element
        <img
          src={src}
          alt={name ?? "Profile photo"}
          className="size-full object-cover"
          onError={() => setFailedSrc(src)}
        />
      ) : name?.trim() ? (
        initials(name)
      ) : (
        <UserRound className="size-4" aria-hidden="true" />
      )}
    </span>
  )
}

export function Thumbnail({
  src,
  alt,
  className,
}: {
  src?: string | null
  alt: string
  className?: string
}) {
  const [failedSrc, setFailedSrc] = useState<string | null>(null)
  const failed = Boolean(src) && failedSrc === src

  return (
    <span
      className={cn(
        "inline-flex size-11 shrink-0 items-center justify-center overflow-hidden rounded-xl bg-muted text-muted-foreground ring-1 ring-border/70",
        className,
      )}
    >
      {src && !failed ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img
          src={src}
          alt={alt}
          loading="lazy"
          className="size-full object-cover"
          onError={() => setFailedSrc(src)}
        />
      ) : (
        <Wrench className="size-4.5" aria-hidden="true" />
      )}
    </span>
  )
}
