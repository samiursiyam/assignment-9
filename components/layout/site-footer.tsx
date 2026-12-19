import Link from "next/link"
import { Mail, MapPin, Phone } from "lucide-react"

import { Brand } from "@/components/layout/brand"
import { CATEGORIES } from "@/types"

function XIcon() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true" className="size-4 fill-current">
      <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231 5.45-6.231Zm-1.161 17.52h1.833L7.084 4.126H5.117L17.083 19.77Z" />
    </svg>
  )
}

function FacebookIcon() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true" className="size-4 fill-current">
      <path d="M22 12a10 10 0 1 0-11.56 9.88v-6.99H7.9V12h2.54V9.8c0-2.5 1.49-3.89 3.77-3.89 1.09 0 2.24.2 2.24.2v2.46h-1.26c-1.24 0-1.63.77-1.63 1.56V12h2.78l-.44 2.89h-2.34v6.99A10 10 0 0 0 22 12Z" />
    </svg>
  )
}

function InstagramIcon() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true" className="size-4 fill-current">
      <path d="M7.8 2h8.4A5.8 5.8 0 0 1 22 7.8v8.4a5.8 5.8 0 0 1-5.8 5.8H7.8A5.8 5.8 0 0 1 2 16.2V7.8A5.8 5.8 0 0 1 7.8 2Zm0 2A3.8 3.8 0 0 0 4 7.8v8.4a3.8 3.8 0 0 0 3.8 3.8h8.4a3.8 3.8 0 0 0 3.8-3.8V7.8A3.8 3.8 0 0 0 16.2 4H7.8ZM12 7a5 5 0 1 1 0 10 5 5 0 0 1 0-10Zm0 2a3 3 0 1 0 0 6 3 3 0 0 0 0-6Zm5.5-3a1.2 1.2 0 1 1 0 2.4 1.2 1.2 0 0 1 0-2.4Z" />
    </svg>
  )
}

export function SiteFooter() {
  return (
    <footer className="border-t border-border bg-slate-950 text-slate-300">
      <div className="mx-auto grid max-w-7xl gap-10 px-4 py-14 sm:px-6 md:grid-cols-2 lg:grid-cols-4 lg:px-8">
        <div>
          <Brand light />
          <p className="mt-4 max-w-xs text-sm leading-relaxed text-slate-400">
            Trusted technicians for every broken device. Request a repair, track
            the job, and pay only after it is fixed.
          </p>
          <div className="mt-5 flex gap-2">
            <a
              href="https://x.com"
              target="_blank"
              rel="noreferrer"
              aria-label="FixNest on X"
              className="flex size-9 items-center justify-center rounded-lg border border-white/10 hover:bg-white/10"
            >
              <XIcon />
            </a>
            <a
              href="https://facebook.com"
              target="_blank"
              rel="noreferrer"
              aria-label="FixNest on Facebook"
              className="flex size-9 items-center justify-center rounded-lg border border-white/10 hover:bg-white/10"
            >
              <FacebookIcon />
            </a>
            <a
              href="https://instagram.com"
              target="_blank"
              rel="noreferrer"
              aria-label="FixNest on Instagram"
              className="flex size-9 items-center justify-center rounded-lg border border-white/10 hover:bg-white/10"
            >
              <InstagramIcon />
            </a>
          </div>
        </div>

        <div>
          <h2 className="text-sm font-semibold text-white">Quick Links</h2>
          <ul className="mt-4 space-y-2.5 text-sm">
            <li>
              <Link href="/" className="hover:text-teal-400">
                Home
              </Link>
            </li>
            <li>
              <Link href="/services" className="hover:text-teal-400">
                Browse Services
              </Link>
            </li>
            <li>
              <Link href="/about" className="hover:text-teal-400">
                How It Works
              </Link>
            </li>
            <li>
              <Link href="/sign-up" className="hover:text-teal-400">
                Join as a Technician
              </Link>
            </li>
          </ul>
        </div>

        <div>
          <h2 className="text-sm font-semibold text-white">Popular Categories</h2>
          <ul className="mt-4 grid grid-cols-2 gap-2.5 text-sm">
            {CATEGORIES.map((category) => (
              <li key={category}>
                <Link
                  href={`/services?category=${encodeURIComponent(category)}`}
                  className="hover:text-teal-400"
                >
                  {category}
                </Link>
              </li>
            ))}
          </ul>
        </div>

        <div>
          <h2 className="text-sm font-semibold text-white">Get in Touch</h2>
          <ul className="mt-4 space-y-3 text-sm text-slate-400">
            <li className="flex items-start gap-2">
              <Mail className="mt-0.5 size-4 shrink-0 text-teal-400" />
              hello@FixNest.example
            </li>
            <li className="flex items-start gap-2">
              <Phone className="mt-0.5 size-4 shrink-0 text-teal-400" />
              +880 1700 000 000
            </li>
            <li className="flex items-start gap-2">
              <MapPin className="mt-0.5 size-4 shrink-0 text-teal-400" />
              Mirpur, Dhaka, Bangladesh
            </li>
          </ul>
        </div>
      </div>

      <div className="border-t border-white/10 py-5 text-center text-xs text-slate-500">
        © {new Date().getFullYear()} FixNest. All rights reserved. Pay after the
        job is done.
      </div>
    </footer>
  )
}
