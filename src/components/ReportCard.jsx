import { MapPin } from 'lucide-react'
import { statusMeta } from '../lib/constants'

export default function ReportCard({ report }) {
  const meta = statusMeta(report.status)

  return (
    <article className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
      <div className="flex flex-wrap items-center gap-2">
        <h3 className="text-base font-semibold capitalize text-slate-900">
          {report.category}
        </h3>
        {report.is_sample && (
          <span className="rounded-full bg-slate-100 px-2 py-0.5 text-xs font-medium text-slate-600">
            Sample
          </span>
        )}
        <span
          className="rounded-full px-2 py-0.5 text-xs font-semibold capitalize"
          style={{ backgroundColor: meta.bg, color: meta.color }}
        >
          {meta.label}
        </span>
        <span className="rounded-full bg-indigo-50 px-2 py-0.5 text-xs font-medium capitalize text-indigo-700">
          {report.report_state}
        </span>
      </div>
      <p className="mt-3 text-sm leading-relaxed text-slate-600">
        {report.description}
      </p>
      {report.image_url && (
        <img
          src={report.image_url}
          alt={`Photo for ${report.category}`}
          className="mt-3 h-36 w-full rounded-xl object-cover"
        />
      )}
      <div className="mt-3 flex flex-wrap items-center gap-3 text-xs text-slate-500">
        <span className="inline-flex items-center gap-1">
          <MapPin className="h-3.5 w-3.5" aria-hidden="true" />
          {report.lat.toFixed(4)}, {report.lng.toFixed(4)}
        </span>
        <time dateTime={report.created_at}>
          {new Date(report.created_at).toLocaleString()}
        </time>
      </div>
    </article>
  )
}
