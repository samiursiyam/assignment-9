"use client"

import { useRouter } from "next/navigation"
import { BadgeCheck, Lightbulb, Sparkles } from "lucide-react"
import { toast } from "sonner"

import { PageHeader } from "@/components/dashboard/page-header"
import { Panel } from "@/components/dashboard/panel"
import { ServiceForm } from "@/components/dashboard/service-form"
import { api } from "@/lib/api"
import type { Service } from "@/types"

const TIPS = [
  "Use a specific title so customers know exactly what is included.",
  "Upload a bright, uncluttered photo of the work or the device.",
  "Mention the areas you cover and how long the job usually takes.",
]

export default function AddServicePage() {
  const router = useRouter()

  const handleSubmit = async (payload: Partial<Service>) => {
    await api.services.create(payload)
    toast.success("Service submitted — waiting for admin approval.")
    router.push("/dashboard/technician/my-services")
  }

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Technician workspace"
        title="Add a service"
        description="Create a listing for customers. An admin reviews it before it goes live."
      />

      <div className="grid gap-5 lg:grid-cols-3">
        <Panel
          title="Service details"
          description="Fields marked * are required"
          className="lg:col-span-2"
        >
          <ServiceForm onSubmit={handleSubmit} submitLabel="Submit for approval" />
        </Panel>

        <div className="space-y-5">
          <Panel title="Before you submit">
            <ul className="space-y-3 text-sm">
              {TIPS.map((tip) => (
                <li key={tip} className="flex gap-2.5 text-muted-foreground">
                  <Sparkles className="mt-0.5 size-4 shrink-0 text-primary" aria-hidden="true" />
                  {tip}
                </li>
              ))}
            </ul>
          </Panel>
          <div className="rounded-2xl border border-primary/15 bg-primary/5 p-5">
            <div className="flex items-center gap-2 text-sm font-semibold text-primary">
              <BadgeCheck className="size-4" aria-hidden="true" />
              Approval workflow
            </div>
            <p className="mt-2 text-xs leading-relaxed text-muted-foreground">
              New listings stay hidden from customers until an admin approves them. We will
              show the status on your services page.
            </p>
          </div>
          <div className="rounded-2xl border border-border/70 bg-card p-5">
            <div className="flex items-center gap-2 text-sm font-semibold">
              <Lightbulb className="size-4 text-amber-500" aria-hidden="true" />
              Quick reminder
            </div>
            <p className="mt-2 text-xs leading-relaxed text-muted-foreground">
              Editing an approved service sends it back for review. Your technician details
              are filled in automatically from your account.
            </p>
          </div>
        </div>
      </div>
    </div>
  )
}
