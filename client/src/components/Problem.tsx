import { useState } from 'react'
import {
  Clock,
  EyeOff,
  MapPinned,
  PhoneCall,
  Search,
  Smartphone,
  Timer,
  Trash2,
  XCircle,
  CheckCircle2,
} from 'lucide-react'
import { Section } from './ui'
import { cx } from '../utils'

const FACTS = [
  {
    value: '1.05 billion tonnes',
    text: 'of food was wasted worldwide in 2022 across households, food service and retail.',
  },
  {
    value: '19%',
    text: 'of all food available to consumers was wasted, even though it was produced to be eaten.',
  },
  {
    value: '~1 billion',
    text: 'meals were wasted every single day in households alone.',
  },
]

const CHALLENGES = [
  {
    icon: PhoneCall,
    title: 'No quick channel for donors',
    text: 'A caterer with 60 spare meals at 10 PM has no fast, reliable way to reach someone who can use them.',
  },
  {
    icon: EyeOff,
    title: 'NGOs cannot see surplus',
    text: 'Volunteers and shelters do not know what is available nearby, so they cannot plan pickups.',
  },
  {
    icon: Timer,
    title: 'Food is time-critical',
    text: 'Cooked food is safe for only a few hours. Delays caused by phone tag turn good food into waste.',
  },
]

const SOLUTION = [
  {
    icon: Smartphone,
    title: 'Post in under a minute',
    text: 'Anyone can list surplus food with its location and approximate servings.',
  },
  {
    icon: Search,
    title: 'One live board for everyone',
    text: 'Volunteers and NGOs see what is available now, filter by category and claim it.',
  },
  {
    icon: MapPinned,
    title: 'Track it to the plate',
    text: 'Each listing moves from Available to Pickup in progress to Delivered, so nothing is forgotten.',
  },
]

const BEFORE_AFTER = {
  before: {
    title: 'Without the system',
    tone: 'border-red-200 bg-red-50',
    steps: [
      'Host realises there is leftover food',
      'Calls around or forwards messages on random groups',
      'Nobody replies in time, volunteers are unaware',
      'Food spoils and is thrown away',
    ],
    outcome: 'Result: good food wasted, hungry people unreached.',
  },
  after: {
    title: 'With Community Food Rescue',
    tone: 'border-emerald-200 bg-emerald-50',
    steps: [
      'Host posts a listing with location and servings',
      'Nearby volunteers and NGOs see it on the live dashboard',
      'A volunteer taps Claim pickup, and the status updates for all',
      'Food is delivered and marked as Delivered',
    ],
    outcome: 'Result: surplus food reaches people while it is still fresh.',
  },
} as const

export default function Problem() {
  const [view, setView] = useState<'before' | 'after'>('before')
  const current = BEFORE_AFTER[view]

  return (
    <Section
      id="problem"
      eyebrow="The problem"
      title="Enough food is produced. Too much of it never gets eaten."
      intro="Surplus food and hunger exist in the same neighbourhoods. What is missing is a fast, visible link between them."
      tone="white"
    >
      <div className="grid gap-4 md:grid-cols-3">
        {FACTS.map((f) => (
          <div key={f.value} className="rounded-2xl border border-stone-200 bg-stone-50 p-6">
            <p className="text-3xl font-extrabold text-emerald-800">{f.value}</p>
            <p className="mt-2 text-stone-700">{f.text}</p>
          </div>
        ))}
      </div>
      <p className="mt-3 text-sm text-stone-600">
        Source: UNEP Food Waste Index Report 2024 (data for 2022).
      </p>

      <div className="mt-14 grid gap-10 lg:grid-cols-2">
        <div>
          <h3 className="flex items-center gap-2 text-xl font-bold text-stone-900">
            <Trash2 className="h-5 w-5 text-red-700" aria-hidden />
            What goes wrong today
          </h3>
          <ul className="mt-4 space-y-3">
            {CHALLENGES.map(({ icon: Icon, title, text }) => (
              <li key={title} className="flex gap-4 rounded-xl border border-stone-200 p-4">
                <Icon className="mt-0.5 h-6 w-6 shrink-0 text-red-700" aria-hidden />
                <div>
                  <p className="font-semibold text-stone-900">{title}</p>
                  <p className="text-stone-700">{text}</p>
                </div>
              </li>
            ))}
          </ul>
        </div>

        <div>
          <h3 className="flex items-center gap-2 text-xl font-bold text-stone-900">
            <CheckCircle2 className="h-5 w-5 text-emerald-700" aria-hidden />
            Our technological intervention
          </h3>
          <ul className="mt-4 space-y-3">
            {SOLUTION.map(({ icon: Icon, title, text }) => (
              <li key={title} className="flex gap-4 rounded-xl border border-stone-200 p-4">
                <Icon className="mt-0.5 h-6 w-6 shrink-0 text-emerald-700" aria-hidden />
                <div>
                  <p className="font-semibold text-stone-900">{title}</p>
                  <p className="text-stone-700">{text}</p>
                </div>
              </li>
            ))}
          </ul>
        </div>
      </div>

      {/* Interactive before vs after */}
      <div className="mt-14 rounded-3xl border border-stone-200 bg-stone-50 p-5 sm:p-8">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <h3 className="text-xl font-bold text-stone-900">Before vs. After</h3>
          <div
            role="group"
            aria-label="Compare before and after"
            className="inline-flex rounded-xl bg-stone-200 p-1"
          >
            {(['before', 'after'] as const).map((v) => (
              <button
                key={v}
                type="button"
                aria-pressed={view === v}
                onClick={() => setView(v)}
                className={cx(
                  'rounded-lg px-4 py-2 text-sm font-semibold transition-colors',
                  view === v ? 'bg-white text-stone-900 shadow' : 'text-stone-700 hover:text-stone-900',
                )}
              >
                {v === 'before' ? 'Before' : 'After'}
              </button>
            ))}
          </div>
        </div>

        <div className={cx('mt-5 rounded-2xl border p-5', current.tone)} aria-live="polite">
          <p className="font-bold text-stone-900">{current.title}</p>
          <ol className="mt-4 space-y-3">
            {current.steps.map((s, i) => (
              <li key={s} className="flex items-start gap-3 text-stone-800">
                <span className="grid h-7 w-7 shrink-0 place-items-center rounded-full bg-white text-sm font-bold ring-1 ring-stone-300">
                  {i + 1}
                </span>
                <span className="pt-0.5">{s}</span>
              </li>
            ))}
          </ol>
          <p className="mt-5 flex items-center gap-2 font-semibold text-stone-900">
            {view === 'before' ? (
              <XCircle className="h-5 w-5 text-red-700" aria-hidden />
            ) : (
              <CheckCircle2 className="h-5 w-5 text-emerald-700" aria-hidden />
            )}
            {current.outcome}
          </p>
          <p className="mt-2 flex items-center gap-1.5 text-xs text-stone-600">
            <Clock className="h-3.5 w-3.5" aria-hidden />
            Illustrative scenario, not measured data.
          </p>
        </div>
      </div>
    </Section>
  )
}
