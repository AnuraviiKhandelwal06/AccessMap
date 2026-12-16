import { useEffect, useMemo, useState } from 'react'
import MapView from '../components/MapView'
import LoadingSpinner from '../components/LoadingSpinner'
import ErrorBanner from '../components/ErrorBanner'
import {
  ACCESSIBILITY_STATUSES,
  CATEGORIES,
  MAP_CENTER,
} from '../lib/constants'
import { listReports } from '../lib/data'

export default function ExploreMap() {
  const [reports, setReports] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [category, setCategory] = useState('all')
  const [status, setStatus] = useState('all')
  const [showSamples, setShowSamples] = useState(true)

  useEffect(() => {
    let alive = true
    ;(async () => {
      try {
        const data = await listReports()
        if (alive) setReports(data)
      } catch (err) {
        if (alive) setError(err.message || 'Failed to load reports')
      } finally {
        if (alive) setLoading(false)
      }
    })()
    return () => {
      alive = false
    }
  }, [])

  const filtered = useMemo(() => {
    return reports.filter((r) => {
      if (!showSamples && r.is_sample) return false
      if (category !== 'all' && r.category !== category) return false
      if (status !== 'all' && r.status !== status) return false
      return true
    })
  }, [reports, category, status, showSamples])

  return (
    <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6">
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-slate-900">Explore Map</h1>
        <p className="mt-1 text-sm text-slate-600">
          Color-coded accessibility barriers across the city.
        </p>
      </div>

      <ErrorBanner message={error} onClose={() => setError('')} />

      <div className="mb-4 flex flex-col gap-3 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm lg:flex-row lg:flex-wrap lg:items-end">
        <label className="flex min-w-[180px] flex-1 flex-col gap-1 text-sm">
          <span className="font-medium text-slate-700">Category</span>
          <select
            value={category}
            onChange={(e) => setCategory(e.target.value)}
            className="rounded-xl border border-slate-300 bg-white px-3 py-2 text-slate-900"
          >
            <option value="all">All categories</option>
            {CATEGORIES.map((c) => (
              <option key={c} value={c}>
                {c}
              </option>
            ))}
          </select>
        </label>

        <label className="flex min-w-[180px] flex-1 flex-col gap-1 text-sm">
          <span className="font-medium text-slate-700">Accessibility status</span>
          <select
            value={status}
            onChange={(e) => setStatus(e.target.value)}
            className="rounded-xl border border-slate-300 bg-white px-3 py-2 text-slate-900"
          >
            <option value="all">All statuses</option>
            {ACCESSIBILITY_STATUSES.map((s) => (
              <option key={s.value} value={s.value}>
                {s.label}
              </option>
            ))}
          </select>
        </label>

        <label className="flex items-center gap-2 pb-2 text-sm font-medium text-slate-700">
          <input
            type="checkbox"
            checked={showSamples}
            onChange={(e) => setShowSamples(e.target.checked)}
            className="h-4 w-4 rounded border-slate-300 text-indigo-600"
          />
          Show sample data
        </label>

        <p className="pb-2 text-sm text-slate-500 lg:ml-auto">
          Showing{' '}
          <span className="font-semibold text-slate-800">{filtered.length}</span>{' '}
          report{filtered.length === 1 ? '' : 's'}
        </p>
      </div>

      <div className="mb-4 flex flex-wrap gap-3" aria-label="Map legend">
        {ACCESSIBILITY_STATUSES.map((s) => (
          <div key={s.value} className="flex items-center gap-2 text-sm text-slate-700">
            <span
              className="inline-block h-3.5 w-3.5 rounded-full border-2 border-white shadow"
              style={{ backgroundColor: s.color }}
              aria-hidden="true"
            />
            {s.label}
          </div>
        ))}
        <div className="flex items-center gap-2 text-sm text-slate-700">
          <span className="rounded bg-slate-100 px-1.5 py-0.5 text-xs font-medium">
            Sample
          </span>
          Demo markers
        </div>
      </div>

      {loading ? (
        <LoadingSpinner label="Loading map data…" />
      ) : filtered.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-slate-300 bg-white py-16 text-center text-slate-500">
          No reports match these filters.
        </div>
      ) : (
        <MapView
          center={[MAP_CENTER.lat, MAP_CENTER.lng]}
          zoom={MAP_CENTER.zoom}
          reports={filtered}
          height="min(70vh, 640px)"
        />
      )}

      {!loading && filtered.length > 0 && (
        <p className="mt-3 text-xs text-slate-500">
          Tip: click a marker for category, status, description, and photo.
          Sample markers are labelled in the popup.
        </p>
      )}
    </div>
  )
}
