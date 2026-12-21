import { useState } from 'react'
import type { FormEvent } from 'react'
import { Building2, LogIn, ShieldCheck, Truck, UserPlus, UtensilsCrossed, X } from 'lucide-react'
import { parseError } from '../api'
import { useAuth } from '../hooks/useAuth'
import type { UserRole } from '../types'
import { cx } from '../utils'
import { useToast } from './Toast'
import { Spinner } from './ui'

const ROLES: { value: UserRole; label: string; desc: string; icon: typeof Truck }[] = [
  { value: 'donor', label: 'Food Donor', desc: 'Restaurant, hostel, event', icon: UtensilsCrossed },
  { value: 'volunteer', label: 'Volunteer', desc: 'Pickup & delivery', icon: Truck },
  { value: 'receiver', label: 'Eating Place / NGO', desc: 'Shelter, kitchen', icon: Building2 },
]

const DEMO_ACCOUNTS = [
  { label: 'Donor', email: 'donor@foodrescue.local' },
  { label: 'Volunteer', email: 'volunteer@foodrescue.local' },
  { label: 'Eating Place', email: 'shelter@foodrescue.local' },
]

export default function AuthModal({
  open,
  onClose,
}: {
  open: boolean
  onClose: () => void
}) {
  const { login, register } = useAuth()
  const toast = useToast()

  const [mode, setMode] = useState<'login' | 'register'>('login')
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [role, setRole] = useState<UserRole>('volunteer')
  const [organization, setOrganization] = useState('')
  const [error, setError] = useState<string | null>(null)
  const [submitting, setSubmitting] = useState(false)

  if (!open) return null

  async function onSubmit(e: FormEvent) {
    e.preventDefault()
    setError(null)
    setSubmitting(true)
    try {
      if (mode === 'login') {
        const user = await login(email.trim(), password)
        toast.success(`Welcome back, ${user.name}!`)
      } else {
        const user = await register({
          name: name.trim(),
          email: email.trim(),
          password,
          role,
          organization: organization.trim() || undefined,
        })
        toast.success(`Account created! Signed in as ${user.name}.`)
      }
      onClose()
    } catch (err) {
      setError(parseError(err).message)
    } finally {
      setSubmitting(false)
    }
  }

  async function quickDemo(demoEmail: string) {
    setError(null)
    setSubmitting(true)
    try {
      const user = await login(demoEmail, 'demo1234')
      toast.success(`Signed in as ${user.name} (${user.role})`)
      onClose()
    } catch (err) {
      setError(parseError(err).message)
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <div
      className="fixed inset-0 z-[80] flex items-center justify-center bg-stone-950/50 p-4 backdrop-blur-xs"
      role="dialog"
      aria-modal="true"
      aria-labelledby="auth-modal-title"
    >
      <div className="relative w-full max-w-md rounded-2xl border border-stone-200 bg-white p-6 shadow-xl">
        <button
          type="button"
          onClick={onClose}
          aria-label="Close sign in dialog"
          className="absolute right-4 top-4 rounded-lg p-1.5 text-stone-500 hover:bg-stone-100 hover:text-stone-800"
        >
          <X className="h-5 w-5" />
        </button>

        <div className="mb-5">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-50 px-2.5 py-1 text-xs font-semibold text-emerald-800">
            <ShieldCheck className="h-3.5 w-3.5" aria-hidden />
            Community Account
          </span>
          <h2 id="auth-modal-title" className="mt-2 text-xl font-bold text-stone-900">
            {mode === 'login' ? 'Sign in to FoodRescue' : 'Create your account'}
          </h2>
          <p className="mt-1 text-sm text-stone-600">
            {mode === 'login'
              ? 'Sign in to claim pickups, track deliveries, and vote once per listing.'
              : 'Choose your role so donors, volunteers, and eating places can coordinate faster.'}
          </p>
        </div>

        <div className="mb-4 grid grid-cols-2 rounded-xl bg-stone-100 p-1 text-sm font-semibold">
          <button
            type="button"
            onClick={() => {
              setMode('login')
              setError(null)
            }}
            className={cx(
              'rounded-lg py-2 transition',
              mode === 'login' ? 'bg-white text-stone-900 shadow-xs' : 'text-stone-600',
            )}
          >
            Sign In
          </button>
          <button
            type="button"
            onClick={() => {
              setMode('register')
              setError(null)
            }}
            className={cx(
              'rounded-lg py-2 transition',
              mode === 'register' ? 'bg-white text-stone-900 shadow-xs' : 'text-stone-600',
            )}
          >
            Register
          </button>
        </div>

        {error && (
          <div className="mb-4 rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-sm font-medium text-red-800">
            {error}
          </div>
        )}

        <form onSubmit={onSubmit} className="space-y-3.5">
          {mode === 'register' && (
            <>
              <div>
                <label className="mb-1 block text-xs font-semibold uppercase tracking-wide text-stone-700">
                  Your Role
                </label>
                <div className="grid grid-cols-3 gap-2">
                  {ROLES.map((r) => {
                    const Icon = r.icon
                    const active = role === r.value
                    return (
                      <button
                        key={r.value}
                        type="button"
                        onClick={() => setRole(r.value)}
                        className={cx(
                          'flex flex-col items-center rounded-xl border p-2.5 text-center transition',
                          active
                            ? 'border-emerald-600 bg-emerald-50 text-emerald-900'
                            : 'border-stone-200 hover:border-stone-300 text-stone-700',
                        )}
                      >
                        <Icon className="h-4 w-4 mb-1" aria-hidden />
                        <span className="text-xs font-bold leading-tight">{r.label}</span>
                      </button>
                    )
                  })}
                </div>
              </div>

              <div>
                <label htmlFor="auth-name" className="mb-1 block text-sm font-semibold text-stone-800">
                  Full Name
                </label>
                <input
                  id="auth-name"
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="e.g., Rohan Kumar"
                  className="w-full rounded-lg border border-stone-300 px-3 py-2 text-sm text-stone-900"
                />
              </div>

              <div>
                <label htmlFor="auth-org" className="mb-1 block text-sm font-semibold text-stone-800">
                  Organization / Hostel / NGO (optional)
                </label>
                <input
                  id="auth-org"
                  type="text"
                  value={organization}
                  onChange={(e) => setOrganization(e.target.value)}
                  placeholder="e.g., BMSIT Rescue Squad"
                  className="w-full rounded-lg border border-stone-300 px-3 py-2 text-sm text-stone-900"
                />
              </div>
            </>
          )}

          <div>
            <label htmlFor="auth-email" className="mb-1 block text-sm font-semibold text-stone-800">
              Email
            </label>
            <input
              id="auth-email"
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="you@example.com"
              className="w-full rounded-lg border border-stone-300 px-3 py-2 text-sm text-stone-900"
            />
          </div>

          <div>
            <label htmlFor="auth-password" className="mb-1 block text-sm font-semibold text-stone-800">
              Password
            </label>
            <input
              id="auth-password"
              type="password"
              required
              minLength={6}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder={mode === 'register' ? 'At least 6 characters' : 'Your password'}
              className="w-full rounded-lg border border-stone-300 px-3 py-2 text-sm text-stone-900"
            />
          </div>

          <button
            type="submit"
            disabled={submitting}
            className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-emerald-700 px-4 py-2.5 text-sm font-semibold text-white shadow-sm hover:bg-emerald-800 disabled:opacity-60"
          >
            {submitting ? (
              <Spinner />
            ) : mode === 'login' ? (
              <LogIn className="h-4 w-4" aria-hidden />
            ) : (
              <UserPlus className="h-4 w-4" aria-hidden />
            )}
            {mode === 'login' ? 'Sign In' : 'Create Account'}
          </button>
        </form>

        {mode === 'login' && (
          <div className="mt-5 border-t border-stone-200 pt-4">
            <p className="mb-2 text-xs font-semibold uppercase tracking-wide text-stone-500">
              Instant Demo Sign-In
            </p>
            <div className="grid grid-cols-3 gap-2">
              {DEMO_ACCOUNTS.map((d) => (
                <button
                  key={d.email}
                  type="button"
                  disabled={submitting}
                  onClick={() => quickDemo(d.email)}
                  className="rounded-lg border border-stone-200 bg-stone-50 px-2 py-1.5 text-xs font-semibold text-stone-700 hover:border-emerald-400 hover:bg-emerald-50 hover:text-emerald-900"
                >
                  {d.label}
                </button>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  )
}
