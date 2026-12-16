import {
  ArrowRight,
  CheckCircle2,
  ClipboardList,
  Map,
  MapPinned,
  ShieldCheck,
} from 'lucide-react'
import { useEffect, useState } from 'react'
import StatCard from '../components/StatCard'
import LoadingSpinner from '../components/LoadingSpinner'
import ErrorBanner from '../components/ErrorBanner'
import { getStats } from '../lib/data'

const STEPS = [
  {
    icon: ClipboardList,
    title: 'Spot an issue',
    text: 'Notice a broken footpath, missing ramp, or blocked sidewalk.',
  },
  {
    icon: MapPinned,
    title: 'Pin & report',
    text: 'Drop a pin on the map, add details and an optional photo.',
  },
  {
    icon: ShieldCheck,
    title: 'Help cities act',
    text: 'Verified reports guide planners toward more accessible streets.',
  },
]

export default function Landing({ onNavigate }) {
  const [stats, setStats] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    let alive = true
    ;(async () => {
      try {
        const data = await getStats()
        if (alive) setStats(data)
      } catch (err) {
        if (alive) setError(err.message || 'Could not load live stats')
      } finally {
        if (alive) setLoading(false)
      }
    })()
    return () => {
      alive = false
    }
  }, [])

  return (
    <div>
      <section className="relative overflow-hidden bg-gradient-to-br from-indigo-700 via-indigo-600 to-slate-900 text-white">
        <div
          className="pointer-events-none absolute inset-0 opacity-30"
          style={{
            backgroundImage:
              'radial-gradient(circle at 20% 20%, #a5b4fc 0, transparent 40%), radial-gradient(circle at 80% 0%, #818cf8 0, transparent 35%)',
          }}
          aria-hidden="true"
        />
        <div className="relative mx-auto max-w-6xl px-4 py-16 sm:px-6 sm:py-24">
          <p className="mb-3 text-sm font-semibold uppercase tracking-wider text-indigo-200">
            Crowdsourced urban accessibility
          </p>
          <h1 className="max-w-3xl text-4xl font-bold tracking-tight sm:text-5xl">
            AccessMap
          </h1>
          <p className="mt-3 max-w-2xl text-xl font-medium text-indigo-100 sm:text-2xl">
            Making Every Street Accessible
          </p>
          <p className="mt-5 max-w-2xl text-base leading-relaxed text-indigo-100/90 sm:text-lg">
            Map barriers in your neighbourhood, share photos with the community,
            and help cities prioritise ramps, clear sidewalks, and inclusive public
            spaces.
          </p>
          <div className="mt-8 flex flex-wrap gap-3">
            <button
              type="button"
              onClick={() => onNavigate('explore')}
              className="inline-flex items-center gap-2 rounded-xl bg-white px-5 py-3 text-sm font-semibold text-indigo-700 shadow-sm hover:bg-indigo-50"
            >
              <Map className="h-4 w-4" aria-hidden="true" />
              Explore the map
            </button>
            <button
              type="button"
              onClick={() => onNavigate('report')}
              className="inline-flex items-center gap-2 rounded-xl border border-white/40 bg-white/10 px-5 py-3 text-sm font-semibold text-white backdrop-blur hover:bg-white/20"
            >
              Report an issue
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-4 py-12 sm:px-6">
        <h2 className="text-lg font-semibold text-slate-900">Live community stats</h2>
        <p className="mt-1 text-sm text-slate-500">
          Citizen reports only (sample data excluded).
        </p>
        <ErrorBanner message={error} onClose={() => setError('')} />
        {loading ? (
          <LoadingSpinner label="Loading stats…" />
        ) : (
          <div className="mt-5 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <StatCard
              label="Total reports"
              value={stats?.total ?? 0}
              icon={ClipboardList}
              tone="indigo"
            />
            <StatCard
              label="Pending"
              value={stats?.pending ?? 0}
              icon={MapPinned}
              tone="amber"
            />
            <StatCard
              label="Verified"
              value={stats?.verified ?? 0}
              icon={ShieldCheck}
              tone="slate"
            />
            <StatCard
              label="Resolved"
              value={stats?.resolved ?? 0}
              icon={CheckCircle2}
              tone="green"
            />
          </div>
        )}
      </section>

      <section className="border-t border-slate-200 bg-white">
        <div className="mx-auto max-w-6xl px-4 py-14 sm:px-6">
          <h2 className="text-2xl font-bold text-slate-900">How it works</h2>
          <p className="mt-2 max-w-2xl text-slate-600">
            Three simple steps from sidewalk to civic action.
          </p>
          <ol className="mt-8 grid gap-6 md:grid-cols-3">
            {STEPS.map((step, i) => (
              <li
                key={step.title}
                className="rounded-2xl border border-slate-200 bg-slate-50 p-6"
              >
                <div className="mb-4 flex items-center gap-3">
                  <span className="flex h-8 w-8 items-center justify-center rounded-full bg-indigo-600 text-sm font-bold text-white">
                    {i + 1}
                  </span>
                  <step.icon className="h-5 w-5 text-indigo-600" aria-hidden="true" />
                </div>
                <h3 className="text-lg font-semibold text-slate-900">{step.title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-slate-600">
                  {step.text}
                </p>
              </li>
            ))}
          </ol>
        </div>
      </section>
    </div>
  )
}
