"use client"

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react"
import { useRouter } from "next/navigation"

import { clearToken, getToken, setToken } from "@/lib/api"
import { authClient, signOut, useSession } from "@/lib/auth-client"
import type { Role, User } from "@/types"

type AuthContextValue = {
  user: User | null
  role: Role | null
  token: string | null
  isPending: boolean
  signingOut: boolean
  ensureToken: () => Promise<string | null>
  refreshSession: (fallbackUser?: User | null) => Promise<User | null>
  logout: () => Promise<void>
}

const AuthContext = createContext<AuthContextValue | null>(null)

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const { data: session, isPending, refetch } = useSession()
  // `useSession` can briefly return a stale null right after sign-in/sign-up.
  // Keep the user returned by refreshSession() as a fallback until the hook
  // catches up, so the dashboard guard never bounces a freshly signed-in user
  // back to /sign-in. The live session stays the source of truth.
  const [fallbackUser, setFallbackUser] = useState<User | null>(null)
  const [token, setTokenState] = useState<string | null>(null)
  const [signingOut, setSigningOut] = useState(false)
  const router = useRouter()

  const sessionUser = (session?.user as User | undefined) ?? null
  const user = sessionUser ?? fallbackUser

  const ensureToken = useCallback(async () => {
    async function requestToken() {
      try {
        // Session cookie is issued by this Next.js app, so request the JWT here.
        const response = await fetch("/api/auth/token", {
          credentials: "include",
          cache: "no-store",
        })
        if (!response.ok) {
          // A stale/invalid local token (e.g. after env/secret rotation or a
          // previous deployment mismatch) must not block protected API calls.
          clearToken()
          setTokenState(null)
          return null
        }

        const data = (await response.json()) as { token?: string }
        if (!data?.token) {
          clearToken()
          setTokenState(null)
          return null
        }
        setToken(data.token)
        setTokenState(data.token)
        return data.token
      } catch {
        return null
      }
    }

    const existing = getToken()
    if (existing) {
      setTokenState(existing)
      // Revalidate and return a fresh token. Returning a stale local token can
      // make dashboard requests fail with 401 in production after a secret/env
      // change while public/session-only pages still appear to work.
      const refreshed = await requestToken()
      if (refreshed) return refreshed
      // Refresh failed (session missing/secret mismatch/network issue). Drop the
      // stale local token so protected requests do not keep failing with 401.
      clearToken()
      setTokenState(null)
      return null
    }

    return requestToken()
  }, [])

  const refreshSession = useCallback(async (fallbackUser?: User | null) => {
    // Read the session directly so callers can navigate immediately after
    // auth, without waiting for BetterAuth's deferred session signal. If the
    // cookie has not been read yet, use the user returned by signIn/signUp.
    const response = await authClient.getSession()
    const nextUser =
      (response.data?.user as unknown as User | undefined) ??
      fallbackUser ??
      null

    setFallbackUser(nextUser)
    await refetch()

    if (nextUser) {
      await ensureToken()
    } else {
      clearToken()
      setTokenState(null)
    }

    return nextUser
  }, [refetch, ensureToken])

  useEffect(() => {
    let cancelled = false
    // Defer state updates so a session change does not trigger cascading renders.
    queueMicrotask(() => {
      if (cancelled) return
      if (user) {
        void ensureToken()
      } else if (!isPending) {
        clearToken()
        setTokenState(null)
      }
    })
    return () => {
      cancelled = true
    }
  }, [user, isPending, ensureToken])

  const logout = useCallback(async () => {
    // Flag prevents the dashboard guard from redirecting to /sign-in while
    // signOut() clears the session and we navigate home.
    setSigningOut(true)
    try {
      await signOut()
    } finally {
      setFallbackUser(null)
      clearToken()
      setTokenState(null)
      router.replace("/")
      router.refresh()
    }
  }, [router])

  const value = useMemo<AuthContextValue>(
    () => ({
      user,
      role: user?.role ?? null,
      token,
      isPending,
      signingOut,
      ensureToken,
      refreshSession,
      logout,
    }),
    [user, token, isPending, signingOut, ensureToken, refreshSession, logout],
  )

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

export function useAuth() {
  const context = useContext(AuthContext)
  if (!context) throw new Error("useAuth must be used inside AuthProvider")
  return context
}
