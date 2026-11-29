"use client"

import { useCallback, useEffect, useState } from "react"
import type { DependencyList } from "react"
import { toast } from "sonner"

import { errorMessage } from "@/components/dashboard/format"

type LoadState<T> = {
  version: number
  data: T | null
  error: string | null
}

/**
 * Small client-side fetch helper: keeps loading/error state, shows API failures
 * as toasts and exposes reload() for mutating screens.
 */
export function useAsyncData<T>(load: () => Promise<T>, deps: DependencyList = []) {
  const [version, setVersion] = useState(0)
  const [state, setState] = useState<LoadState<T>>({
    version: -1,
    data: null,
    error: null,
  })

  const reload = useCallback(() => setVersion((current) => current + 1), [])

  useEffect(() => {
    let active = true

    load()
      .then((result) => {
        if (active) setState({ version, data: result, error: null })
      })
      .catch((reason: unknown) => {
        if (!active) return
        const message = errorMessage(reason)
        setState({ version, data: null, error: message })
        toast.error(message)
      })

    return () => {
      active = false
    }
    // `load` is memoized by callers with useCallback.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [load, version, ...deps])

  const fresh = state.version === version ? state : null

  return {
    data: fresh?.data ?? null,
    loading: !fresh,
    error: fresh?.error ?? null,
    reload,
  }
}
