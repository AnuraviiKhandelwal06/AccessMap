import { useEffect } from 'react'
import {
  CircleMarker,
  MapContainer,
  Marker,
  Popup,
  TileLayer,
  useMap,
  useMapEvents,
} from 'react-leaflet'
import L from 'leaflet'
import { statusColor, statusMeta } from '../lib/constants'

const pinIcon = L.divIcon({
  className: '',
  html: `<div style="width:18px;height:18px;border-radius:50% 50% 50% 0;background:#4f46e5;border:2px solid #fff;transform:rotate(-45deg);box-shadow:0 2px 6px rgba(15,23,42,.35)"></div>`,
  iconSize: [18, 18],
  iconAnchor: [9, 18],
})

function FlyTo({ center, zoom }) {
  const map = useMap()
  useEffect(() => {
    if (!center) return
    map.flyTo(center, zoom ?? map.getZoom(), { duration: 0.6 })
  }, [center, zoom, map])
  return null
}

function ClickHandler({ onClick }) {
  useMapEvents({
    click(e) {
      onClick?.(e.latlng)
    },
  })
  return null
}

export default function MapView({
  center,
  zoom = 13,
  reports = [],
  height = '420px',
  onMapClick,
  selectedPosition,
  flyTo,
  className = '',
}) {
  return (
    <div
      className={`overflow-hidden rounded-2xl border border-slate-200 shadow-sm ${className}`}
      style={{ height }}
    >
      <MapContainer
        center={center}
        zoom={zoom}
        scrollWheelZoom
        style={{ height: '100%', width: '100%' }}
        aria-label="Accessibility map"
      >
        <TileLayer
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        />
        {flyTo && <FlyTo center={flyTo} zoom={zoom} />}
        {onMapClick && <ClickHandler onClick={onMapClick} />}
        {selectedPosition && (
          <Marker
            position={[selectedPosition.lat, selectedPosition.lng]}
            icon={pinIcon}
          />
        )}
        {reports.map((report) => {
          const meta = statusMeta(report.status)
          return (
            <CircleMarker
              key={report.id}
              center={[report.lat, report.lng]}
              radius={10}
              pathOptions={{
                color: '#ffffff',
                weight: 2,
                fillColor: statusColor(report.status),
                fillOpacity: 0.9,
              }}
            >
              <Popup>
                <div className="space-y-2 text-sm">
                  <div className="flex flex-wrap items-center gap-1.5">
                    <strong className="capitalize">{report.category}</strong>
                    <span
                      className="rounded-full px-1.5 py-0.5 text-[10px] font-semibold uppercase tracking-wide"
                      style={{
                        background: report.is_sample ? '#e2e8f0' : '#e0e7ff',
                        color: report.is_sample ? '#475569' : '#3730a3',
                      }}
                    >
                      {report.is_sample ? 'Sample' : 'Citizen'}
                    </span>
                  </div>
                  <p
                    className="font-medium"
                    style={{ color: meta.color }}
                  >
                    {meta.label}
                  </p>
                  <p className="text-slate-600">{report.description}</p>
                  <p className="text-xs capitalize text-slate-500">
                    State: {report.report_state}
                  </p>
                  {report.image_url && (
                    <img
                      src={report.image_url}
                      alt=""
                      className="mt-1 max-h-28 w-full rounded-lg object-cover"
                    />
                  )}
                </div>
              </Popup>
            </CircleMarker>
          )
        })}
      </MapContainer>
    </div>
  )
}
