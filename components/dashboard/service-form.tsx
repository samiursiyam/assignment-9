"use client"

import { useState } from "react"
import { LoaderCircle } from "lucide-react"
import { toast } from "sonner"

import { errorMessage } from "@/components/dashboard/format"
import { Field, inputClass, textareaClass } from "@/components/dashboard/form"
import { UploadField } from "@/components/dashboard/upload-field"
import { Button } from "@/components/ui/button"
import { useAuth } from "@/lib/auth-provider"
import { api } from "@/lib/api"
import {
  CATEGORIES,
  type Service,
  type ServiceCategory,
  type ServiceMode,
} from "@/types"

type FormState = {
  title: string
  category: ServiceCategory | ""
  description: string
  basePrice: string
  estimatedDuration: string
  serviceMode: ServiceMode | ""
  serviceArea: string
  image: string
}

const MODES: ServiceMode[] = ["Home Visit", "Shop Drop-off"]

function buildForm(initial?: Service): FormState {
  return {
    title: initial?.title ?? "",
    category: initial?.category ?? CATEGORIES[0],
    description: initial?.description ?? "",
    basePrice: initial ? String(initial.basePrice) : "",
    estimatedDuration: initial?.estimatedDuration ?? "",
    serviceMode: initial?.serviceMode ?? "Home Visit",
    serviceArea: initial?.serviceArea ?? "",
    image: initial?.image ?? "",
  }
}

export function ServiceForm({
  initial,
  onSubmit,
  submitLabel = "Save service",
}: {
  initial?: Service
  onSubmit: (payload: Partial<Service>) => Promise<void>
  submitLabel?: string
}) {
  const { user, ensureToken } = useAuth()
  const [form, setForm] = useState<FormState>(() => buildForm(initial))
  const [file, setFile] = useState<File | null>(null)
  const [errors, setErrors] = useState<Record<string, string>>({})
  const [busy, setBusy] = useState(false)

  const technicianName = initial?.technicianName || user?.name || ""
  const technicianEmail = initial?.technicianEmail || user?.email || ""
  const technicianBio = initial?.technicianBio || user?.bio || ""

  const update = <K extends keyof FormState>(key: K, value: FormState[K]) => {
    setForm((previous) => ({ ...previous, [key]: value }))
    setErrors((previous) => {
      if (!previous[key]) return previous
      const next = { ...previous }
      delete next[key]
      return next
    })
  }

  const validate = () => {
    const next: Record<string, string> = {}
    if (form.title.trim().length < 4)
      next.title = "Use at least 4 characters for the title."
    if (!form.category) next.category = "Choose a category."
    if (form.description.trim().length < 10)
      next.description = "Describe the service in at least 10 characters."
    const price = Number(form.basePrice)
    if (!Number.isFinite(price) || price <= 0)
      next.basePrice = "Enter a price greater than 0."
    if (!form.estimatedDuration.trim())
      next.estimatedDuration = "Add an estimated duration."
    if (!form.serviceMode) next.serviceMode = "Choose a service mode."
    if (!form.serviceArea.trim()) next.serviceArea = "Add the area you serve."
    if (!initial?.image && !file) next.image = "Upload a service photo."
    return next
  }

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    const nextErrors = validate()
    setErrors(nextErrors)
    if (Object.keys(nextErrors).length) {
      toast.error("Please fix the highlighted fields.")
      return
    }

    setBusy(true)
    try {
      const token = await ensureToken()
      if (!token) throw new Error("Your session expired. Please sign in again.")

      let image = initial?.image ?? ""
      if (file) {
        const uploaded = await api.upload.image(file)
        image = uploaded.url
      }

      await onSubmit({
        title: form.title.trim(),
        category: form.category as ServiceCategory,
        description: form.description.trim(),
        image,
        basePrice: Number(form.basePrice),
        estimatedDuration: form.estimatedDuration.trim(),
        serviceMode: form.serviceMode as ServiceMode,
        serviceArea: form.serviceArea.trim(),
        technicianName,
        technicianEmail,
        technicianBio: technicianBio || undefined,
      })
    } catch (error) {
      toast.error(errorMessage(error))
    } finally {
      setBusy(false)
    }
  }

  return (
    <form onSubmit={(event) => void handleSubmit(event)} className="space-y-5" noValidate>
      <div className="grid gap-5 sm:grid-cols-2">
        <Field id="service-title" label="Service title" required error={errors.title}>
          <input
            id="service-title"
            className={inputClass}
            value={form.title}
            onChange={(event) => update("title", event.target.value)}
            placeholder="e.g. iPhone screen replacement"
            aria-invalid={Boolean(errors.title)}
          />
        </Field>

        <Field id="service-category" label="Category" required error={errors.category}>
          <select
            id="service-category"
            className={inputClass}
            value={form.category}
            onChange={(event) =>
              update("category", event.target.value as ServiceCategory)
            }
            aria-invalid={Boolean(errors.category)}
          >
            {CATEGORIES.map((category) => (
              <option key={category} value={category}>
                {category}
              </option>
            ))}
          </select>
        </Field>

        <Field
          id="service-price"
          label="Base price (BDT)"
          required
          error={errors.basePrice}
          hint="The customer sees this before confirming a request."
        >
          <input
            id="service-price"
            type="number"
            min="1"
            step="0.01"
            inputMode="decimal"
            className={inputClass}
            value={form.basePrice}
            onChange={(event) => update("basePrice", event.target.value)}
            placeholder="1200"
            aria-invalid={Boolean(errors.basePrice)}
          />
        </Field>

        <Field
          id="service-duration"
          label="Estimated duration"
          required
          error={errors.estimatedDuration}
        >
          <input
            id="service-duration"
            className={inputClass}
            value={form.estimatedDuration}
            onChange={(event) => update("estimatedDuration", event.target.value)}
            placeholder="e.g. 45 minutes"
            aria-invalid={Boolean(errors.estimatedDuration)}
          />
        </Field>

        <Field id="service-mode" label="Service mode" required error={errors.serviceMode}>
          <select
            id="service-mode"
            className={inputClass}
            value={form.serviceMode}
            onChange={(event) => update("serviceMode", event.target.value as ServiceMode)}
            aria-invalid={Boolean(errors.serviceMode)}
          >
            {MODES.map((mode) => (
              <option key={mode} value={mode}>
                {mode}
              </option>
            ))}
          </select>
        </Field>

        <Field id="service-area" label="Service area" required error={errors.serviceArea}>
          <input
            id="service-area"
            className={inputClass}
            value={form.serviceArea}
            onChange={(event) => update("serviceArea", event.target.value)}
            placeholder="e.g. Dhaka — Banani, Gulshan"
            aria-invalid={Boolean(errors.serviceArea)}
          />
        </Field>

        <div className="sm:col-span-2">
          <UploadField
            id="service-image"
            label="Service photo"
            required={!initial?.image}
            file={file}
            onFile={(selected) => {
              setFile(selected)
              setErrors((previous) => {
                if (!previous.image) return previous
                const next = { ...previous }
                delete next.image
                return next
              })
            }}
            currentImage={form.image}
            error={errors.image}
            hint="A clear photo helps customers trust your listing."
          />
        </div>

        <div className="sm:col-span-2">
          <Field
            id="service-description"
            label="Description"
            required
            error={errors.description}
          >
            <textarea
              id="service-description"
              className={textareaClass}
              value={form.description}
              onChange={(event) => update("description", event.target.value)}
              placeholder="What is included, what should the customer prepare, and any guarantees…"
              aria-invalid={Boolean(errors.description)}
            />
          </Field>
        </div>

        <Field
          id="service-technician-name"
          label="Technician name"
          hint="Taken from your account."
        >
          <input
            id="service-technician-name"
            className={inputClass}
            value={technicianName}
            readOnly
            disabled
          />
        </Field>
        <Field
          id="service-technician-email"
          label="Technician email"
          hint="Requests for this service arrive here."
        >
          <input
            id="service-technician-email"
            className={inputClass}
            value={technicianEmail}
            readOnly
            disabled
          />
        </Field>
      </div>

      <div className="flex flex-col-reverse gap-2 border-t border-border/60 pt-5 sm:flex-row sm:justify-end">
        <Button type="submit" disabled={busy}>
          {busy ? (
            <LoaderCircle className="size-4 animate-spin" aria-hidden="true" />
          ) : null}
          {submitLabel}
        </Button>
      </div>
    </form>
  )
}
