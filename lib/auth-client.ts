"use client"

import { inferAdditionalFields } from "better-auth/client/plugins"
import { createAuthClient } from "better-auth/react"

import type { auth } from "@/lib/auth"

/**
 * BetterAuth lives inside this Next.js app at /api/auth/* (see
 * app/api/auth/[...all]/route.ts). Keep the client origin-relative so the
 * browser always uses the deployed site's own origin. An explicit
 * NEXT_PUBLIC_SITE_URL is intentionally not used here: a stale/localhost value
 * in the Vercel build would send session and sign-in requests to the wrong
 * origin and make authentication appear to work intermittently.
 */
export const authClient = createAuthClient({
  plugins: [inferAdditionalFields<typeof auth>()],
})

export const { signIn, signUp, signOut, useSession } = authClient
