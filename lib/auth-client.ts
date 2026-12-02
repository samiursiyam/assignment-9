"use client"

import { inferAdditionalFields } from "better-auth/client/plugins"
import { createAuthClient } from "better-auth/react"

import type { auth } from "@/lib/auth"

/**
 * BetterAuth now lives inside this Next.js app at /api/auth/* (see
 * app/api/auth/[...all]/route.ts). With no baseURL the client uses the current
 * origin, which works on localhost and after deployment. Set
 * NEXT_PUBLIC_SITE_URL only when the API is hosted on a different origin.
 */
export const authClient = createAuthClient({
  baseURL: process.env.NEXT_PUBLIC_SITE_URL || undefined,
  plugins: [inferAdditionalFields<typeof auth>()],
})

export const { signIn, signUp, signOut, useSession } = authClient
