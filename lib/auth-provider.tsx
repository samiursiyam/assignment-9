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
  refreshSession: () => Promise<User | null>
  logout: () => Promise<void>
}

const AuthContext = createContext<AuthContextValue | null>(null)

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const { data: session, isPending, refetch } = useSession()
  const [sessionUser, setSessionUser] = useState<User | null>(null)
  const [token, setTokenState] = useState<string | null>(null)
  const [signingOut, setSigningOut] = useState(false)
  const router = useRouter()

  const user = sessionUser ?? ((session?.user as User | undefined) ?? null)

  useEffect(() => {
    let cancelled = false
    const nextUser = (session?.user as User | undefined) ?? null
    queueMicrotask(() => {
      if (cancelled) return
      setSessionUser((current) =>
        JSON.stringify(current) === JSON.stringify(nextUser) ? current : nextUser,
      )
    })
    return () => {
      cancelled = true
    }
  }, [session])

  const ensureToken = useCallback(async () => {
    const existing = getToken()
    if (existing) {
      setTokenState(existing)
      return existing
    }

    try {
      // Session cookie is issued by this Next.js app, so request the JWT here.
      const response = await fetch("/api/auth/token", {
        credentials: "include",
      })
      if (!response.ok) return null

      const data = (await response.json()) as { token: string }
      setToken(data.token)
      setTokenState(data.token)
      return data.token
    } catch {
      return null
    }
  }, [])

  const refreshSession = useCallback(async () => {
    // Read the session directly so callers can navigate immediately after
    // auth, without waiting for BetterAuth's deferred session signal.
    const response = await authClient.getSession()
    const nextUser = (response.data?.user as unknown as User | undefined) ?? null

    setSessionUser(nextUser)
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
