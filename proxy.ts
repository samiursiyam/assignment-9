import { NextResponse } from "next/server"
import type { NextRequest } from "next/server"

/**
 * Optimistic route guard. The authoritative role check still happens in the
 * dashboard layout and on every Express API request; this only prevents an
 * unauthenticated visitor from rendering a private dashboard shell.
 */
export function proxy(request: NextRequest) {
  // Better Auth prefixes the session cookie with "__Secure-" on HTTPS
  // (production/Vercel). Accept either name so the guard works in both envs.
  // Production-only debugging note: localhost uses the non-prefixed cookie name
  // over HTTP; Vercel/HTTPS uses the __Secure- prefixed name.
  const hasSessionCookie = Boolean(
    request.cookies.get("__Secure-better-auth.session_token")?.value ||
      request.cookies.get("better-auth.session_token")?.value,
  )

  // Temporary safe diagnostic (no cookie values/secrets): confirms whether the
  // dashboard guard saw a session cookie on this request.
  console.info("[dashboard-proxy] auth gate", {
    path: request.nextUrl.pathname,
    hasSessionCookie,
  })

  if (hasSessionCookie) return NextResponse.next()

  const url = new URL("/sign-in", request.url)
  url.searchParams.set(
    "callbackUrl",
    `${request.nextUrl.pathname}${request.nextUrl.search}`,
  )
  return NextResponse.redirect(url)
}

export const config = {
  matcher: ["/dashboard/:path*"],
}
