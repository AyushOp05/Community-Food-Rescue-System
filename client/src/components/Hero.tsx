import { ArrowRight, CircleAlert, ClipboardList, MapPin, Sparkles, Truck, Utensils } from 'lucide-react'
import { useCountUp } from '../hooks/useCountUp'
import type { Stats } from '../types'
import { formatNumber } from '../utils'

function BigStat({ value, loaded }: { value: number; loaded: boolean }) {
  const shown = useCountUp(value)
  return <>{loaded ? formatNumber(shown) : '-'}</>
}

export default function Hero({ stats, error }: { stats: Stats | null; error: string | null }) {
  const loaded = stats !== null
  const activeCount = (stats?.pending ?? 0) + (stats?.inProgress ?? 0)
  const rate = stats?.resolutionRate ?? 0

  return (
    <section id="top" className="relative overflow-hidden bg-white">
      {/* Upper dark violet-indigo backdrop with glowing neon wave */}
      <div className="relative bg-gradient-to-br from-[#0b0829] via-[#261057] to-[#4c136f] pb-28 pt-10 text-white sm:pb-36 sm:pt-14">
        {/* Ambient radial glows */}
        <div
          aria-hidden
          className="pointer-events-none absolute -left-24 -top-24 h-80 w-80 rounded-full bg-fuchsia-600/25 blur-3xl"
        />
        <div
          aria-hidden
          className="pointer-events-none absolute -right-20 top-10 h-80 w-80 rounded-full bg-cyan-400/20 blur-3xl"
        />

        {/* Sweeping neon cyan-to-magenta SVG wave */}
        <svg
          aria-hidden
          viewBox="0 0 1440 320"
          preserveAspectRatio="none"
          className="pointer-events-none absolute inset-x-0 bottom-10 h-56 w-full opacity-85 sm:h-72"
        >
          <defs>
            <linearGradient id="neonWave1" x1="0%" y1="50%" x2="100%" y2="50%">
              <stop offset="0%" stopColor="#ec4899" />
              <stop offset="45%" stopColor="#22d3ee" />
              <stop offset="100%" stopColor="#a855f7" />
            </linearGradient>
            <linearGradient id="neonWave2" x1="0%" y1="50%" x2="100%" y2="50%">
              <stop offset="0%" stopColor="#38bdf8" stopOpacity="0.6" />
              <stop offset="50%" stopColor="#e879f9" stopOpacity="0.7" />
              <stop offset="100%" stopColor="#22d3ee" stopOpacity="0.5" />
            </linearGradient>
          </defs>
          <path
            fill="none"
            stroke="url(#neonWave1)"
            strokeWidth="3.5"
            d="M0,190 C240,90 460,290 740,210 C1020,130 1220,40 1440,120"
          />
          <path
            fill="none"
            stroke="url(#neonWave2)"
            strokeWidth="2"
            d="M0,210 C260,115 480,305 760,220 C1040,135 1230,65 1440,145"
          />
          <path
            fill="none"
            stroke="url(#neonWave2)"
            strokeWidth="1.2"
            d="M0,170 C220,75 440,270 720,195 C1000,120 1210,25 1440,100"
          />
        </svg>

        <div className="relative mx-auto max-w-6xl px-4 sm:px-6">
          {/* Top Bento Row: Large Dark Hero Card + Vibrant Gradient Stats Card */}
          <div className="grid gap-6 lg:grid-cols-[1.45fr_1fr]">
            {/* Left Dark Bento Card */}
            <div className="relative overflow-hidden rounded-3xl border border-white/15 bg-[#070624]/85 p-7 shadow-[0_20px_60px_rgba(7,6,36,0.65)] backdrop-blur-md sm:p-10">
              <div className="inline-flex items-center gap-2 rounded-full border border-cyan-400/30 bg-cyan-400/10 px-3 py-1 text-xs font-semibold uppercase tracking-wider text-cyan-200">
                <Sparkles className="h-3.5 w-3.5" aria-hidden />
                Community Food Rescue
              </div>

              <h1 className="mt-5 text-3xl font-extrabold leading-tight tracking-tight text-white sm:text-5xl">
                Good food belongs on a plate,{' '}
                <span className="bg-gradient-to-r from-cyan-300 via-sky-300 to-fuchsia-300 bg-clip-text text-transparent">
                  not in a landfill.
                </span>
              </h1>

              <p className="mt-4 max-w-xl text-base text-indigo-100/85 sm:text-lg">
                Connect surplus meals from hostels, restaurants, and events directly with nearby
                volunteers, shelters, and eating places in real time.
              </p>

              <div className="mt-7 flex flex-wrap items-center gap-3">
                <a
                  href="#report"
                  className="inline-flex items-center gap-2 rounded-full bg-white px-6 py-3 text-sm font-bold text-[#0e0a36] shadow-[0_0_24px_rgba(255,255,255,0.3)] transition hover:bg-cyan-100"
                >
                  Submit Surplus Food
                  <ArrowRight className="h-4 w-4" aria-hidden />
                </a>
                <a
                  href="#map"
                  className="inline-flex items-center gap-2 rounded-full border border-white/25 bg-white/10 px-5 py-3 text-sm font-semibold text-white transition hover:bg-white/20"
                >
                  <MapPin className="h-4 w-4 text-cyan-300" aria-hidden />
                  Open Live Map
                </a>
              </div>
            </div>

            {/* Right Pink-Purple-Blue Gradient Card */}
            <div className="flex flex-col justify-between rounded-3xl bg-gradient-to-br from-rose-400 via-fuchsia-500 to-indigo-600 p-7 text-white shadow-[0_20px_50px_rgba(168,85,247,0.38)] sm:p-8">
              <div className="flex items-center justify-between">
                <span className="rounded-full bg-white/20 px-3 py-1 text-xs font-bold uppercase tracking-wider backdrop-blur-xs">
                  Live Impact
                </span>
                <Utensils className="h-6 w-6 text-white/90" aria-hidden />
              </div>

              <div className="my-6 rounded-2xl border border-white/30 bg-white/10 p-5 backdrop-blur-xs">
                <p className="text-xs font-semibold uppercase tracking-wider text-white/85">
                  Meals Rescued
                </p>
                <p className="mt-1 text-4xl font-extrabold tabular-nums sm:text-5xl">
                  <BigStat value={stats?.mealsRescued ?? 0} loaded={loaded} />
                </p>
                <p className="mt-2 text-xs text-white/85">
                  {loaded
                    ? `${stats.kgFoodSaved} kg food saved · ${stats.co2AvoidedKg} kg CO₂e avoided`
                    : 'Connecting to live rescue feed...'}
                </p>
              </div>

              <div>
                <div className="mb-1.5 flex justify-between text-xs font-semibold">
                  <span>Rescue Completion Rate</span>
                  <span>{loaded ? `${rate}%` : '-'}</span>
                </div>
                <div className="h-2 overflow-hidden rounded-full bg-white/25">
                  <div
                    className="h-full rounded-full bg-white transition-all duration-700"
                    style={{ width: `${Math.min(100, Math.max(0, rate))}%` }}
                  />
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Lower Overlapping Bento Row on Crisp White Canvas */}
      <div className="relative z-10 mx-auto -mt-20 max-w-6xl px-4 pb-14 sm:-mt-24 sm:px-6">
        <div className="grid gap-6 md:grid-cols-3">
          {/* Card 1: Dark Neon Ring Card */}
          <div className="relative flex items-center justify-between overflow-hidden rounded-3xl bg-[#090726] p-6 text-white shadow-xl">
            <div className="relative z-10">
              <p className="text-xs font-semibold uppercase tracking-wider text-cyan-300">
                Active Pickups
              </p>
              <p className="mt-2 text-4xl font-extrabold tabular-nums">
                <BigStat value={activeCount} loaded={loaded} />
              </p>
              <p className="mt-1 text-xs text-indigo-200/80">Ready for volunteer dispatch</p>
            </div>
            <div
              aria-hidden
              className="grid h-20 w-20 place-items-center rounded-full border-4 border-fuchsia-500/80 shadow-[0_0_24px_rgba(236,72,153,0.7)]"
            >
              <div className="grid h-12 w-12 place-items-center rounded-full border-2 border-cyan-400">
                <ClipboardList className="h-5 w-5 text-cyan-300" />
              </div>
            </div>
          </div>

          {/* Card 2: Crisp White Action Card with Blue-Indigo Pill Button */}
          <div className="flex flex-col justify-between rounded-3xl border border-slate-200/90 bg-white p-6 shadow-xl">
            <div>
              <p className="text-xs font-bold uppercase tracking-wider text-indigo-600">
                Live Dispatch
              </p>
              <h2 className="mt-1 text-lg font-bold text-slate-900">
                Claim &amp; Track Deliveries
              </h2>
              <p className="mt-1 text-sm text-slate-600">
                View pickup pins, shelter hours, and turn-by-turn routes.
              </p>
            </div>
            <a
              href="#dashboard"
              className="mt-5 inline-flex w-full items-center justify-center gap-2 rounded-full bg-gradient-to-r from-blue-600 to-indigo-600 px-5 py-2.5 text-sm font-bold text-white shadow-[0_8px_20px_rgba(79,70,229,0.35)] transition hover:from-blue-700 hover:to-indigo-700"
            >
              Explore Dashboard
              <ArrowRight className="h-4 w-4" aria-hidden />
            </a>
          </div>

          {/* Card 3: Dark Neon Cyan Accent Card */}
          <div className="relative flex items-center justify-between overflow-hidden rounded-3xl bg-[#090726] p-6 text-white shadow-xl">
            <div className="relative z-10">
              <p className="text-xs font-semibold uppercase tracking-wider text-fuchsia-300">
                Rescues Completed
              </p>
              <p className="mt-2 text-4xl font-extrabold tabular-nums">
                <BigStat value={stats?.resolvedIssues ?? 0} loaded={loaded} />
              </p>
              <p className="mt-1 text-xs text-indigo-200/80">
                Impact score: <BigStat value={stats?.communityImpactScore ?? 0} loaded={loaded} />
              </p>
            </div>
            <div
              aria-hidden
              className="grid h-20 w-20 rotate-12 place-items-center rounded-2xl border-4 border-cyan-400/80 shadow-[0_0_24px_rgba(34,211,238,0.65)]"
            >
              <Truck className="-rotate-12 h-7 w-7 text-cyan-300" />
            </div>
          </div>
        </div>

        {error && (
          <p
            role="alert"
            className="mt-4 flex items-center gap-2 text-sm font-medium text-rose-700"
          >
            <CircleAlert className="h-4 w-4 shrink-0" aria-hidden />
            Live stats are unavailable: {error}
          </p>
        )}
      </div>
    </section>
  )
}
