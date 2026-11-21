import { useState } from 'react'
import { HeartHandshake, Menu, PlusCircle, Wifi, WifiOff, X } from 'lucide-react'
import { NAV_LINKS, PROJECT } from '../config'
import type { ApiState } from '../hooks/useApiStatus'
import { cx } from '../utils'

function ApiBadge({ state }: { state: ApiState }) {
  const map = {
    online: { text: 'API Connected', cls: 'bg-emerald-100 text-emerald-900 ring-emerald-300' },
    offline: { text: 'API Offline', cls: 'bg-red-100 text-red-900 ring-red-300' },
    checking: { text: 'Connecting...', cls: 'bg-stone-100 text-stone-700 ring-stone-300' },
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

export default function Header({ apiState }: { apiState: ApiState }) {
  const [open, setOpen] = useState(false)

  return (
    <header className="sticky top-0 z-50 border-b border-stone-200 bg-white/90 backdrop-blur">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-4 px-4 sm:px-6">
        <a href="#top" className="flex items-center gap-2 font-bold text-stone-900">
          <span className="grid h-9 w-9 place-items-center rounded-lg bg-emerald-700 text-white">
            <HeartHandshake className="h-5 w-5" aria-hidden />
          </span>
          <span className="hidden sm:inline">{PROJECT.name}</span>
          <span className="sm:hidden">{PROJECT.shortName}</span>
        </a>

        <nav aria-label="Primary" className="hidden items-center gap-6 lg:flex">
          {NAV_LINKS.map((l) => (
            <a
              key={l.href}
              href={l.href}
              className="text-sm font-medium text-stone-700 hover:text-emerald-800"
            >
              {l.label}
            </a>
          ))}
        </nav>

        <div className="flex items-center gap-3">
          <div className="hidden sm:block">
            <ApiBadge state={apiState} />
          </div>
          <a
            href="#report"
            className="inline-flex items-center gap-1.5 rounded-lg bg-emerald-700 px-3.5 py-2 text-sm font-semibold text-white shadow-sm hover:bg-emerald-800"
          >
            <PlusCircle className="h-4 w-4" aria-hidden />
            Report Issue
          </a>
          <button
            type="button"
            className="rounded-lg p-2 text-stone-700 hover:bg-stone-100 lg:hidden"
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
          className="border-t border-stone-200 bg-white px-4 py-3 lg:hidden"
        >
          <ul className="space-y-1">
            {NAV_LINKS.map((l) => (
              <li key={l.href}>
                <a
                  href={l.href}
                  onClick={() => setOpen(false)}
                  className="block rounded-lg px-3 py-2 font-medium text-stone-800 hover:bg-stone-100"
                >
                  {l.label}
                </a>
              </li>
            ))}
          </ul>
          <div className="mt-3 px-3 sm:hidden">
            <ApiBadge state={apiState} />
          </div>
        </nav>
      )}
    </header>
  )
}
