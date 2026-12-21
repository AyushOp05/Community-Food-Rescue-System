import { useState } from 'react'
import { HeartHandshake, LogIn, LogOut, Menu, PlusCircle, UserCheck, Wifi, WifiOff, X } from 'lucide-react'
import { NAV_LINKS, PROJECT } from '../config'
import type { ApiState } from '../hooks/useApiStatus'
import { useAuth } from '../hooks/useAuth'
import { cx } from '../utils'

function ApiBadge({ state }: { state: ApiState }) {
  const map = {
    online: { text: 'Live', cls: 'bg-cyan-400/15 text-cyan-200 ring-cyan-400/30' },
    offline: { text: 'Offline', cls: 'bg-rose-500/20 text-rose-200 ring-rose-400/40' },
    checking: { text: 'Syncing...', cls: 'bg-white/10 text-indigo-100 ring-white/20' },
  }[state]

  return (
    <span
      role="status"
      className={cx(
        'inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-semibold ring-1 ring-inset',
        map.cls,
      )}
    >
      {state === 'offline' ? (
        <WifiOff className="h-3.5 w-3.5" aria-hidden />
      ) : (
        <Wifi className="h-3.5 w-3.5" aria-hidden />
      )}
      {map.text}
    </span>
  )
}

export default function Header({
  apiState,
  onOpenAuth,
}: {
  apiState: ApiState
  onOpenAuth: () => void
}) {
  const [open, setOpen] = useState(false)
  const { user, logout } = useAuth()

  return (
    <header className="sticky top-0 z-50 border-b border-white/10 bg-[#0d092b]/90 text-white backdrop-blur-md">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-4 px-4 sm:px-6">
        <a href="#top" className="flex items-center gap-2.5 font-bold tracking-tight text-white">
          <span className="grid h-9 w-9 place-items-center rounded-full bg-white text-[#1b0e4a] shadow-[0_0_20px_rgba(103,232,249,0.45)]">
            <HeartHandshake className="h-5 w-5" aria-hidden />
          </span>
          <span className="hidden text-base font-extrabold uppercase tracking-wider sm:inline">
            {PROJECT.shortName}
          </span>
          <span className="text-base font-extrabold uppercase tracking-wider sm:hidden">
            {PROJECT.shortName}
          </span>
        </a>

        <nav aria-label="Primary" className="hidden items-center gap-6 lg:flex">
          {NAV_LINKS.map((l) => (
            <a
              key={l.href}
              href={l.href}
              className="text-sm font-medium text-indigo-100/85 transition hover:text-cyan-300"
            >
              {l.label}
            </a>
          ))}
        </nav>

        <div className="flex items-center gap-2.5">
          <div className="hidden sm:block">
            <ApiBadge state={apiState} />
          </div>
          {user ? (
            <div className="hidden items-center gap-2 rounded-full border border-white/20 bg-white/10 px-3 py-1 sm:flex">
              <UserCheck className="h-4 w-4 text-cyan-300" aria-hidden />
              <div className="leading-tight">
                <p className="text-xs font-bold text-white">{user.name}</p>
                <p className="text-[10px] font-semibold uppercase tracking-wide text-cyan-300">
                  {user.role}
                </p>
              </div>
              <button
                type="button"
                onClick={logout}
                title="Sign out"
                aria-label="Sign out"
                className="ml-1 rounded-full p-1 text-indigo-200 hover:bg-white/15 hover:text-white"
              >
                <LogOut className="h-3.5 w-3.5" />
              </button>
            </div>
          ) : (
            <button
              type="button"
              onClick={onOpenAuth}
              className="inline-flex items-center gap-1.5 rounded-full border border-white/25 bg-white/10 px-3.5 py-1.5 text-sm font-semibold text-white transition hover:bg-white/20"
            >
              <LogIn className="h-4 w-4 text-cyan-300" aria-hidden />
              <span className="hidden sm:inline">Sign In</span>
            </button>
          )}
          <a
            href="#report"
            className="inline-flex items-center gap-1.5 rounded-full bg-white px-4 py-1.5 text-sm font-bold text-[#140d3a] shadow-[0_0_24px_rgba(255,255,255,0.28)] transition hover:bg-cyan-100"
          >
            <PlusCircle className="h-4 w-4 text-indigo-700" aria-hidden />
            <span className="hidden md:inline">Report Food</span>
            <span className="md:hidden">Post</span>
          </a>
          <button
            type="button"
            className="rounded-lg p-2 text-indigo-100 hover:bg-white/10 lg:hidden"
            onClick={() => setOpen((o) => !o)}
            aria-expanded={open}
            aria-controls="mobile-nav"
            aria-label={open ? 'Close menu' : 'Open menu'}
          >
            {open ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {open && (
        <nav
          id="mobile-nav"
          aria-label="Mobile"
          className="border-t border-white/10 bg-[#0d092b] px-4 py-3 lg:hidden"
        >
          <ul className="space-y-1">
            {NAV_LINKS.map((l) => (
              <li key={l.href}>
                <a
                  href={l.href}
                  onClick={() => setOpen(false)}
                  className="block rounded-lg px-3 py-2 font-medium text-indigo-100 hover:bg-white/10"
                >
                  {l.label}
                </a>
              </li>
            ))}
          </ul>
          <div className="mt-3 flex items-center justify-between gap-2 px-3 sm:hidden">
            <ApiBadge state={apiState} />
            {user ? (
              <button
                type="button"
                onClick={() => {
                  logout()
                  setOpen(false)
                }}
                className="inline-flex items-center gap-1 rounded-full border border-white/25 px-3 py-1 text-xs font-semibold text-white"
              >
                <LogOut className="h-3.5 w-3.5" aria-hidden />
                Sign Out ({user.name})
              </button>
            ) : (
              <button
                type="button"
                onClick={() => {
                  onOpenAuth()
                  setOpen(false)
                }}
                className="inline-flex items-center gap-1 rounded-full bg-white px-3 py-1 text-xs font-semibold text-[#140d3a]"
              >
                <LogIn className="h-3.5 w-3.5" aria-hidden />
                Sign In
              </button>
            )}
          </div>
        </nav>
      )}
    </header>
  )
}
