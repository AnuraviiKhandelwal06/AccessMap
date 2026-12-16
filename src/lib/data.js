import { CATEGORIES, MAP_CENTER, STORAGE_KEY } from './constants'
import { isSupabaseConfigured, supabase } from './supabase'

function uid() {
  return crypto.randomUUID()
}

function sampleReports() {
  const { lat, lng } = MAP_CENTER
  const offsets = [
    [0.008, 0.006],
    [-0.006, 0.01],
    [0.012, -0.008],
    [-0.01, -0.005],
    [0.004, -0.012],
    [-0.014, 0.004],
    [0.009, 0.014],
    [-0.003, -0.009],
  ]

  const templates = [
    {
      category: 'broken footpath',
      status: 'inaccessible',
      description:
        'Cracked and uneven tiles near the bus stop make wheelchair travel unsafe.',
    },
    {
      category: 'missing wheelchair ramp',
      status: 'inaccessible',
      description:
        'Curb has a steep drop with no ramp. Pedestrians using mobility aids cannot cross.',
    },
    {
      category: 'blocked sidewalk',
      status: 'partially accessible',
      description:
        'Vendor carts narrow the sidewalk to less than one metre at peak hours.',
    },
    {
      category: 'inaccessible public space',
      status: 'partially accessible',
      description:
        'Park entrance has steps only; side gate is locked during evenings.',
    },
    {
      category: 'construction obstacle',
      status: 'inaccessible',
      description:
        'Open trench and debris block the pedestrian path with no temporary detour.',
    },
    {
      category: 'no accessible entrance',
      status: 'inaccessible',
      description:
        'Main entrance has three steps and a revolving door; no step-free option.',
    },
    {
      category: 'broken footpath',
      status: 'partially accessible',
      description:
        'Several missing slabs create gaps; still passable for some walkers.',
    },
    {
      category: 'blocked sidewalk',
      status: 'accessible',
      description:
        'Temporary scaffolding was cleared; path is now clear — sample baseline.',
    },
  ]

  const now = Date.now()
  return templates.map((t, i) => ({
    id: `sample-${i + 1}`,
    category: t.category,
    status: t.status,
    description: t.description,
    lat: lat + offsets[i][0],
    lng: lng + offsets[i][1],
    image_url: null,
    report_state: i % 3 === 0 ? 'verified' : i % 3 === 1 ? 'pending' : 'resolved',
    is_sample: true,
    created_at: new Date(now - (i + 1) * 36e5 * 6).toISOString(),
  }))
}

function readLocal() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (!raw) {
      const seeded = sampleReports()
      localStorage.setItem(STORAGE_KEY, JSON.stringify(seeded))
      return seeded
    }
    const parsed = JSON.parse(raw)
    if (!Array.isArray(parsed)) return sampleReports()
    const hasSamples = parsed.some((r) => r.is_sample)
    if (!hasSamples) {
      const merged = [...sampleReports(), ...parsed]
      localStorage.setItem(STORAGE_KEY, JSON.stringify(merged))
      return merged
    }
    return parsed
  } catch {
    return sampleReports()
  }
}

function writeLocal(reports) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(reports))
}

function normalizeRow(row) {
  return {
    id: row.id,
    category: row.category,
    status: row.status,
    description: row.description || '',
    lat: Number(row.lat),
    lng: Number(row.lng),
    image_url: row.image_url ?? null,
    report_state: row.report_state || 'pending',
    is_sample: Boolean(row.is_sample),
    created_at: row.created_at || new Date().toISOString(),
  }
}

async function listFromSupabase() {
  const { data, error } = await supabase
    .from('reports')
    .select('*')
    .order('created_at', { ascending: false })

  if (error) throw error

  const rows = (data || []).map(normalizeRow)
  const hasSamples = rows.some((r) => r.is_sample)
  if (!hasSamples || rows.length === 0) {
    const samples = sampleReports()
    const { error: insertError } = await supabase.from('reports').upsert(samples)
    if (insertError) {
      console.warn('Could not seed sample reports:', insertError.message)
      return [...samples, ...rows]
    }
    return [...samples, ...rows.filter((r) => !r.is_sample)]
  }
  return rows
}

/**
 * List all reports (samples + citizen).
 */
export async function listReports() {
  if (isSupabaseConfigured) {
    try {
      return await listFromSupabase()
    } catch (err) {
      console.warn('Supabase list failed, using localStorage:', err.message)
    }
  }
  return readLocal().sort(
    (a, b) => new Date(b.created_at) - new Date(a.created_at)
  )
}

/**
 * Add a citizen report.
 */
export async function addReport(input) {
  const report = normalizeRow({
    id: uid(),
    category: input.category,
    status: input.status,
    description: input.description,
    lat: input.lat,
    lng: input.lng,
    image_url: input.image_url ?? null,
    report_state: 'pending',
    is_sample: false,
    created_at: new Date().toISOString(),
  })

  if (isSupabaseConfigured) {
    const { data, error } = await supabase
      .from('reports')
      .insert(report)
      .select()
      .single()
    if (error) throw new Error('Could not save report: ' + error.message)
    return normalizeRow(data)
  }

  const all = readLocal()
  all.unshift(report)
  writeLocal(all)
  return report
}

/**
 * Update report fields (admin actions).
 */
export async function updateReport(id, patch) {
  if (isSupabaseConfigured) {
    const { data, error } = await supabase
      .from('reports')
      .update(patch)
      .eq('id', id)
      .select()
      .single()
    if (error) throw new Error('Could not update report: ' + error.message)
    return normalizeRow(data)
  }

  const all = readLocal()
  const idx = all.findIndex((r) => r.id === id)
  if (idx === -1) throw new Error('Report not found')
  all[idx] = normalizeRow({ ...all[idx], ...patch })
  writeLocal(all)
  return all[idx]
}

/**
 * Aggregate stats for dashboards.
 */
export async function getStats() {
  const reports = await listReports()
  const citizen = reports.filter((r) => !r.is_sample)

  const byCategory = Object.fromEntries(CATEGORIES.map((c) => [c, 0]))
  const byStatus = {
    accessible: 0,
    'partially accessible': 0,
    inaccessible: 0,
  }
  const byState = { pending: 0, verified: 0, resolved: 0 }

  for (const r of citizen) {
    if (byCategory[r.category] !== undefined) byCategory[r.category] += 1
    if (byStatus[r.status] !== undefined) byStatus[r.status] += 1
    if (byState[r.report_state] !== undefined) byState[r.report_state] += 1
  }

  return {
    total: citizen.length,
    pending: byState.pending,
    verified: byState.verified,
    resolved: byState.resolved,
    byCategory,
    byStatus,
    byState,
    allCount: reports.length,
    sampleCount: reports.length - citizen.length,
  }
}

/**
 * Upload image to Supabase Storage or return a downscaled data URL (~300KB max).
 */
export async function uploadReportImage(file) {
  if (!file) return null

  if (isSupabaseConfigured) {
    try {
      const ext = file.name.split('.').pop() || 'jpg'
      const path = `reports/${uid()}.${ext}`
      const { error } = await supabase.storage
        .from('report-images')
        .upload(path, file, { cacheControl: '3600', upsert: false })
      if (error) throw error
      const { data } = supabase.storage.from('report-images').getPublicUrl(path)
      return data.publicUrl
    } catch (err) {
      console.warn('Storage upload failed, using data URL:', err.message)
    }
  }

  return compressToDataUrl(file, 300_000)
}

function compressToDataUrl(file, maxBytes) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader()
    reader.onerror = () => reject(new Error('Could not read image'))
    reader.onload = () => {
      const img = new Image()
      img.onerror = () => reject(new Error('Invalid image'))
      img.onload = () => {
        const canvas = document.createElement('canvas')
        let { width, height } = img
        const maxDim = 1200
        if (width > maxDim || height > maxDim) {
          const scale = Math.min(maxDim / width, maxDim / height)
          width = Math.round(width * scale)
          height = Math.round(height * scale)
        }
        canvas.width = width
        canvas.height = height
        const ctx = canvas.getContext('2d')
        ctx.drawImage(img, 0, 0, width, height)

        let quality = 0.85
        let dataUrl = canvas.toDataURL('image/jpeg', quality)
        while (dataUrl.length > maxBytes && quality > 0.35) {
          quality -= 0.1
          dataUrl = canvas.toDataURL('image/jpeg', quality)
        }
        if (dataUrl.length > maxBytes) {
          const scale2 = Math.sqrt(maxBytes / dataUrl.length)
          canvas.width = Math.max(200, Math.round(width * scale2))
          canvas.height = Math.max(200, Math.round(height * scale2))
          ctx.drawImage(img, 0, 0, canvas.width, canvas.height)
          dataUrl = canvas.toDataURL('image/jpeg', 0.7)
        }
        resolve(dataUrl)
      }
      img.src = reader.result
    }
    reader.readAsDataURL(file)
  })
}
