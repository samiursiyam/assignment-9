import Link from "next/link"
import {
  ArrowRight,
  BadgeCheck,
  CalendarCheck2,
  CreditCard,
  HeartHandshake,
  Search,
  ShieldCheck,
  Wrench,
} from "lucide-react"

const steps = [
  {
    icon: Search,
    title: "Find a Service",
    text: "Browse approved repair services, compare prices and pick the right technician for your device.",
  },
  {
    icon: CalendarCheck2,
    title: "Send a Request",
    text: "Share the problem, your address and a preferred date. Your job starts as Requested.",
  },
  {
    icon: Wrench,
    title: "Technician Fixes It",
    text: "The technician accepts, starts work, and marks the job completed with a final amount.",
  },
  {
    icon: CreditCard,
    title: "Pay After Completion",
    text: "Pay by card through Stripe only when the work is delivered. Then leave a rating.",
  },
]

const values = [
  {
    icon: BadgeCheck,
    title: "Verified technicians",
    text: "Every listing is reviewed by an admin before customers can see it.",
  },
  {
    icon: ShieldCheck,
    title: "No advance payment",
    text: "Your card is charged only after the technician completes the job.",
  },
  {
    icon: HeartHandshake,
    title: "Clear communication",
    text: "A visible status pipeline keeps you informed at every stage.",
  },
]

export default function AboutPage() {
  return (
    <div>
      <section className="bg-gradient-to-br from-teal-50 to-background py-16 dark:from-teal-950/30 dark:to-background">
        <div className="mx-auto max-w-3xl px-4 text-center sm:px-6">
          <span className="text-sm font-semibold tracking-wide text-teal-700 uppercase dark:text-teal-400">
            How it works
          </span>
          <h1 className="mt-3 text-4xl font-bold tracking-tight text-slate-900 sm:text-5xl dark:text-white">
            Repairs without the guesswork
          </h1>
          <p className="mt-4 text-lg leading-relaxed text-muted-foreground">
            FixMate connects people who need a repair with skilled technicians
            who can do it — with a clear job status and payment only after
            completion.
          </p>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-4">
          {steps.map((step, index) => {
            const Icon = step.icon
            return (
              <div
                key={step.title}
                className="relative rounded-2xl border border-border bg-card p-6 shadow-sm"
              >
                <span className="absolute top-5 right-6 text-4xl font-black text-muted/40">
                  0{index + 1}
                </span>
                <span className="flex size-12 items-center justify-center rounded-xl bg-teal-50 text-teal-700 dark:bg-teal-950/50 dark:text-teal-300">
                  <Icon className="size-6" />
                </span>
                <h2 className="mt-5 font-semibold">{step.title}</h2>
                <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
                  {step.text}
                </p>
              </div>
            )
          })}
        </div>
      </section>

      <section className="border-y border-border bg-muted/40">
        <div className="mx-auto grid max-w-7xl gap-10 px-4 py-16 sm:px-6 lg:grid-cols-2 lg:px-8">
          <div>
            <h2 className="text-3xl font-bold tracking-tight text-slate-900 dark:text-white">
              Built on trust
            </h2>
            <p className="mt-3 leading-relaxed text-muted-foreground">
              Handing over a device can feel risky. FixMate makes the process
              visible: you know who is fixing it, what stage the job is at, and
              exactly what you will pay — after the work is done.
            </p>
            <Link
              href="/services"
              className="mt-6 inline-flex items-center gap-2 rounded-xl bg-teal-600 px-5 py-3 font-semibold text-white hover:bg-teal-700"
            >
              Browse Services <ArrowRight className="size-4" />
            </Link>
          </div>
          <div className="space-y-4">
            {values.map((value) => (
              <div
                key={value.title}
                className="flex gap-4 rounded-2xl border border-border bg-card p-5"
              >
                <span className="flex size-10 shrink-0 items-center justify-center rounded-lg bg-teal-50 text-teal-700 dark:bg-teal-950/50 dark:text-teal-300">
                  <value.icon className="size-5" />
                </span>
                <div>
                  <h3 className="font-semibold">{value.title}</h3>
                  <p className="mt-1 text-sm text-muted-foreground">
                    {value.text}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        <div className="rounded-3xl bg-slate-900 px-8 py-12 text-center text-white">
          <h2 className="text-3xl font-bold">Ready to get your device fixed?</h2>
          <p className="mt-3 text-slate-300">
            Find a verified technician in your area and send a request today.
          </p>
          <Link
            href="/services"
            className="mt-7 inline-flex items-center gap-2 rounded-xl bg-teal-500 px-6 py-3 font-semibold text-slate-950 hover:bg-teal-400"
          >
            Find a Technician <ArrowRight className="size-4" />
          </Link>
        </div>
      </section>
    </div>
  )
}
