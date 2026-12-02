import Link from "next/link"
import {
  ArrowRight,
  BadgeCheck,
  CalendarCheck2,
  CreditCard,
  Search,
  ShieldCheck,
  Sparkles,
  Wrench,
} from "lucide-react"

import { ServiceCard } from "@/components/public/service-card"
import { api } from "@/lib/api"
import { CATEGORIES } from "@/types"

const steps = [
  {
    icon: Search,
    title: "Find a Service",
    text: "Browse verified technicians and compare prices, areas and service modes.",
  },
  {
    icon: CalendarCheck2,
    title: "Send a Request",
    text: "Describe the problem, pick a preferred date and send a repair request.",
  },
  {
    icon: Wrench,
    title: "Technician Fixes It",
    text: "Approve the quote, then track the job as it moves from accepted to in progress and completed.",
  },
  {
    icon: CreditCard,
    title: "Pay After Completion",
    text: "Pay securely by card only when the work is actually done.",
  },
]

const testimonials = [
  {
    name: "Rahim Uddin",
    role: "Customer, Dhaka",
    text: "My laptop was fixed at home and I could see every step of the job. Paying after completion made it feel safe.",
  },
  {
    name: "Karim Sheikh",
    role: "Technician, Mirpur",
    text: "FixMate gives me a proper storefront for my repair services and a clean list of incoming requests.",
  },
  {
    name: "Nadia Islam",
    role: "Customer, Uttara",
    text: "The AC service was transparent from start to finish. No surprise charges, no waiting in the dark.",
  },
]

export default async function HomePage() {
  const services = await api.services.featured().catch(() => [])

  return (
    <>
      {/* Hero */}
      <section className="relative overflow-hidden bg-gradient-to-br from-teal-50 via-background to-amber-50 dark:from-teal-950/30 dark:via-background dark:to-amber-950/10">
        <div className="mx-auto grid max-w-7xl items-center gap-12 px-4 py-16 sm:px-6 lg:grid-cols-2 lg:px-8 lg:py-24">
          <div className="max-w-xl space-y-6">
            <span className="inline-flex items-center gap-1.5 rounded-full border border-teal-200 bg-white/70 px-3 py-1 text-xs font-semibold text-teal-700 dark:border-teal-800 dark:bg-teal-950/40 dark:text-teal-300">
              <Sparkles className="size-3.5" /> Verified repair technicians,
              transparent pricing
            </span>
            <h1 className="text-4xl leading-tight font-bold tracking-tight text-slate-900 sm:text-5xl lg:text-6xl dark:text-white">
              Broken Device?{" "}
              <span className="text-teal-600 dark:text-teal-400">
                Get It Fixed
              </span>{" "}
              by Verified Technicians.
            </h1>
            <p className="text-base leading-relaxed text-muted-foreground sm:text-lg">
              From cracked phone screens to AC servicing — find the right
              technician, follow every step of the repair, and pay only after
              the job is done.
            </p>
            <form
              action="/services"
              method="get"
              className="flex max-w-lg flex-col gap-2 rounded-2xl border border-border bg-card p-2 shadow-sm sm:flex-row"
            >
              <div className="flex flex-1 items-center gap-2 px-3">
                <Search className="size-4 shrink-0 text-muted-foreground" />
                <input
                  type="search"
                  name="search"
                  placeholder="Search iPhone screen, AC service..."
                  aria-label="Search repair services"
                  className="h-11 w-full bg-transparent text-sm outline-none placeholder:text-muted-foreground"
                />
              </div>
              <button
                type="submit"
                className="flex h-11 items-center justify-center gap-2 rounded-xl bg-teal-600 px-5 font-semibold text-white transition-colors hover:bg-teal-700"
              >
                Find a Service <ArrowRight className="size-4" />
              </button>
            </form>
            <div className="flex flex-wrap gap-x-6 gap-y-2 text-sm text-muted-foreground">
              <span className="inline-flex items-center gap-1.5">
                <BadgeCheck className="size-4 text-teal-600" /> Verified experts
              </span>
              <span className="inline-flex items-center gap-1.5">
                <ShieldCheck className="size-4 text-teal-600" /> Pay after service
              </span>
              <span className="inline-flex items-center gap-1.5">
                <Wrench className="size-4 text-teal-600" /> 7 repair categories
              </span>
            </div>
          </div>

          <div className="relative mx-auto hidden w-full max-w-lg lg:block">
            <div className="absolute -top-6 -right-6 size-40 rounded-full bg-teal-200/50 blur-3xl dark:bg-teal-800/20" />
            <div className="relative overflow-hidden rounded-[2rem] border border-border bg-card shadow-xl">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src="https://images.unsplash.com/photo-1581244277943-fe4a9c777189?auto=format&fit=crop&w=1200&q=80"
                alt="Technician repairing a device"
                className="aspect-[5/4] w-full object-cover"
              />
              <div className="absolute right-4 bottom-4 left-4 flex items-center justify-between rounded-xl bg-white/95 px-4 py-3 shadow-lg backdrop-blur">
                <div>
                  <p className="text-sm font-semibold text-slate-900">
                    Job #FM-2043
                  </p>
                  <p className="text-xs text-slate-500">iPhone screen replacement</p>
                </div>
                <span className="rounded-full bg-emerald-100 px-3 py-1 text-xs font-semibold text-emerald-700">
                  Completed
                </span>
              </div>
            </div>
            <div className="absolute -bottom-5 -left-5 rounded-xl border border-border bg-card px-4 py-3 shadow-lg">
              <p className="text-2xl font-bold text-teal-600">4.9/5</p>
              <p className="text-xs text-muted-foreground">Customer rating</p>
            </div>
          </div>
        </div>
      </section>

      {/* Featured services */}
      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
          <div>
            <h2 className="text-3xl font-bold tracking-tight text-slate-900 dark:text-white">
              Featured Services
            </h2>
            <p className="mt-2 text-muted-foreground">
              Latest approved services from our verified technicians.
            </p>
          </div>
          <Link
            href="/services"
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-teal-700 hover:underline dark:text-teal-400"
          >
            Browse all services <ArrowRight className="size-4" />
          </Link>
        </div>

        {services.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-border p-12 text-center">
            <Wrench className="mx-auto size-10 text-muted-foreground" />
            <p className="mt-3 font-medium">No services are live yet.</p>
            <p className="mt-1 text-sm text-muted-foreground">
              New services appear here after admin approval.
            </p>
          </div>
        ) : (
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {services.map((service) => (
              <ServiceCard key={service.id} service={service} />
            ))}
          </div>
        )}
      </section>

      {/* How it works */}
      <section className="border-y border-border bg-muted/40">
        <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
          <div className="text-center">
            <h2 className="text-3xl font-bold tracking-tight text-slate-900 dark:text-white">
              How FixMate Works
            </h2>
            <p className="mt-2 text-muted-foreground">
              Four simple steps from a broken device to a happy customer.
            </p>
          </div>
          <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {steps.map((step, index) => {
              const Icon = step.icon
              return (
                <div
                  key={step.title}
                  className="relative rounded-2xl border border-border bg-card p-6 shadow-sm"
                >
                  <span className="absolute top-4 right-5 text-4xl font-black text-muted/40">
                    0{index + 1}
                  </span>
                  <span className="flex size-12 items-center justify-center rounded-xl bg-teal-50 text-teal-700 dark:bg-teal-950/50 dark:text-teal-300">
                    <Icon className="size-6" />
                  </span>
                  <h3 className="mt-5 font-semibold">{step.title}</h3>
                  <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
                    {step.text}
                  </p>
                </div>
              )
            })}
          </div>
        </div>
      </section>

      {/* Categories + why choose us */}
      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        <div className="grid gap-12 lg:grid-cols-[1.3fr_1fr]">
          <div>
            <h2 className="text-3xl font-bold tracking-tight text-slate-900 dark:text-white">
              Popular Categories
            </h2>
            <p className="mt-2 text-muted-foreground">
              Whatever is broken, we have a technician for it.
            </p>
            <div className="mt-8 grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
              {CATEGORIES.map((category) => (
                <Link
                  key={category}
                  href={`/services?category=${encodeURIComponent(category)}`}
                  className="group flex items-center justify-between rounded-xl border border-border bg-card p-4 transition-all hover:-translate-y-0.5 hover:border-teal-400 hover:shadow-md"
                >
                  <span className="font-medium">{category}</span>
                  <ArrowRight className="size-4 text-muted-foreground transition-transform group-hover:translate-x-1 group-hover:text-teal-600" />
                </Link>
              ))}
            </div>
          </div>

          <div className="rounded-2xl bg-slate-900 p-8 text-white">
            <h2 className="text-2xl font-bold">Why Choose FixMate?</h2>
            <p className="mt-2 text-sm text-slate-300">
              Built around trust, not advance payments.
            </p>
            <ul className="mt-7 space-y-5">
              {[
                ["Verified technicians", "Every service is reviewed by our admin team before it goes live."],
                ["Clear job tracking", "See your repair move through every status in real time."],
                ["Pay after completion", "Money is released only when the technician marks the job done."],
              ].map(([title, text]) => (
                <li key={title} className="flex gap-3">
                  <span className="mt-0.5 flex size-6 shrink-0 items-center justify-center rounded-full bg-teal-500/20 text-teal-300">
                    <ShieldCheck className="size-3.5" />
                  </span>
                  <div>
                    <p className="font-medium">{title}</p>
                    <p className="mt-1 text-sm text-slate-400">{text}</p>
                  </div>
                </li>
              ))}
            </ul>
            <div className="mt-8 grid grid-cols-3 gap-3 border-t border-white/10 pt-6 text-center">
              <div>
                <p className="text-xl font-bold text-teal-400">12+</p>
                <p className="text-[11px] text-slate-400">Live services</p>
              </div>
              <div>
                <p className="text-xl font-bold text-teal-400">100%</p>
                <p className="text-[11px] text-slate-400">Pay after service</p>
              </div>
              <div>
                <p className="text-xl font-bold text-teal-400">7</p>
                <p className="text-[11px] text-slate-400">Categories</p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Testimonials */}
      <section className="border-t border-border bg-muted/40">
        <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
          <h2 className="text-center text-3xl font-bold tracking-tight text-slate-900 dark:text-white">
            What Our Customers Say
          </h2>
          <div className="mt-10 grid gap-6 md:grid-cols-3">
            {testimonials.map((item) => (
              <figure
                key={item.name}
                className="rounded-2xl border border-border bg-card p-6 shadow-sm"
              >
                <div className="flex gap-0.5 text-amber-500" aria-label="5 stars">
                  {"★★★★★".split("").map((star, i) => (
                    <span key={i}>{star}</span>
                  ))}
                </div>
                <blockquote className="mt-4 text-sm leading-relaxed text-muted-foreground">
                  “{item.text}”
                </blockquote>
                <figcaption className="mt-5 border-t border-border pt-4">
                  <p className="text-sm font-semibold">{item.name}</p>
                  <p className="text-xs text-muted-foreground">{item.role}</p>
                </figcaption>
              </figure>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        <div className="flex flex-col items-center justify-between gap-6 rounded-3xl bg-teal-600 px-8 py-10 text-white sm:flex-row">
          <div>
            <h2 className="text-2xl font-bold sm:text-3xl">
              Need a repair right now?
            </h2>
            <p className="mt-2 text-teal-50">
              Find a verified technician and get your device working again.
            </p>
          </div>
          <Link
            href="/services"
            className="inline-flex items-center gap-2 rounded-xl bg-white px-5 py-3 font-semibold text-teal-700 transition-colors hover:bg-teal-50"
          >
            Browse Services <ArrowRight className="size-4" />
          </Link>
        </div>
      </section>
    </>
  )
}
