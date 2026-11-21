import { ArrowRight, CircleAlert, ClipboardList, Salad, Sparkles, Truck, Utensils } from 'lucide-react'
import type { ReactNode } from 'react'
import { useCountUp } from '../hooks/useCountUp'
import type { Stats } from '../types'
import { formatNumber } from '../utils'

function Counter({
  icon,
  label,
  value,
  loaded,
}: {
  icon: ReactNode
  label: string
  value: number
  loaded: boolean
}) {
  const shown = useCountUp(value)
  return (
    <div className="rounded-2xl border border-emerald-200 bg-white/80 p-5 shadow-sm">
      <div className="flex items-center gap-2 text-emerald-800">{icon}</div>
      <p className="mt-3 text-3xl font-extrabold tabular-nums text-stone-900 sm:text-4xl">
        {loaded ? formatNumber(shown) : '-'}
      </p>
      <p className="mt-1 text-sm font-medium text-stone-600">{label}</p>
    </div>
  )
}

export default function Hero({ stats, error }: { stats: Stats | null; error: string | null }) {
  const loaded = stats !== null
  return (
    <section
      id="top"
      className="relative overflow-hidden bg-gradient-to-b from-emerald-50 via-white to-stone-50"
    >
      <div className="mx-auto max-w-6xl px-4 pb-16 pt-14 sm:px-6 sm:pb-20 sm:pt-20">
        <p className="inline-flex items-center gap-2 rounded-full bg-emerald-100 px-3 py-1 text-sm font-semibold text-emerald-900">
          <Sparkles className="h-4 w-4" aria-hidden />
          Societal Impact Engineering Project
        </p>

        <h1 className="mt-5 max-w-3xl text-4xl font-extrabold leading-tight tracking-tight text-stone-900 sm:text-6xl">
          Good food belongs on a plate,{' '}
          <span className="text-emerald-700">not in a landfill.</span>
        </h1>
        <p className="mt-5 max-w-2xl text-lg text-stone-700 sm:text-xl">
          Restaurants, hostels, shops and families often have surplus food that is still safe to
          eat. Our mission is to connect it with NGOs, volunteers and neighbours in need, before it
          goes to waste.
        </p>

        <div className="mt-8 flex flex-wrap gap-3">
          <a
            href="#report"
            className="inline-flex items-center gap-2 rounded-xl bg-emerald-700 px-5 py-3 font-semibold text-white shadow hover:bg-emerald-800"
          >
            Submit Report / Request
            <ArrowRight className="h-4 w-4" aria-hidden />
          </a>
          <a
            href="#dashboard"
            className="inline-flex items-center gap-2 rounded-xl border border-stone-300 bg-white px-5 py-3 font-semibold text-stone-900 hover:bg-stone-100"
          >
            Explore Live Data
          </a>
        </div>

        <div className="mt-12 grid grid-cols-2 gap-4 lg:grid-cols-4">
          <Counter
            icon={<Utensils className="h-6 w-6" aria-hidden />}
            label="Meals rescued"
            value={stats?.mealsRescued ?? 0}
            loaded={loaded}
          />
          <Counter
            icon={<ClipboardList className="h-6 w-6" aria-hidden />}
            label="Live listings"
            value={(stats?.pending ?? 0) + (stats?.inProgress ?? 0)}
            loaded={loaded}
          />
          <Counter
            icon={<Truck className="h-6 w-6" aria-hidden />}
            label="Rescues completed"
            value={stats?.resolvedIssues ?? 0}
            loaded={loaded}
          />
          <Counter
            icon={<Salad className="h-6 w-6" aria-hidden />}
            label="Community impact score"
            value={stats?.communityImpactScore ?? 0}
            loaded={loaded}
          />
        </div>

        {error && (
          <p
            role="alert"
            className="mt-4 flex items-center gap-2 text-sm font-medium text-red-800"
          >
            <CircleAlert className="h-4 w-4 shrink-0" aria-hidden />
            Live stats are unavailable: {error}
          </p>
        )}
      </div>
    </section>
  )
}
