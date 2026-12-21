import { useEffect, useState } from 'react'
import type { ReactNode } from 'react'
import { Award, Cloud, Download, Flame, Gauge, Scale, Soup, Users } from 'lucide-react'
import { getLeaderboard } from '../api'
import { useAuth } from '../hooks/useAuth'
import { useCountUp } from '../hooks/useCountUp'
import type { LeaderboardEntry, Stats } from '../types'
import { formatNumber } from '../utils'
import { ProgressBar, Section } from './ui'

function Metric({
  icon,
  value,
  suffix,
  label,
  note,
  loaded,
}: {
  icon: ReactNode
  value: number
  suffix?: string
  label: string
  note?: string
  loaded: boolean
}) {
  const shown = useCountUp(value)
  return (
    <div className="rounded-3xl border border-white/10 bg-white/5 p-5 backdrop-blur-xs transition hover:border-cyan-400/30">
      <div className="text-cyan-300">{icon}</div>
      <p className="mt-3 text-4xl font-extrabold tabular-nums text-white">
        {loaded ? formatNumber(shown) : '-'}
        {loaded && suffix && <span className="ml-1 text-xl font-bold text-indigo-200">{suffix}</span>}
      </p>
      <p className="mt-1 font-medium text-indigo-50">{label}</p>
      {note && <p className="mt-1 text-xs text-indigo-200/75">{note}</p>}
    </div>
  )
}

// Official UN SDG colours. `fg` is chosen per tile for readable contrast.
const SDGS = [
  { n: 2, name: 'Zero Hunger', bg: '#DDA63A', fg: '#1c1917', why: 'Moves safe surplus food to people who need meals.' },
  { n: 11, name: 'Sustainable Cities & Communities', bg: '#F99D26', fg: '#1c1917', why: 'Builds neighbourhood networks of donors and volunteers.' },
  { n: 12, name: 'Responsible Consumption & Production', bg: '#BF8B2E', fg: '#1c1917', why: 'Cuts food waste at the retail and household level.' },
  { n: 13, name: 'Climate Action', bg: '#3F7E44', fg: '#ffffff', why: 'Wasted food creates avoidable greenhouse-gas emissions.' },
  { n: 17, name: 'Partnerships for the Goals', bg: '#19486A', fg: '#ffffff', why: 'Links businesses, NGOs, volunteers and citizens.' },
]

const TARGETS = [
  { label: 'Listings claimed within 60 minutes', value: 80 },
  { label: 'Share of listings reaching "Delivered"', value: 90 },
  { label: 'Donor satisfaction', value: 95 },
]

export default function Impact({ stats }: { stats: Stats | null }) {
  const { user } = useAuth()
  const [leaders, setLeaders] = useState<LeaderboardEntry[]>([])
  const loaded = stats !== null
  const categories = Object.entries(stats?.byCategory ?? {}).filter(([, n]) => n > 0)
  const maxCat = Math.max(1, ...categories.map(([, n]) => n))

  useEffect(() => {
    getLeaderboard().then(setLeaders).catch(() => {})
  }, [stats])

  function downloadCertificate() {
    const recipient = user?.name || leaders[0]?.name || 'Community Volunteer'
    const meals = stats?.mealsRescued ?? 0
    const html = `<!doctype html><html><body style="font-family:sans-serif;padding:48px;text-align:center;border:8px solid #4f46e5;margin:24px;">
      <h1 style="color:#312e81;margin-bottom:8px;">Certificate of Food Rescue Impact</h1>
      <p style="color:#475569;">Presented to</p>
      <h2 style="font-size:32px;color:#0f172a;margin:12px 0;">${recipient}</h2>
      <p style="color:#334155;max-width:520px;margin:0 auto 24px;">For active contribution to the Community Food Rescue System, helping rescue <strong>${meals}</strong> meals and reduce avoidable food waste.</p>
      <p style="color:#64748b;font-size:12px;">Issued on ${new Date().toLocaleDateString()}</p>
    </body></html>`
    const blob = new Blob([html], { type: 'text/html' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `food-rescue-certificate-${recipient.toLowerCase().replace(/\s+/g, '-')}.html`
    a.click()
    URL.revokeObjectURL(url)
  }

  return (
    <Section
      id="impact"
      eyebrow="Impact & metrics"
      title="Measuring what the community achieves"
      intro="These numbers are calculated live by the API from every listing on the dashboard."
      tone="dark"
    >
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <Metric icon={<Users className="h-6 w-6" aria-hidden />} value={stats?.beneficiariesCount ?? 0} label="People-meals delivered" note="Beneficiaries: servings in delivered listings" loaded={loaded} />
        <Metric icon={<Scale className="h-6 w-6" aria-hidden />} value={stats?.kgFoodSaved ?? 0} suffix="kg" label="Food kept out of waste" note="Estimate: ~0.4 kg per serving" loaded={loaded} />
        <Metric icon={<Cloud className="h-6 w-6" aria-hidden />} value={stats?.co2AvoidedKg ?? 0} suffix="kg" label="CO2e emissions avoided" note="Rough estimate: ~2.5 kg CO2e per kg of food" loaded={loaded} />
        <Metric icon={<Gauge className="h-6 w-6" aria-hidden />} value={stats?.communityImpactScore ?? 0} label="Community impact score" note="10 per delivery, 5 per active pickup, +2 per supporter" loaded={loaded} />
      </div>

      <div className="mt-10 grid gap-8 lg:grid-cols-2">
        <div className="rounded-3xl border border-white/10 bg-white/5 p-6 backdrop-blur-xs">
          <h3 className="flex items-center gap-2 text-lg font-bold text-white">
            <Soup className="h-5 w-5 text-cyan-300" aria-hidden />
            Live pipeline
          </h3>
          <div className="mt-5 space-y-4">
            <ProgressBar dark label="Resolution rate (delivered / all listings)" value={stats?.resolutionRate ?? 0} color="bg-cyan-400" />
            {categories.map(([name, count]) => (
              <ProgressBar
                dark
                key={name}
                label={`${name} (${count})`}
                value={Math.round((count / maxCat) * 100)}
                color="bg-fuchsia-400"
              />
            ))}
          </div>
          {stats && (
            <p className="mt-5 text-sm text-indigo-100/85">
              {stats.pending} available, {stats.inProgress} in progress, {stats.resolvedIssues} delivered.
              Average feedback rating: {stats.feedbackCount ? `${stats.averageRating} / 5` : 'no ratings yet'}.
            </p>
          )}
        </div>

        <div className="rounded-3xl border border-white/10 bg-white/5 p-6 backdrop-blur-xs">
          <h3 className="text-lg font-bold text-white">Project targets</h3>
          <p className="mt-1 text-sm text-indigo-200/80">
            Design goals we are aiming for. These are targets, not measured results.
          </p>
          <div className="mt-5 space-y-4">
            {TARGETS.map((t) => (
              <ProgressBar dark key={t.label} label={t.label} value={t.value} color="bg-indigo-400" />
            ))}
          </div>
        </div>
      </div>

      {leaders.length > 0 && (
        <div className="mt-10 rounded-3xl border border-white/10 bg-white/5 p-6 backdrop-blur-xs">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div>
              <h3 className="flex items-center gap-2 text-lg font-bold text-white">
                <Award className="h-5 w-5 text-cyan-300" aria-hidden />
                Volunteer Leaderboard &amp; Certificates
              </h3>
              <p className="mt-1 text-sm text-indigo-200/80">
                Top community rescuers by meals delivered and active streaks.
              </p>
            </div>
            <button
              type="button"
              onClick={downloadCertificate}
              className="inline-flex items-center gap-2 rounded-full bg-white px-4 py-2 text-xs font-bold text-[#0e0a36] shadow hover:bg-cyan-100"
            >
              <Download className="h-4 w-4 text-indigo-700" aria-hidden />
              Download Impact Certificate
            </button>
          </div>
          <ul className="mt-5 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {leaders.map((l, idx) => (
              <li
                key={l.name}
                className="flex items-center justify-between rounded-2xl border border-white/10 bg-white/5 px-4 py-3"
              >
                <div>
                  <p className="font-bold text-white">
                    #{idx + 1} {l.name}
                  </p>
                  <p className="text-xs text-indigo-200/80">
                    {l.meals} meals · {l.rescues} rescue{l.rescues === 1 ? '' : 's'}
                  </p>
                </div>
                <span className="inline-flex items-center gap-1 rounded-full bg-fuchsia-500/20 px-2.5 py-1 text-xs font-semibold text-fuchsia-200">
                  <Flame className="h-3.5 w-3.5" aria-hidden />
                  {l.streakDays}d streak
                </span>
              </li>
            ))}
          </ul>
        </div>
      )}

      <h3 className="mt-14 text-xl font-bold text-white">UN Sustainable Development Goals</h3>
      <ul className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
        {SDGS.map((g) => (
          <li key={g.n} className="overflow-hidden rounded-2xl bg-white text-stone-900">
            <div className="flex items-center gap-3 px-4 py-3" style={{ background: g.bg, color: g.fg }}>
              <span className="text-3xl font-extrabold leading-none">{g.n}</span>
              <span className="text-sm font-bold leading-tight">{g.name}</span>
            </div>
            <p className="p-4 text-sm text-stone-700">{g.why}</p>
          </li>
        ))}
      </ul>
    </Section>
  )
}
