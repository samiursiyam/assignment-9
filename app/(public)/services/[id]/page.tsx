import Link from "next/link"
import { notFound } from "next/navigation"
import {
  ArrowLeft,
  Clock3,
  MapPin,
  ShieldCheck,
  Store,
  Truck,
  UserRound,
} from "lucide-react"

import { RequestRepair } from "@/components/public/request-repair"
import { api } from "@/lib/api"

export default async function ServiceDetailsPage({
  params,
}: {
  params: Promise<{ id: string }>
}) {
  const { id } = await params
  const service = await api.services.get(id).catch(() => null)

  if (!service) notFound()

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      <Link
        href="/services"
        className="inline-flex items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground"
      >
        <ArrowLeft className="size-4" /> Back to services
      </Link>

      <div className="mt-6 grid gap-8 lg:grid-cols-[1.4fr_1fr]">
        <div>
          <div className="overflow-hidden rounded-2xl border border-border bg-card shadow-sm">
            {service.image ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={service.image}
                alt={service.title}
                className="aspect-[16/10] w-full object-cover"
              />
            ) : (
              <div className="flex aspect-[16/10] items-center justify-center bg-muted text-muted-foreground">
                No image available
              </div>
            )}
          </div>

          <div className="mt-8">
            <span className="rounded-full bg-teal-50 px-3 py-1 text-xs font-semibold text-teal-700 dark:bg-teal-950/50 dark:text-teal-300">
              {service.category}
            </span>
            <h1 className="mt-4 text-3xl font-bold tracking-tight text-slate-900 sm:text-4xl dark:text-white">
              {service.title}
            </h1>
            <h2 className="mt-8 text-lg font-semibold">About this service</h2>
            <p className="mt-2 leading-relaxed text-muted-foreground">
              {service.description}
            </p>

            <h2 className="mt-8 text-lg font-semibold">Service details</h2>
            <dl className="mt-3 grid gap-3 sm:grid-cols-2">
              {[
                {
                  icon: Clock3,
                  label: "Estimated duration",
                  value: service.estimatedDuration,
                },
                {
                  icon: service.serviceMode === "Home Visit" ? Truck : Store,
                  label: "Service mode",
                  value: service.serviceMode,
                },
                {
                  icon: MapPin,
                  label: "Service area",
                  value: service.serviceArea,
                },
                {
                  icon: ShieldCheck,
                  label: "Approval",
                  value: "Admin approved",
                },
              ].map((item) => (
                <div
                  key={item.label}
                  className="flex items-center gap-3 rounded-xl border border-border bg-card p-4"
                >
                  <item.icon className="size-5 shrink-0 text-teal-600" />
                  <div>
                    <dt className="text-xs text-muted-foreground">{item.label}</dt>
                    <dd className="text-sm font-medium">{item.value}</dd>
                  </div>
                </div>
              ))}
            </dl>
          </div>
        </div>

        <aside className="space-y-5">
          <div className="rounded-2xl border border-border bg-card p-6 shadow-sm">
            <p className="text-sm text-muted-foreground">Starting price</p>
            <p className="mt-1 text-4xl font-bold text-teal-700 dark:text-teal-400">
              ${Number(service.basePrice).toFixed(2)}
            </p>
            <p className="mt-2 text-xs text-muted-foreground">
              Final amount is set by the technician when the job is completed.
            </p>
            <div className="mt-6">
              <RequestRepair service={service} />
            </div>
            <p className="mt-3 flex items-center justify-center gap-1.5 text-xs text-muted-foreground">
              <ShieldCheck className="size-3.5 text-teal-600" />
              You pay only after the repair is completed.
            </p>
          </div>

          <div className="rounded-2xl border border-border bg-card p-6 shadow-sm">
            <h2 className="text-sm font-semibold">Your technician</h2>
            <div className="mt-4 flex items-center gap-3">
              {service.technicianImage ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={service.technicianImage}
                  alt={service.technicianName}
                  className="size-12 rounded-full object-cover"
                />
              ) : (
                <span className="flex size-12 items-center justify-center rounded-full bg-teal-100 text-teal-700 dark:bg-teal-950/50">
                  <UserRound className="size-6" />
                </span>
              )}
              <div>
                <p className="font-semibold">{service.technicianName}</p>
                <p className="flex items-center gap-1 text-xs text-muted-foreground">
                  <MapPin className="size-3" /> {service.serviceArea}
                </p>
              </div>
            </div>
            <p className="mt-4 text-sm leading-relaxed text-muted-foreground">
              {service.technicianBio ||
                "Verified repair technician on FixMate, experienced with this category of service."}
            </p>
          </div>
        </aside>
      </div>
    </div>
  )
}
