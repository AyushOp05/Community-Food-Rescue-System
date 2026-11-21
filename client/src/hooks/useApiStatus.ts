import { useCallback, useEffect, useState } from 'react'
import { getHealth, getStats, isCancel, parseError } from '../api'
import type { Stats } from '../types'

export type ApiState = 'checking' | 'online' | 'offline'

/** Polls GET /api/health so the navbar badge reflects the real connection. */
export function useHealth(intervalMs = 15000): ApiState {
  const [state, setState] = useState<ApiState>('checking')

  useEffect(() => {
    const ctrl = new AbortController()
    const check = () =>
      getHealth(ctrl.signal)
        .then((ok) => setState(ok ? 'online' : 'offline'))
        .catch((e) => {
          if (!isCancel(e)) setState('offline')
        })

    check()
    const id = setInterval(check, intervalMs)
    return () => {
      ctrl.abort()
      clearInterval(id)
    }
  }, [intervalMs])

  return state
}

/** Loads GET /api/stats. Call `refresh()` after any write to update every counter. */
export function useStats(pollMs = 30000) {
  const [stats, setStats] = useState<Stats | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [version, setVersion] = useState(0)

  const refresh = useCallback(() => setVersion((v) => v + 1), [])

  useEffect(() => {
    const ctrl = new AbortController()
    getStats(ctrl.signal)
      .then((s) => {
        setStats(s)
        setError(null)
      })
      .catch((e) => {
        if (!isCancel(e)) setError(parseError(e).message)
      })
    return () => ctrl.abort()
  }, [version])

  useEffect(() => {
    const id = setInterval(() => {
      if (!document.hidden) setVersion((v) => v + 1)
    }, pollMs)
    return () => clearInterval(id)
  }, [pollMs])

  return { stats, error, version, refresh }
}
