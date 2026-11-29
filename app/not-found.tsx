import Link from "next/link"
import { ArrowLeft } from "lucide-react"

export default function NotFound() {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-background px-4 text-center">
      <svg
        viewBox="0 0 240 180"
        className="w-64 max-w-full"
        role="img"
        aria-label="A broken device and repair tools"
      >
        <ellipse cx="120" cy="158" rx="86" ry="10" fill="currentColor" className="text-muted/40" />
        <rect x="76" y="28" width="88" height="112" rx="14" fill="currentColor" className="text-slate-200 dark:text-slate-700" />
        <rect x="84" y="40" width="72" height="84" rx="7" fill="currentColor" className="text-slate-50 dark:text-slate-800" />
        <path d="M84 92l26-18 18 22 12-14 16 18" fill="none" stroke="currentColor" strokeWidth="4" className="text-teal-500" />
        <circle cx="120" cy="136" r="4" fill="currentColor" className="text-slate-300 dark:text-slate-600" />
        <g transform="rotate(-35 178 116)">
          <rect x="172" y="62" width="12" height="58" rx="6" fill="currentColor" className="text-amber-500" />
          <path d="M170 116h16l-4 26h-8z" fill="currentColor" className="text-slate-700 dark:text-slate-400" />
        </g>
        <g transform="rotate(40 62 118)">
          <rect x="56" y="70" width="12" height="52" rx="6" fill="currentColor" className="text-teal-600" />
          <path d="M54 118h16l-3 24h-10z" fill="currentColor" className="text-slate-700 dark:text-slate-400" />
        </g>
        <text x="120" y="24" textAnchor="middle" fontSize="20" fontWeight="700" fill="currentColor" className="text-teal-600">
          404
        </text>
      </svg>

      <h1 className="mt-8 text-3xl font-bold tracking-tight text-slate-900 dark:text-white">
        This page needs a repair
      </h1>
      <p className="mt-3 max-w-md text-muted-foreground">
        The page you are looking for is broken, missing, or has been moved.
        Let&apos;s get you back to something that works.
      </p>
      <Link
        href="/"
        className="mt-8 inline-flex items-center gap-2 rounded-xl bg-teal-600 px-5 py-3 font-semibold text-white hover:bg-teal-700"
      >
        <ArrowLeft className="size-4" /> Back to Home
      </Link>
    </div>
  )
}
