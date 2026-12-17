import { NextResponse } from "next/server"
import type { NextRequest } from "next/server"

/**
 * Optimistic route guard. The authoritative role check still happens in the
 * dashboard layout and on every Express API request; this only prevents an
 * unauthenticated visitor from rendering a private dashboard shell.
 */
export function proxy(request: NextRequest) {
  const sessionCookie = request.cookies.get("better-auth.session_token")?.value
  if (sessionCookie) return NextResponse.next()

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
