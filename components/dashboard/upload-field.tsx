"use client"

import { useEffect, useMemo } from "react"
import { ImagePlus } from "lucide-react"

import { Field } from "@/components/dashboard/form"
import { Thumbnail } from "@/components/dashboard/media"
import { cn } from "@/lib/utils"

export function UploadField({
  id,
  label,
  file,
  onFile,
  currentImage,
  error,
  hint,
  required,
  className,
}: {
  id: string
  label: string
  file: File | null
  onFile: (file: File | null) => void
  currentImage?: string
  error?: string
  hint?: string
  required?: boolean
  className?: string
}) {
  const preview = useMemo(
    () => (file ? URL.createObjectURL(file) : null),
    [file],
  )

  useEffect(() => {
    return () => {
      if (preview) URL.revokeObjectURL(preview)
    }
  }, [preview])

  return (
    <Field
      id={id}
      label={label}
      error={error}
      hint={hint}
      required={required}
      className={className}
    >
      <div
        className={cn(
          "flex items-center gap-4 rounded-xl border border-dashed border-input bg-background/60 p-3 transition-colors hover:border-primary/50",
          error && "border-destructive/60",
        )}
      >
        <Thumbnail
          src={preview ?? currentImage}
          alt="Selected upload preview"
          className="size-16 rounded-xl"
        />
        <div className="min-w-0 flex-1">
          <label
            htmlFor={id}
            className="inline-flex cursor-pointer items-center gap-2 rounded-lg border border-input bg-background px-3 py-1.5 text-xs font-semibold transition-colors hover:bg-muted"
          >
            <ImagePlus className="size-3.5" aria-hidden="true" />
            {file || currentImage ? "Change photo" : "Choose photo"}
          </label>
          <input
            id={id}
            type="file"
            accept="image/*"
            className="sr-only"
            onChange={(event) => onFile(event.target.files?.[0] ?? null)}
          />
          <p className="mt-2 truncate text-xs text-muted-foreground">
            {file ? file.name : currentImage ? "Current photo will be kept" : "PNG, JPG or WEBP"}
          </p>
        </div>
      </div>
    </Field>
  )
}
