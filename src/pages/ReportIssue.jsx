import { LocateFixed, Upload } from 'lucide-react'
import { useState } from 'react'
import MapView from '../components/MapView'
import ErrorBanner from '../components/ErrorBanner'
import {
  ACCESSIBILITY_STATUSES,
  CATEGORIES,
  MAP_CENTER,
} from '../lib/constants'
import { addReport, uploadReportImage } from '../lib/data'

const empty = {
  category: '',
  status: '',
  description: '',
}

export default function ReportIssue({ onNavigate }) {
  const [form, setForm] = useState(empty)
  const [position, setPosition] = useState(null)
  const [flyTo, setFlyTo] = useState(null)
  const [imageFile, setImageFile] = useState(null)
  const [preview, setPreview] = useState('')
  const [errors, setErrors] = useState({})
  const [banner, setBanner] = useState('')
  const [success, setSuccess] = useState('')
  const [submitting, setSubmitting] = useState(false)
  const [locating, setLocating] = useState(false)

  function updateField(key, value) {
    setForm((f) => ({ ...f, [key]: value }))
    setErrors((e) => ({ ...e, [key]: '' }))
  }

  function onImageChange(e) {
    const file = e.target.files?.[0]
    if (!file) {
      setImageFile(null)
      setPreview('')
      return
    }
    if (!file.type.startsWith('image/')) {
      setBanner('Please choose an image file.')
      return
    }
    setImageFile(file)
    setPreview(URL.createObjectURL(file))
    setBanner('')
  }

  function validate() {
    const next = {}
    if (!form.category) next.category = 'Select a category.'
    if (!form.status) next.status = 'Select accessibility status.'
    if (!form.description.trim()) next.description = 'Add a short description.'
    else if (form.description.length > 300)
      next.description = 'Description must be 300 characters or fewer.'
    if (!position) next.location = 'Click the map or use your location.'
    setErrors(next)
    return Object.keys(next).length === 0
  }

  async function useMyLocation() {
    if (!navigator.geolocation) {
      setBanner('Geolocation is not supported in this browser.')
      return
    }
    setLocating(true)
    setBanner('')
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        const next = { lat: pos.coords.latitude, lng: pos.coords.longitude }
        setPosition(next)
        setFlyTo([next.lat, next.lng])
        setErrors((e) => ({ ...e, location: '' }))
        setLocating(false)
      },
      () => {
        setBanner('Could not get your location. Allow location access or click the map.')
        setLocating(false)
      },
      { enableHighAccuracy: true, timeout: 12000 }
    )
  }

  async function onSubmit(e) {
    e.preventDefault()
    setSuccess('')
    setBanner('')
    if (!validate()) return

    setSubmitting(true)
    try {
      let image_url = null
      if (imageFile) {
        image_url = await uploadReportImage(imageFile)
      }
      await addReport({
        category: form.category,
        status: form.status,
        description: form.description.trim(),
        lat: position.lat,
        lng: position.lng,
        image_url,
      })
      setSuccess('Report submitted. Redirecting to Explore Map…')
      setForm(empty)
      setPosition(null)
      setImageFile(null)
      setPreview('')
      setTimeout(() => onNavigate('explore'), 1200)
    } catch (err) {
      setBanner(err.message || 'Could not submit report.')
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6">
      <h1 className="text-2xl font-bold text-slate-900">Report an Issue</h1>
      <p className="mt-1 text-sm text-slate-600">
        Pin a location, describe the barrier, and optionally attach a photo.
      </p>

      <ErrorBanner message={banner} onClose={() => setBanner('')} />
      {success && (
        <div
          role="status"
          className="mb-4 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-800"
        >
          {success}
        </div>
      )}

      <form
        onSubmit={onSubmit}
        className="mt-6 grid gap-6 lg:grid-cols-2"
        noValidate
      >
        <div className="space-y-4 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <label className="block text-sm">
            <span className="font-medium text-slate-700">Category</span>
            <select
              value={form.category}
              onChange={(e) => updateField('category', e.target.value)}
              className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2"
              aria-invalid={Boolean(errors.category)}
            >
              <option value="">Select category</option>
              {CATEGORIES.map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>
            {errors.category && (
              <span className="mt-1 block text-xs text-red-600">{errors.category}</span>
            )}
          </label>

          <fieldset>
            <legend className="text-sm font-medium text-slate-700">
              Accessibility status
            </legend>
            <div className="mt-2 space-y-2">
              {ACCESSIBILITY_STATUSES.map((s) => (
                <label
                  key={s.value}
                  className="flex cursor-pointer items-center gap-2 rounded-xl border border-slate-200 px-3 py-2 text-sm hover:bg-slate-50"
                >
                  <input
                    type="radio"
                    name="status"
                    value={s.value}
                    checked={form.status === s.value}
                    onChange={() => updateField('status', s.value)}
                  />
                  <span
                    className="h-2.5 w-2.5 rounded-full"
                    style={{ backgroundColor: s.color }}
                    aria-hidden="true"
                  />
                  {s.label}
                </label>
              ))}
            </div>
            {errors.status && (
              <span className="mt-1 block text-xs text-red-600">{errors.status}</span>
            )}
          </fieldset>

          <label className="block text-sm">
            <span className="font-medium text-slate-700">
              Description{' '}
              <span className="font-normal text-slate-400">
                ({form.description.length}/300)
              </span>
            </span>
            <textarea
              value={form.description}
              onChange={(e) =>
                updateField('description', e.target.value.slice(0, 300))
              }
              rows={4}
              maxLength={300}
              className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2"
              placeholder="Describe the accessibility barrier…"
              aria-invalid={Boolean(errors.description)}
            />
            {errors.description && (
              <span className="mt-1 block text-xs text-red-600">
                {errors.description}
              </span>
            )}
          </label>

          <div>
            <label className="block text-sm font-medium text-slate-700" htmlFor="photo">
              Photo (optional)
            </label>
            <div className="mt-1 flex items-center gap-3">
              <label
                htmlFor="photo"
                className="inline-flex cursor-pointer items-center gap-2 rounded-xl border border-slate-300 bg-slate-50 px-3 py-2 text-sm font-medium text-slate-700 hover:bg-slate-100"
              >
                <Upload className="h-4 w-4" aria-hidden="true" />
                Choose image
              </label>
              <input
                id="photo"
                type="file"
                accept="image/*"
                className="sr-only"
                onChange={onImageChange}
              />
              {imageFile && (
                <span className="truncate text-xs text-slate-500">
                  {imageFile.name}
                </span>
              )}
            </div>
            {preview && (
              <img
                src={preview}
                alt="Selected report preview"
                className="mt-3 h-40 w-full rounded-xl object-cover"
              />
            )}
          </div>
        </div>

        <div className="space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <p className="text-sm font-medium text-slate-700">Location</p>
            <button
              type="button"
              onClick={useMyLocation}
              disabled={locating}
              className="inline-flex items-center gap-2 rounded-xl border border-indigo-200 bg-indigo-50 px-3 py-2 text-sm font-medium text-indigo-700 hover:bg-indigo-100 disabled:opacity-60"
            >
              <LocateFixed className="h-4 w-4" aria-hidden="true" />
              {locating ? 'Locating…' : 'Use my location'}
            </button>
          </div>
          {errors.location && (
            <p className="text-xs text-red-600">{errors.location}</p>
          )}
          {position && (
            <p className="text-xs text-slate-500">
              Selected: {position.lat.toFixed(5)}, {position.lng.toFixed(5)}
            </p>
          )}
          <MapView
            center={[MAP_CENTER.lat, MAP_CENTER.lng]}
            zoom={MAP_CENTER.zoom}
            height="380px"
            onMapClick={(latlng) => {
              setPosition({ lat: latlng.lat, lng: latlng.lng })
              setErrors((e) => ({ ...e, location: '' }))
            }}
            selectedPosition={position}
            flyTo={flyTo}
          />
          <p className="text-xs text-slate-500">
            Click the map to place a pin at the issue location.
          </p>

          <button
            type="submit"
            disabled={submitting}
            className="w-full rounded-xl bg-indigo-600 px-4 py-3 text-sm font-semibold text-white shadow-sm hover:bg-indigo-700 disabled:opacity-60"
          >
            {submitting ? 'Submitting…' : 'Submit report'}
          </button>
        </div>
      </form>
    </div>
  )
}
