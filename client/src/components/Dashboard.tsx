import { useEffect, useState } from 'react'
import {
  Bell,
  CheckCheck,
  Clock,
  HandHeart,
  KeyRound,
  MapPin,
  RefreshCw,
  RotateCcw,
  Search,
  ThumbsUp,
  User,
  Utensils,
  AlertTriangle,
  Truck,
} from 'lucide-react'
import { getAlerts, getRecords, isCancel, parseError, updateRecord } from '../api'
import { CATEGORIES } from '../types'
import type { AlertEntry, FoodRecord, Status } from '../types'
import { Section, Spinner, StatusBadge } from './ui'
import { useToast } from './Toast'
import { cx, formatClockTime, formatCountdown, readStorage, timeAgo, writeStorage } from '../utils'

const STATUS_FILTERS: { value: Status | 'all'; label: string }[] = [
  { value: 'all', label: 'All' },
  { value: 'pending', label: 'Available' },
  { value: 'in_progress', label: 'In progress' },
  { value: 'resolved', label: 'Delivered' },
]

const SUPPORT_KEY = 'food-rescue:supported'

export default function Dashboard({
  version,
  onChanged,
  onTrack,
}: {
  /** Bumps whenever something elsewhere changed (e.g. a new report) so we refetch. */
  version: number
  onChanged: () => void
  onTrack?: (id: number) => void
}) {
  const toast = useToast()
  const [status, setStatus] = useState<Status | 'all'>('all')
  const [category, setCategory] = useState('all')
  const [query, setQuery] = useState('')
  const [debounced, setDebounced] = useState('')
  const [tick, setTick] = useState(0)

  const [records, setRecords] = useState<FoodRecord[] | null>(null)
  const [alerts, setAlerts] = useState<AlertEntry[]>([])
  const [otpInputs, setOtpInputs] = useState<Record<number, string>>({})
  const [error, setError] = useState<string | null>(null)
  const [loading, setLoading] = useState(false)
  const [busyId, setBusyId] = useState<number | null>(null)
  const [supported, setSupported] = useState<number[]>(() => readStorage<number[]>(SUPPORT_KEY, []))

  // Debounce the search box so we don't hit the API on every keystroke.
  useEffect(() => {
    const id = setTimeout(() => setDebounced(query.trim()), 300)
    return () => clearTimeout(id)
  }, [query])

  // Fetch whenever a filter changes (server-side filtering), or on refresh / external change.
  useEffect(() => {
    const ctrl = new AbortController()
    setLoading(true)
    getRecords(
      {
        status: status === 'all' ? undefined : status,
        category: category === 'all' ? undefined : category,
        q: debounced || undefined,
      },
      ctrl.signal,
    )
      .then((list) => {
        setRecords(list)
        setError(null)
      })
      .catch((e) => {
        if (isCancel(e)) return
        setError(parseError(e).message)
      })
      .finally(() => {
        if (!ctrl.signal.aborted) setLoading(false)
      })
    getAlerts(ctrl.signal).then(setAlerts).catch(() => {})
    return () => ctrl.abort()
  }, [status, category, debounced, version, tick])

  // "Live": quietly refresh every 30s while the tab is visible.
  useEffect(() => {
    const id = setInterval(() => {
      if (!document.hidden) setTick((t) => t + 1)
    }, 30000)
    return () => clearInterval(id)
  }, [])

  async function act(
    record: FoodRecord,
    patch: { status?: Status; upvote?: true; otp?: string },
    successMessage: string,
  ): Promise<boolean> {
    setBusyId(record.id)
    try {
      const updated = await updateRecord(record.id, patch)
      setRecords((list) => list?.map((r) => (r.id === updated.id ? updated : r)) ?? list)
      toast.success(successMessage)
      onChanged() // refreshes stats and re-applies the filters
      return true
    } catch (e) {
      toast.error(parseError(e).message)
      return false
    } finally {
      setBusyId(null)
    }
  }

  async function support(record: FoodRecord) {
    if (supported.includes(record.id)) return
    const next = [...supported, record.id]
    setSupported(next) // optimistic, so the button reacts instantly
    const ok = await act(record, { upvote: true }, 'Thanks for supporting this listing!')
    if (ok) {
      writeStorage(SUPPORT_KEY, next)
    } else {
      setSupported((list) => list.filter((id) => id !== record.id)) // roll back on failure
    }
  }

  const initialLoad = records === null && loading

  return (
    <Section
      id="dashboard"
      eyebrow="Community dashboard"
      title="What is available right now"
      intro="Live data from the API. Claim a pickup, mark it delivered, or show support so listings get noticed."
      tone="white"
    >
      {alerts.length > 0 && (
        <div className="mb-5 rounded-2xl border border-indigo-200 bg-indigo-50/70 p-3.5">
          <p className="mb-1.5 flex items-center gap-1.5 text-xs font-bold uppercase tracking-wide text-indigo-800">
            <Bell className="h-3.5 w-3.5" aria-hidden />
            Instant Alerts
          </p>
          <ul className="space-y-1 text-xs text-slate-800">
            {alerts.slice(0, 2).map((a) => (
              <li key={a.id} className="flex items-center justify-between gap-2">
                <span>{a.message}</span>
                <span className="shrink-0 text-slate-500">{timeAgo(a.createdAt)}</span>
              </li>
            ))}
          </ul>
        </div>
      )}

      {/* Filters */}
      <div className="flex flex-col gap-4 rounded-2xl border border-stone-200 bg-stone-50 p-4 lg:flex-row lg:items-end">
        <div className="flex-1">
          <label htmlFor="search" className="mb-1 block text-sm font-semibold text-stone-800">
            Search
          </label>
          <div className="relative">
            <Search
              className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-stone-500"
              aria-hidden
            />
            <input
              id="search"
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search title, place or description"
              className="w-full rounded-lg border border-stone-300 bg-white py-2.5 pl-9 pr-3 text-stone-900 placeholder:text-stone-500"
            />
          </div>
        </div>

        <div>
          <label htmlFor="cat" className="mb-1 block text-sm font-semibold text-stone-800">
            Category
          </label>
          <select
            id="cat"
            value={category}
            onChange={(e) => setCategory(e.target.value)}
            className="w-full rounded-lg border border-stone-300 bg-white px-3 py-2.5 text-stone-900 lg:w-52"
          >
            <option value="all">All categories</option>
            {CATEGORIES.map((c) => (
              <option key={c} value={c}>
                {c}
              </option>
            ))}
          </select>
        </div>

        <div>
          <span className="mb-1 block text-sm font-semibold text-stone-800" id="status-label">
            Status
          </span>
          <div
            role="group"
            aria-labelledby="status-label"
            className="flex flex-wrap gap-1 rounded-xl bg-stone-200 p-1"
          >
            {STATUS_FILTERS.map((f) => (
              <button
                key={f.value}
                type="button"
                aria-pressed={status === f.value}
                onClick={() => setStatus(f.value)}
                className={cx(
                  'rounded-lg px-3 py-1.5 text-sm font-semibold',
                  status === f.value
                    ? 'bg-white text-stone-900 shadow'
                    : 'text-stone-700 hover:text-stone-900',
                )}
              >
                {f.label}
              </button>
            ))}
          </div>
        </div>

        <button
          type="button"
          onClick={() => setTick((t) => t + 1)}
          className="inline-flex items-center justify-center gap-2 rounded-lg border border-stone-300 bg-white px-3 py-2.5 text-sm font-semibold text-stone-800 hover:bg-stone-100"
        >
          <RefreshCw className={cx('h-4 w-4', loading && 'animate-spin')} aria-hidden />
          Refresh
        </button>
      </div>

      <p className="mt-4 text-sm text-stone-600" aria-live="polite">
        {records ? `${records.length} listing${records.length === 1 ? '' : 's'} shown` : ' '}
      </p>

      {/* Error banner (keeps any stale data visible underneath) */}
      {error && (
        <div
          role="alert"
          className="mt-4 flex flex-wrap items-center gap-3 rounded-xl border border-red-200 bg-red-50 p-4 text-red-900"
        >
          <AlertTriangle className="h-5 w-5 shrink-0" aria-hidden />
          <p className="flex-1 font-medium">{error}</p>
          <button
            type="button"
            onClick={() => setTick((t) => t + 1)}
            className="rounded-lg bg-red-700 px-3 py-1.5 text-sm font-semibold text-white hover:bg-red-800"
          >
            Try again
          </button>
        </div>
      )}

      {/* Loading skeleton */}
      {initialLoad && (
        <div className="mt-6 grid gap-5 md:grid-cols-2 xl:grid-cols-3" aria-busy="true">
          {[0, 1, 2].map((i) => (
            <div key={i} className="h-64 animate-pulse rounded-2xl bg-stone-200" />
          ))}
        </div>
      )}

      {/* Empty state */}
      {records && records.length === 0 && !error && (
        <div className="mt-6 rounded-2xl border border-dashed border-stone-300 p-10 text-center">
          <Utensils className="mx-auto h-8 w-8 text-stone-500" aria-hidden />
          <p className="mt-3 font-semibold text-stone-900">No listings match these filters.</p>
          <p className="text-stone-700">Try clearing the search or choose a different status.</p>
        </div>
      )}

      {/* Cards */}
      {records && records.length > 0 && (
        <ul className="mt-6 grid gap-5 md:grid-cols-2 xl:grid-cols-3">
          {records.map((r) => {
            const busy = busyId === r.id
            const alreadySupported = supported.includes(r.id)
            const countdown = r.status !== 'resolved' ? formatCountdown(r.expiresAt) : null
            return (
              <li
                key={r.id}
                className="flex flex-col rounded-2xl border border-stone-200 bg-white p-5 shadow-sm"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="rounded-md bg-indigo-50 px-2 py-0.5 text-xs font-semibold text-indigo-800">
                    {r.category}
                  </span>
                  <div className="flex items-center gap-1.5">
                    {countdown && (
                      <span
                        className={cx(
                          'inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[11px] font-semibold',
                          countdown.expired
                            ? 'bg-rose-100 text-rose-800'
                            : countdown.urgent
                              ? 'bg-amber-100 text-amber-900'
                              : 'bg-cyan-50 text-cyan-900',
                        )}
                      >
                        <Clock className="h-3 w-3" aria-hidden />
                        {countdown.label}
                      </span>
                    )}
                    <StatusBadge status={r.status} />
                  </div>
                </div>

                <h3 className="mt-3 text-lg font-bold leading-snug text-stone-900">{r.title}</h3>
                {r.photoUrl && (
                  <img
                    src={r.photoUrl}
                    alt={r.title}
                    className="mt-2.5 h-32 w-full rounded-xl object-cover"
                  />
                )}
                <p className="mt-2 line-clamp-3 text-sm text-stone-700">{r.description}</p>
                {(r.dietaryType || (r.safetyTags && r.safetyTags.length > 0)) && (
                  <div className="mt-2.5 flex flex-wrap gap-1.5">
                    {r.dietaryType && (
                      <span
                        className={cx(
                          'rounded-full px-2 py-0.5 text-[11px] font-semibold',
                          r.dietaryType === 'Veg'
                            ? 'bg-emerald-50 text-emerald-800'
                            : 'bg-rose-50 text-rose-800',
                        )}
                      >
                        {r.dietaryType}
                      </span>
                    )}
                    {r.safetyTags?.map((tag) => (
                      <span
                        key={tag}
                        className="rounded-full bg-slate-100 px-2 py-0.5 text-[11px] font-medium text-slate-700"
                      >
                        {tag}
                      </span>
                    ))}
                  </div>
                )}

                <dl className="mt-4 space-y-1.5 text-sm text-stone-700">
                  <div className="flex items-start gap-2">
                    <dt className="sr-only">Location</dt>
                    <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-emerald-700" aria-hidden />
                    <dd>{r.location}</dd>
                  </div>
                  <div className="flex items-center gap-2">
                    <dt className="sr-only">Servings</dt>
                    <Utensils className="h-4 w-4 shrink-0 text-emerald-700" aria-hidden />
                    <dd>About {r.servings} serving{r.servings === 1 ? '' : 's'}</dd>
                  </div>
                  <div className="flex items-center gap-2">
                    <dt className="sr-only">Posted by</dt>
                    <User className="h-4 w-4 shrink-0 text-emerald-700" aria-hidden />
                    <dd>{r.citizenName}</dd>
                  </div>
                  <div className="flex items-center gap-2">
                    <dt className="sr-only">Posted</dt>
                    <Clock className="h-4 w-4 shrink-0 text-emerald-700" aria-hidden />
                    <dd>
                      <time dateTime={r.createdAt}>{timeAgo(r.createdAt)}</time>
                    </dd>
                  </div>
                  {r.status === 'in_progress' && (
                    <>
                      <div className="flex items-start gap-2 font-medium text-amber-800">
                        <dt className="sr-only">Departure and ETA</dt>
                        <Truck className="mt-0.5 h-4 w-4 shrink-0 text-amber-700" aria-hidden />
                        <dd>
                          {r.claimedByName ? `Claimed by ${r.claimedByName}` : 'Pickup in progress'}
                          {r.departedAt && ` · Departed ${formatClockTime(r.departedAt)}`}
                          {r.etaAt && ` · ETA ${formatClockTime(r.etaAt)}`}
                        </dd>
                      </div>
                      {r.handoffOtp && (
                        <div className="flex items-center gap-2 font-semibold text-indigo-800">
                          <dt className="sr-only">Handoff OTP</dt>
                          <KeyRound className="h-4 w-4 shrink-0 text-indigo-600" aria-hidden />
                          <dd>Handoff OTP: {r.handoffOtp}</dd>
                        </div>
                      )}
                    </>
                  )}
                  {r.status === 'resolved' && r.deliveredAt && (
                    <div className="flex items-center gap-2 font-medium text-indigo-800">
                      <dt className="sr-only">Delivered at</dt>
                      <CheckCheck className="h-4 w-4 shrink-0 text-indigo-600" aria-hidden />
                      <dd>Delivered at {formatClockTime(r.deliveredAt)}</dd>
                    </div>
                  )}
                </dl>

                <div className="mt-auto flex flex-wrap items-center justify-between gap-2 pt-5">
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => support(r)}
                      disabled={busy || alreadySupported}
                      aria-pressed={alreadySupported}
                      aria-label={`Support this listing, ${r.supportCount} supporters`}
                      className={cx(
                        'inline-flex items-center gap-1.5 rounded-lg border px-3 py-2 text-sm font-semibold',
                        alreadySupported
                          ? 'border-emerald-300 bg-emerald-50 text-emerald-900'
                          : 'border-stone-300 bg-white text-stone-800 hover:bg-stone-100',
                        'disabled:cursor-not-allowed disabled:opacity-80',
                      )}
                    >
                      <ThumbsUp className="h-4 w-4" aria-hidden />
                      {r.supportCount}
                    </button>
                    {onTrack && typeof r.lat === 'number' && typeof r.lng === 'number' && (
                      <button
                        type="button"
                        onClick={() => onTrack(r.id)}
                        title="Track on Live Map"
                        className="inline-flex items-center gap-1 rounded-lg border border-indigo-200 bg-indigo-50 px-2.5 py-2 text-xs font-semibold text-indigo-800 hover:bg-indigo-100"
                      >
                        <MapPin className="h-3.5 w-3.5" aria-hidden />
                        Track
                      </button>
                    )}
                  </div>

                  {r.status === 'pending' && (
                    <button
                      type="button"
                      disabled={busy}
                      onClick={() =>
                        act(r, { status: 'in_progress' }, `You claimed "${r.title}". Thank you!`)
                      }
                      className="inline-flex items-center gap-2 rounded-lg bg-indigo-600 px-3.5 py-2 text-sm font-semibold text-white hover:bg-indigo-700 disabled:opacity-70"
                    >
                      {busy ? <Spinner /> : <HandHeart className="h-4 w-4" aria-hidden />}
                      Claim pickup
                    </button>
                  )}
                  {r.status === 'in_progress' && (
                    <div className="flex items-center gap-1.5">
                      {r.handoffOtp && (
                        <input
                          type="text"
                          inputMode="numeric"
                          maxLength={4}
                          placeholder="OTP"
                          aria-label="4-digit handoff OTP"
                          value={otpInputs[r.id] ?? ''}
                          onChange={(e) =>
                            setOtpInputs((prev) => ({ ...prev, [r.id]: e.target.value }))
                          }
                          className="w-16 rounded-lg border border-slate-300 px-2 py-2 text-center text-xs font-bold tracking-widest"
                        />
                      )}
                      <button
                        type="button"
                        disabled={busy}
                        onClick={() =>
                          act(
                            r,
                            {
                              status: 'resolved',
                              ...(r.handoffOtp ? { otp: otpInputs[r.id] ?? '' } : {}),
                            },
                            'Marked as delivered. Great work!',
                          )
                        }
                        className="inline-flex items-center gap-2 rounded-lg bg-sky-700 px-3.5 py-2 text-sm font-semibold text-white hover:bg-sky-800 disabled:opacity-70"
                      >
                        {busy ? <Spinner /> : <CheckCheck className="h-4 w-4" aria-hidden />}
                        Mark delivered
                      </button>
                    </div>
                  )}
                  {r.status === 'resolved' && (
                    <button
                      type="button"
                      disabled={busy}
                      onClick={() => act(r, { status: 'pending' }, 'Listing reopened as available.')}
                      className="inline-flex items-center gap-2 rounded-lg border border-stone-300 bg-white px-3.5 py-2 text-sm font-semibold text-stone-800 hover:bg-stone-100 disabled:opacity-70"
                    >
                      {busy ? <Spinner /> : <RotateCcw className="h-4 w-4" aria-hidden />}
                      Reopen
                    </button>
                  )}
                </div>
              </li>
            )
          })}
        </ul>
      )}

      <p className="mt-6 flex items-center gap-2 text-xs text-stone-600">
        <Truck className="h-3.5 w-3.5" aria-hidden />
        Refreshes automatically every 30 seconds.
      </p>
    </Section>
  )
}
