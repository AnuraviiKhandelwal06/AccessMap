import { useEffect, useMemo, useState } from 'react'
import {
  Bar,
  BarChart,
  CartesianGrid,
  Legend,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts'
import ReportCard from '../components/ReportCard'
import LoadingSpinner from '../components/LoadingSpinner'
import ErrorBanner from '../components/ErrorBanner'
import { getStats, listReports } from '../lib/data'

export default function Dashboard() {
  const [reports, setReports] = useState([])
  const [stats, setStats] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    let alive = true
    ;(async () => {
      try {
        const [all, s] = await Promise.all([listReports(), getStats()])
        if (!alive) return
        setReports(all.filter((r) => !r.is_sample).slice(0, 12))
        setStats(s)
      } catch (err) {
        if (alive) setError(err.message || 'Failed to load dashboard')
      } finally {
        if (alive) setLoading(false)
      }
    })()
    return () => {
      alive = false
    }
  }, [])

  const chartData = useMemo(() => {
    if (!stats) return []
    const categories = Object.entries(stats.byCategory).map(([name, count]) => ({
      name: name.replace('wheelchair ', 'WC ').slice(0, 18),
      category: count,
      status: 0,
    }))
    const statusEntries = Object.entries(stats.byStatus)
    return categories.map((row, i) => ({
      ...row,
      statusLabel: statusEntries[i]?.[0] || '',
      status: statusEntries[i]?.[1] ?? 0,
    }))
  }, [stats])

  const statusChart = useMemo(() => {
    if (!stats) return []
    return Object.entries(stats.byStatus).map(([name, count]) => ({
      name: name.length > 16 ? `${name.slice(0, 14)}…` : name,
      count,
    }))
  }, [stats])

  return (
    <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6">
      <h1 className="text-2xl font-bold text-slate-900">User Dashboard</h1>
      <p className="mt-1 text-sm text-slate-600">
        Latest citizen reports and a quick breakdown by category and status.
      </p>

      <ErrorBanner message={error} onClose={() => setError('')} />

      {loading ? (
        <LoadingSpinner label="Loading dashboard…" />
      ) : (
        <>
          <section className="mt-6 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
            <h2 className="text-base font-semibold text-slate-900">
              Reports by category & status
            </h2>
            {stats?.total === 0 ? (
              <p className="mt-6 text-center text-sm text-slate-500">
                No citizen reports yet. Submit one from Report Issue.
              </p>
            ) : (
              <div className="mt-4 grid gap-6 lg:grid-cols-2">
                <div className="h-64" aria-label="Bar chart of reports by category">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={chartData} margin={{ top: 8, right: 8, left: 0, bottom: 48 }}>
                      <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                      <XAxis
                        dataKey="name"
                        tick={{ fontSize: 10, fill: '#64748b' }}
                        interval={0}
                        angle={-25}
                        textAnchor="end"
                        height={60}
                      />
                      <YAxis allowDecimals={false} tick={{ fontSize: 11, fill: '#64748b' }} />
                      <Tooltip />
                      <Legend />
                      <Bar dataKey="category" name="By category" fill="#4f46e5" radius={[6, 6, 0, 0]} />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
                <div className="h-64" aria-label="Bar chart of reports by status">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={statusChart} margin={{ top: 8, right: 8, left: 0, bottom: 24 }}>
                      <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                      <XAxis dataKey="name" tick={{ fontSize: 11, fill: '#64748b' }} />
                      <YAxis allowDecimals={false} tick={{ fontSize: 11, fill: '#64748b' }} />
                      <Tooltip />
                      <Bar dataKey="count" name="By status" fill="#0f766e" radius={[6, 6, 0, 0]} />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              </div>
            )}
          </section>

          <section className="mt-8">
            <h2 className="text-base font-semibold text-slate-900">
              Latest citizen reports
            </h2>
            {reports.length === 0 ? (
              <div className="mt-4 rounded-2xl border border-dashed border-slate-300 bg-white py-12 text-center text-sm text-slate-500">
                No citizen reports yet.
              </div>
            ) : (
              <div className="mt-4 grid gap-4 md:grid-cols-2">
                {reports.map((r) => (
                  <ReportCard key={r.id} report={r} />
                ))}
              </div>
            )}
          </section>
        </>
      )}
    </div>
  )
}
