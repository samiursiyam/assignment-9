"use client"

import { createAuthClient } from "better-auth/react"

/**
 * BetterAuth now lives inside this Next.js app at /api/auth/* (see
 * app/api/auth/[...all]/route.ts). With no baseURL the client uses the current
 * origin, which works on localhost and after deployment. Set
 * NEXT_PUBLIC_SITE_URL only when the API is hosted on a different origin.
 */
export const authClient = createAuthClient({
  baseURL: process.env.NEXT_PUBLIC_SITE_URL || undefined,
})

export const { signIn, signUp, signOut, useSession } = authClient
