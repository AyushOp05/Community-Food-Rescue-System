import { useEffect, useState } from 'react'
import {
  CheckCheck,
  Clock,
  HandHeart,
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
import { getRecords, isCancel, parseError, updateRecord } from '../api'
import { CATEGORIES } from '../types'
import type { FoodRecord, Status } from '../types'
import { Section, Spinner, StatusBadge } from './ui'
import { useToast } from './Toast'
import { cx, readStorage, timeAgo, writeStorage } from '../utils'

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
}: {
  /** Bumps whenever something elsewhere changed (e.g. a new report) so we refetch. */
  version: number
  onChanged: () => void
}) {
  const toast = useToast()
  const [status, setStatus] = useState<Status | 'all'>('all')
  const [category, setCategory] = useState('all')
  const [query, setQuery] = useState('')
  const [debounced, setDebounced] = useState('')
  const [tick, setTick] = useState(0)

  const [records, setRecords] = useState<FoodRecord[] | null>(null)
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
    patch: { status?: Status; upvote?: true },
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
            return (
              <li
                key={r.id}
                className="flex flex-col rounded-2xl border border-stone-200 bg-white p-5 shadow-sm"
              >
                <div className="flex items-start justify-between gap-2">
                  <span className="rounded-md bg-stone-100 px-2 py-0.5 text-xs font-semibold text-stone-800">
                    {r.category}
                  </span>
                  <StatusBadge status={r.status} />
                </div>

                <h3 className="mt-3 text-lg font-bold leading-snug text-stone-900">{r.title}</h3>
                <p className="mt-2 line-clamp-3 text-sm text-stone-700">{r.description}</p>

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
                </dl>

                <div className="mt-auto flex items-center justify-between gap-2 pt-5">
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

                  {r.status === 'pending' && (
                    <button
                      type="button"
                      disabled={busy}
                      onClick={() =>
                        act(r, { status: 'in_progress' }, `You claimed "${r.title}". Thank you!`)
                      }
                      className="inline-flex items-center gap-2 rounded-lg bg-emerald-700 px-3.5 py-2 text-sm font-semibold text-white hover:bg-emerald-800 disabled:opacity-70"
                    >
                      {busy ? <Spinner /> : <HandHeart className="h-4 w-4" aria-hidden />}
                      Claim pickup
                    </button>
                  )}
                  {r.status === 'in_progress' && (
                    <button
                      type="button"
                      disabled={busy}
                      onClick={() => act(r, { status: 'resolved' }, 'Marked as delivered. Great work!')}
                      className="inline-flex items-center gap-2 rounded-lg bg-sky-700 px-3.5 py-2 text-sm font-semibold text-white hover:bg-sky-800 disabled:opacity-70"
                    >
                      {busy ? <Spinner /> : <CheckCheck className="h-4 w-4" aria-hidden />}
                      Mark delivered
                    </button>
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
