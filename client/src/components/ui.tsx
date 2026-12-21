import type { ReactNode } from 'react'
import { CheckCircle2, Loader2, PackageCheck, Truck } from 'lucide-react'
import type { Status } from '../types'
import { cx } from '../utils'

export function Section({
  id,
  eyebrow,
  title,
  intro,
  tone = 'light',
  children,
}: {
  id: string
  eyebrow: string
  title: string
  intro?: string
  tone?: 'light' | 'white' | 'dark'
  children: ReactNode
}) {
  const dark = tone === 'dark'
  return (
    <section
      id={id}
      className={cx(
        'py-16 sm:py-20',
        tone === 'light' && 'bg-slate-50/70',
        tone === 'white' && 'bg-white',
        dark && 'bg-[#090726] text-indigo-50',
      )}
    >
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        <p
          className={cx(
            'text-sm font-semibold uppercase tracking-wider',
            dark ? 'text-cyan-300' : 'text-indigo-600',
          )}
        >
          {eyebrow}
        </p>
        <h2
          className={cx(
            'mt-2 max-w-3xl text-3xl font-bold tracking-tight sm:text-4xl',
            dark ? 'text-white' : 'text-slate-900',
          )}
        >
          {title}
        </h2>
        {intro && (
          <p className={cx('mt-3 max-w-3xl text-lg', dark ? 'text-indigo-100/80' : 'text-slate-600')}>
            {intro}
          </p>
        )}
        <div className="mt-10">{children}</div>
      </div>
    </section>
  )
}

const STATUS_META: Record<Status, { label: string; className: string; Icon: typeof Truck }> = {
  pending: {
    label: 'Available',
    className: 'bg-amber-100 text-amber-900 ring-amber-300',
    Icon: PackageCheck,
  },
  in_progress: {
    label: 'Pickup in progress',
    className: 'bg-sky-100 text-sky-900 ring-sky-300',
    Icon: Truck,
  },
  resolved: {
    label: 'Delivered',
    className: 'bg-emerald-100 text-emerald-900 ring-emerald-300',
    Icon: CheckCircle2,
  },
}

export function StatusBadge({ status }: { status: Status }) {
  const { label, className, Icon } = STATUS_META[status]
  return (
    <span
      className={cx(
        'inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-xs font-semibold ring-1 ring-inset',
        className,
      )}
    >
      <Icon className="h-3.5 w-3.5" aria-hidden />
      {label}
    </span>
  )
}

export function Spinner({ className }: { className?: string }) {
  return <Loader2 className={cx('h-4 w-4 animate-spin', className)} aria-hidden />
}

export function ProgressBar({
  value,
  label,
  color = 'bg-emerald-600',
  dark = false,
}: {
  value: number
  label: string
  color?: string
  dark?: boolean
}) {
  const pct = Math.max(0, Math.min(100, value))
  return (
    <div>
      <div className="mb-1 flex justify-between text-sm">
        <span className={dark ? 'text-emerald-100' : 'text-stone-700'}>{label}</span>
        <span className={cx('font-semibold', dark ? 'text-white' : 'text-stone-900')}>{pct}%</span>
      </div>
      <div
        className={cx('h-2.5 overflow-hidden rounded-full', dark ? 'bg-emerald-900' : 'bg-stone-200')}
        role="progressbar"
        aria-valuenow={pct}
        aria-valuemin={0}
        aria-valuemax={100}
        aria-label={label}
      >
        <div
          className={cx('h-full rounded-full transition-[width] duration-700', color)}
          style={{ width: `${pct}%` }}
        />
      </div>
    </div>
  )
}
