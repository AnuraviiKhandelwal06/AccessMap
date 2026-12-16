/** Default map center: Jaipur, India */
export const MAP_CENTER = {
  lat: Number(import.meta.env.VITE_MAP_CENTER_LAT) || 26.9124,
  lng: Number(import.meta.env.VITE_MAP_CENTER_LNG) || 75.7873,
  zoom: Number(import.meta.env.VITE_MAP_ZOOM) || 13,
}

export const CATEGORIES = [
  'broken footpath',
  'missing wheelchair ramp',
  'blocked sidewalk',
  'inaccessible public space',
  'construction obstacle',
  'no accessible entrance',
]

export const ACCESSIBILITY_STATUSES = [
  { value: 'accessible', label: 'Accessible', color: '#15803d', bg: '#dcfce7' },
  { value: 'partially accessible', label: 'Partially accessible', color: '#b45309', bg: '#fef3c7' },
  { value: 'inaccessible', label: 'Inaccessible', color: '#b91c1c', bg: '#fee2e2' },
]

export const REPORT_STATES = [
  { value: 'pending', label: 'Pending' },
  { value: 'verified', label: 'Verified' },
  { value: 'resolved', label: 'Resolved' },
]

export const STORAGE_KEY = 'accessmap_reports'
export const ADMIN_PASS = import.meta.env.VITE_ADMIN_PASS || 'admin123'

export function statusMeta(status) {
  return (
    ACCESSIBILITY_STATUSES.find((s) => s.value === status) ||
    ACCESSIBILITY_STATUSES[2]
  )
}

export function statusColor(status) {
  return statusMeta(status).color
}
