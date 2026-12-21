import { createContext, useContext, useEffect, useState } from 'react'
import type { ReactNode } from 'react'
import { getCurrentUser, loginUser, registerUser, TOKEN_STORAGE_KEY } from '../api'
import type { AuthUser, UserRole } from '../types'

interface AuthContextValue {
  user: AuthUser | null
  loading: boolean
  login: (email: string, password: string) => Promise<AuthUser>
  register: (input: {
    name: string
    email: string
    password: string
    role: UserRole
    organization?: string
  }) => Promise<AuthUser>
  logout: () => void
}

const AuthContext = createContext<AuthContextValue | null>(null)

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<AuthUser | null>(null)
  const [loading, setLoading] = useState<boolean>(() => {
    try {
      return Boolean(localStorage.getItem(TOKEN_STORAGE_KEY))
    } catch {
      return false
    }
  })

  useEffect(() => {
    let token: string | null = null
    try {
      token = localStorage.getItem(TOKEN_STORAGE_KEY)
    } catch {
      token = null
    }
    if (!token) {
      setLoading(false)
      return
    }

    const ctrl = new AbortController()
    getCurrentUser(ctrl.signal)
      .then((u) => setUser(u))
      .catch(() => {
        try {
          localStorage.removeItem(TOKEN_STORAGE_KEY)
        } catch {
          // ignore
        }
        setUser(null)
      })
      .finally(() => {
        if (!ctrl.signal.aborted) setLoading(false)
      })

    return () => ctrl.abort()
  }, [])

  async function login(email: string, password: string) {
    const res = await loginUser({ email, password })
    localStorage.setItem(TOKEN_STORAGE_KEY, res.token)
    setUser(res.user)
    return res.user
  }

  async function register(input: {
    name: string
    email: string
    password: string
    role: UserRole
    organization?: string
  }) {
    const res = await registerUser(input)
    localStorage.setItem(TOKEN_STORAGE_KEY, res.token)
    setUser(res.user)
    return res.user
  }

  function logout() {
    try {
      localStorage.removeItem(TOKEN_STORAGE_KEY)
    } catch {
      // ignore
    }
    setUser(null)
  }

  return (
    <AuthContext.Provider value={{ user, loading, login, register, logout }}>
      {children}
    </AuthContext.Provider>
  )
}

export function useAuth() {
  const ctx = useContext(AuthContext)
  if (!ctx) throw new Error('useAuth must be used inside AuthProvider')
  return ctx
}
