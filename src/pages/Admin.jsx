import { Lock, Shield } from 'lucide-react'
import { useCallback, useEffect, useMemo, useState } from 'react'
import StatCard from '../components/StatCard'
import LoadingSpinner from '../components/LoadingSpinner'
import ErrorBanner from '../components/ErrorBanner'
import { ADMIN_PASS, REPORT_STATES, statusMeta } from '../lib/constants'
import { getStats, listReports, updateReport } from '../lib/data'

export default function Admin() {
  const [authed, setAuthed] = useState(
    () => sessionStorage.getItem('accessmap_admin') === '1'
  )
  const [pass, setPass] = useState('')
  const [gateError, setGateError] = useState('')
  const [reports, setReports] = useState([])
  const [stats, setStats] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [stateFilter, setStateFilter] = useState('all')
  const [busyId, setBusyId] = useState('')

  const refresh = useCallback(async () => {
    setLoading(true)
    setError('')
    try {
      const [all, s] = await Promise.all([listReports(), getStats()])
      setReports(all.filter((r) => !r.is_sample))
      setStats(s)
    } catch (err) {
      setError(err.message || 'Failed to load admin data')
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    if (!authed) {
      setLoading(false)
      return
    }
    refresh()
  }, [authed, refresh])

  const filtered = useMemo(() => {
    if (stateFilter === 'all') return reports
    return reports.filter((r) => r.report_state === stateFilter)
  }, [reports, stateFilter])

  function login(e) {
    e.preventDefault()
    if (pass === ADMIN_PASS) {
      sessionStorage.setItem('accessmap_admin', '1')
      setAuthed(true)
      setGateError('')
      setPass('')
    } else {
      setGateError('Incorrect passcode.')
    }
  }

  function logout() {
    sessionStorage.removeItem('accessmap_admin')
    setAuthed(false)
  }

  async function setState(id, report_state) {
    setBusyId(id)
    setError('')
    try {
      await updateReport(id, { report_state })
      await refresh()
    } catch (err) {
      setError(err.message || 'Update failed')
    } finally {
      setBusyId('')
    }
  }

  if (!authed) {
    return (
      <div className="mx-auto flex max-w-md flex-col px-4 py-16 sm:px-6">
        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
          <div className="mb-4 flex items-center gap-3">
            <span className="rounded-xl bg-indigo-50 p-2 text-indigo-700">
              <Lock className="h-5 w-5" aria-hidden="true" />
            </span>
            <div>
              <h1 className="text-xl font-bold text-slate-900">Admin</h1>
              <p className="text-xs text-amber-700">
                Demo-only client-side passcode — not secure for production.
              </p>
            </div>
          </div>
          <form onSubmit={login} className="space-y-3">
            <label className="block text-sm">
              <span className="font-medium text-slate-700">Passcode</span>
              <input
                type="password"
                value={pass}
                onChange={(e) => setPass(e.target.value)}
                className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2"
                autoComplete="current-password"
                aria-describedby="admin-demo-note"
              />
            </label>
            <p id="admin-demo-note" className="text-xs text-slate-500">
              Default: admin123 (override with VITE_ADMIN_PASS).
            </p>
            {gateError && (
              <p className="text-sm text-red-600" role="alert">
                {gateError}
              </p>
            )}
            <button
              type="submit"
              className="w-full rounded-xl bg-indigo-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-indigo-700"
            >
              Enter admin
            </button>
          </form>
        </div>
      </div>
    )
  }

  return (
    <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6">
      <div className="mb-6 flex flex-wrap items-start justify-between gap-3">
        <div>
          <h1 className="flex items-center gap-2 text-2xl font-bold text-slate-900">
            <Shield className="h-6 w-6 text-indigo-600" aria-hidden="true" />
            Admin
          </h1>
          <p className="mt-1 text-sm text-slate-600">
            Review citizen reports. Sample data is excluded from this table.
          </p>
        </div>
        <button
          type="button"
          onClick={logout}
          className="rounded-xl border border-slate-300 px-3 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50"
        >
          Log out
        </button>
      </div>

      <ErrorBanner message={error} onClose={() => setError('')} />

      {loading || !stats ? (
        <LoadingSpinner label="Loading admin data…" />
      ) : (
        <>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <StatCard label="Total" value={stats?.total ?? 0} tone="indigo" />
            <StatCard label="Pending" value={stats?.pending ?? 0} tone="amber" />
            <StatCard label="Verified" value={stats?.verified ?? 0} tone="slate" />
            <StatCard label="Resolved" value={stats?.resolved ?? 0} tone="green" />
          </div>

          <div className="mt-6 flex flex-wrap items-center gap-3">
            <label className="text-sm font-medium text-slate-700">
              State filter
              <select
                value={stateFilter}
                onChange={(e) => setStateFilter(e.target.value)}
                className="ml-2 rounded-xl border border-slate-300 px-3 py-2"
              >
                <option value="all">All</option>
                {REPORT_STATES.map((s) => (
                  <option key={s.value} value={s.value}>
                    {s.label}
                  </option>
                ))}
              </select>
            </label>
            <button
              type="button"
              onClick={refresh}
              className="rounded-xl border border-slate-300 px-3 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50"
            >
              Refresh
            </button>
          </div>

          <div className="mt-4 overflow-x-auto rounded-2xl border border-slate-200 bg-white shadow-sm">
            {filtered.length === 0 ? (
              <p className="px-4 py-12 text-center text-sm text-slate-500">
                No citizen reports in this filter.
              </p>
            ) : (
              <table className="min-w-full text-left text-sm">
                <thead className="border-b border-slate-200 bg-slate-50 text-xs uppercase tracking-wide text-slate-500">
                  <tr>
                    <th className="px-4 py-3 font-semibold">Category</th>
                    <th className="px-4 py-3 font-semibold">Status</th>
                    <th className="px-4 py-3 font-semibold">State</th>
                    <th className="px-4 py-3 font-semibold">Description</th>
                    <th className="px-4 py-3 font-semibold">Created</th>
                    <th className="px-4 py-3 font-semibold">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {filtered.map((r) => {
                    const meta = statusMeta(r.status)
                    const busy = busyId === r.id
                    return (
                      <tr key={r.id} className="border-b border-slate-100 align-top">
                        <td className="px-4 py-3 capitalize font-medium text-slate-900">
                          {r.category}
                        </td>
                        <td className="px-4 py-3">
                          <span
                            className="rounded-full px-2 py-0.5 text-xs font-semibold"
                            style={{ backgroundColor: meta.bg, color: meta.color }}
                          >
                            {meta.label}
                          </span>
                        </td>
                        <td className="px-4 py-3 capitalize text-slate-700">
                          {r.report_state}
                        </td>
                        <td className="max-w-xs px-4 py-3 text-slate-600">
                          {r.description}
                        </td>
                        <td className="whitespace-nowrap px-4 py-3 text-slate-500">
                          {new Date(r.created_at).toLocaleString()}
                        </td>
                        <td className="px-4 py-3">
                          <div className="flex flex-wrap gap-1.5">
                            <button
                              type="button"
                              disabled={busy || r.report_state === 'verified'}
                              onClick={() => setState(r.id, 'verified')}
                              className="rounded-lg bg-slate-800 px-2.5 py-1 text-xs font-medium text-white hover:bg-slate-700 disabled:opacity-40"
                            >
                              Verify
                            </button>
                            <button
                              type="button"
                              disabled={busy || r.report_state === 'resolved'}
                              onClick={() => setState(r.id, 'resolved')}
                              className="rounded-lg bg-emerald-700 px-2.5 py-1 text-xs font-medium text-white hover:bg-emerald-600 disabled:opacity-40"
                            >
                              Resolve
                            </button>
                            <button
                              type="button"
                              disabled={busy || r.report_state === 'pending'}
                              onClick={() => setState(r.id, 'pending')}
                              className="rounded-lg border border-slate-300 px-2.5 py-1 text-xs font-medium text-slate-700 hover:bg-slate-50 disabled:opacity-40"
                            >
                              Reopen
                            </button>
                          </div>
                        </td>
                      </tr>
                    )
                  })}
                </tbody>
              </table>
            )}
          </div>
        </>
      )}
    </div>
  )
}
