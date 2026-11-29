import React, { useEffect, useMemo, useState } from 'react'
import { Radar, Loader, RefreshCw, MapPin, Copy, ChevronDown, ChevronRight } from 'lucide-react'
import { premiumProvidersAPI, serviceCategoriesAPI } from '../services/api'
import toast from 'react-hot-toast'

interface Subcategory {
  id: string
  name: string
  is_active?: boolean
}

interface ServiceCategory {
  id: string
  name: string
  is_active: boolean
  subcategories: Subcategory[]
}

interface MatchedService {
  subcategory_id?: string
  name: string
  description?: string
  price: number
  currency: string
  estimated_duration_minutes?: number
}

interface NearbyProviderRow {
  id: string
  company_name: string
  address?: string
  city?: string
  rating?: number
  distance_km?: number | null
  services: MatchedService[]
}

const PremiumProvidersByCategory: React.FC = () => {
  const [categories, setCategories] = useState<ServiceCategory[]>([])
  const [loadingCats, setLoadingCats] = useState(true)
  const [categoryId, setCategoryId] = useState('')
  const [lat, setLat] = useState('')
  const [lng, setLng] = useState('')
  const [radiusKm, setRadiusKm] = useState('80')
  const [loading, setLoading] = useState(false)
  const [rows, setRows] = useState<NearbyProviderRow[]>([])
  const [serviceQuery, setServiceQuery] = useState('')
  const [expanded, setExpanded] = useState<Record<string, boolean>>({})
  const [retryWithoutLocation, setRetryWithoutLocation] = useState(true)

  useEffect(() => {
    ;(async () => {
      try {
        const data = await serviceCategoriesAPI.getAll({ is_active: true, limit: 500 })
        setCategories(Array.isArray(data) ? data : [])
      } catch (e: unknown) {
        const msg = e instanceof Error ? e.message : 'Failed to load categories'
        toast.error(msg)
      } finally {
        setLoadingCats(false)
      }
    })()
  }, [])

  const selectedCategory = useMemo(
    () => categories.find((c) => c.id === categoryId),
    [categories, categoryId]
  )

  const filteredRows = useMemo(() => {
    const q = serviceQuery.trim().toLowerCase()
    if (!q) return rows
    return rows.filter((r) => {
      const blob = [
        r.company_name,
        r.city,
        r.address,
        ...(r.services || []).map((s) => [s.name, s.description || ''].join(' ')),
      ]
        .join(' ')
        .toLowerCase()
      return blob.includes(q)
    })
  }, [rows, serviceQuery])

  const runFetch = async () => {
    if (!categoryId) {
      toast.error('Choose a service category first.')
      return
    }
    setLoading(true)
    try {
      const radius = Math.min(500, Math.max(1, parseFloat(radiusKm) || 80))
      const la = lat.trim() === '' ? undefined : parseFloat(lat)
      const ln = lng.trim() === '' ? undefined : parseFloat(lng)
      const params: {
        category_id: string
        latitude?: number
        longitude?: number
        radius_km: number
        limit: number
      } = {
        category_id: categoryId,
        radius_km: radius,
        limit: 50,
      }
      if (la !== undefined && ln !== undefined && Number.isFinite(la) && Number.isFinite(ln)) {
        params.latitude = la
        params.longitude = ln
      }
      const data = await premiumProvidersAPI.getPublicNearbyByCategory(params)
      let list = Array.isArray(data) ? (data as NearbyProviderRow[]) : []

      // Match mobile behavior: if location-constrained call is empty, retry without lat/lng.
      if (
        retryWithoutLocation &&
        list.length === 0 &&
        params.latitude !== undefined &&
        params.longitude !== undefined
      ) {
        const retryData = await premiumProvidersAPI.getPublicNearbyByCategory({
          category_id: categoryId,
          radius_km: radius,
          limit: 50,
        })
        const retryList = Array.isArray(retryData) ? (retryData as NearbyProviderRow[]) : []
        if (retryList.length > 0) {
          list = retryList
          toast('0 with location, loaded providers without location filter.', { icon: 'ℹ️' })
        }
      }

      setRows(list)
      toast.success(
        `API returned ${list.length} provider(s) for “${selectedCategory?.name || categoryId}”.`
      )
    } catch (e: unknown) {
      const msg = e instanceof Error ? e.message : 'Request failed'
      toast.error(msg)
      setRows([])
    } finally {
      setLoading(false)
    }
  }

  const copyJson = () => {
    void navigator.clipboard.writeText(JSON.stringify(filteredRows, null, 2))
    toast.success('JSON copied to clipboard')
  }

  const toggleRow = (id: string) => {
    setExpanded((prev) => ({ ...prev, [id]: !prev[id] }))
  }

  return (
    <div className="p-6 max-w-7xl mx-auto">
      <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-4 mb-6">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 flex items-center gap-2">
            <Radar className="w-7 h-7 text-emerald-600" />
            Premium providers by services
          </h1>
          <p className="text-gray-600 mt-1 text-sm max-w-2xl">
            Calls the same public endpoint as the mobile app (
            <code className="text-xs bg-gray-100 px-1 rounded">GET /premium-providers/public/nearby-services</code>
            ): active providers whose <strong>services</strong> resolve to the selected category via subcategory,
            with backend legacy-service matching. Use optional coordinates to test the radius filter.
          </p>
        </div>
      </div>

      <div className="bg-white rounded-xl border border-gray-200 shadow-sm p-5 mb-6">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="md:col-span-2">
            <label className="block text-sm font-medium text-gray-700 mb-1">Service category</label>
            <select
              className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm"
              value={categoryId}
              disabled={loadingCats}
              onChange={(e) => setCategoryId(e.target.value)}
            >
              <option value="">{loadingCats ? 'Loading…' : 'Select category'}</option>
              {categories.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name} ({(c.subcategories || []).length} subcategories)
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Latitude (optional)</label>
            <input
              className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm"
              placeholder="e.g. 9.03"
              value={lat}
              onChange={(e) => setLat(e.target.value)}
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Longitude (optional)</label>
            <input
              className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm"
              placeholder="e.g. 38.75"
              value={lng}
              onChange={(e) => setLng(e.target.value)}
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Radius (km)</label>
            <input
              className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm"
              type="number"
              min={1}
              max={500}
              value={radiusKm}
              onChange={(e) => setRadiusKm(e.target.value)}
            />
          </div>
          <div className="md:col-span-2 flex items-end gap-2">
            <button
              type="button"
              onClick={() => void runFetch()}
              disabled={loading || !categoryId}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-emerald-600 text-white text-sm font-medium hover:bg-emerald-700 disabled:opacity-50"
            >
              {loading ? <Loader className="w-4 h-4 animate-spin" /> : <RefreshCw className="w-4 h-4" />}
              Fetch providers
            </button>
            <button
              type="button"
              onClick={() => void copyJson()}
              disabled={!filteredRows.length}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-lg border border-gray-300 text-sm font-medium text-gray-700 hover:bg-gray-50 disabled:opacity-50"
            >
              <Copy className="w-4 h-4" />
              Copy JSON
            </button>
          </div>
          <div className="md:col-span-2 flex items-center">
            <label className="inline-flex items-center gap-2 text-sm text-gray-700 cursor-pointer select-none">
              <input
                type="checkbox"
                className="rounded border-gray-300"
                checked={retryWithoutLocation}
                onChange={(e) => setRetryWithoutLocation(e.target.checked)}
              />
              Retry without location if first response is empty
            </label>
          </div>
        </div>

        {selectedCategory && (selectedCategory.subcategories || []).length > 0 && (
          <div className="mt-4 pt-4 border-t border-gray-100">
            <p className="text-xs font-medium text-gray-500 mb-2">Subcategories in this category (for reference)</p>
            <ul className="flex flex-wrap gap-2">
              {(selectedCategory.subcategories || []).map((s) => (
                <li
                  key={s.id}
                  className="text-xs bg-emerald-50 text-emerald-800 px-2 py-1 rounded border border-emerald-100"
                >
                  {s.name}{' '}
                  <span className="text-emerald-600 font-mono">({s.id})</span>
                </li>
              ))}
            </ul>
          </div>
        )}
      </div>

      <div className="bg-white rounded-xl border border-gray-200 shadow-sm p-4 mb-4">
        <label className="block text-sm font-medium text-gray-700 mb-1">Filter results (service / company / city)</label>
        <input
          className="w-full max-w-md border border-gray-300 rounded-lg px-3 py-2 text-sm"
          placeholder="Type to filter the table below…"
          value={serviceQuery}
          onChange={(e) => setServiceQuery(e.target.value)}
        />
      </div>

      <div className="bg-white rounded-xl border border-gray-200 shadow-sm overflow-hidden">
        <div className="px-4 py-3 border-b border-gray-100 flex justify-between items-center">
          <span className="text-sm font-medium text-gray-700">
            Results: <strong>{filteredRows.length}</strong>
            {serviceQuery.trim() ? ` (of ${rows.length} loaded)` : ''}
          </span>
        </div>
        {filteredRows.length === 0 ? (
          <div className="p-10 text-center text-gray-500 text-sm">
            No data yet. Pick a category and click <strong>Fetch providers</strong>.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="min-w-full text-sm">
              <thead className="bg-gray-50 text-gray-600">
                <tr>
                  <th className="text-left px-4 py-2 w-8" />
                  <th className="text-left px-4 py-2">Company</th>
                  <th className="text-left px-4 py-2">Location</th>
                  <th className="text-left px-4 py-2">Distance</th>
                  <th className="text-left px-4 py-2">Rating</th>
                  <th className="text-left px-4 py-2">Matched services</th>
                </tr>
              </thead>
              <tbody>
                {filteredRows.map((r) => (
                  <React.Fragment key={r.id}>
                    <tr className="border-t border-gray-100 hover:bg-gray-50/80">
                      <td className="px-2 py-2">
                        <button
                          type="button"
                          aria-label="Expand services"
                          className="p-1 rounded hover:bg-gray-200 text-gray-600"
                          onClick={() => toggleRow(r.id)}
                        >
                          {expanded[r.id] ? (
                            <ChevronDown className="w-4 h-4" />
                          ) : (
                            <ChevronRight className="w-4 h-4" />
                          )}
                        </button>
                      </td>
                      <td className="px-4 py-2 font-medium text-gray-900">{r.company_name}</td>
                      <td className="px-4 py-2 text-gray-600">
                        <span className="inline-flex items-start gap-1">
                          <MapPin className="w-3.5 h-3.5 mt-0.5 shrink-0 text-gray-400" />
                          <span>
                            {[r.city, r.address].filter(Boolean).join(' · ') || '—'}
                          </span>
                        </span>
                      </td>
                      <td className="px-4 py-2 text-gray-600">
                        {r.distance_km != null && r.distance_km !== undefined ? `${r.distance_km} km` : '—'}
                      </td>
                      <td className="px-4 py-2 text-gray-600">{r.rating ?? '—'}</td>
                      <td className="px-4 py-2 text-gray-600">{(r.services || []).length}</td>
                    </tr>
                    {expanded[r.id] && (
                      <tr className="bg-gray-50/90">
                        <td colSpan={6} className="px-6 py-3">
                          <p className="text-xs font-mono text-gray-500 mb-2">Provider id: {r.id}</p>
                          <ul className="space-y-2">
                            {(r.services || []).map((s, idx) => (
                              <li
                                key={`${r.id}_${s.subcategory_id || ''}_${idx}`}
                                className="text-sm border border-gray-200 rounded-lg px-3 py-2 bg-white"
                              >
                                <span className="font-medium text-gray-900">{s.name}</span>
                                <span className="text-gray-500 ml-2">
                                  {s.price} {s.currency}
                                </span>
                                {s.subcategory_id ? (
                                  <span className="block text-xs text-gray-500 mt-1 font-mono">
                                    subcategory_id: {s.subcategory_id}
                                  </span>
                                ) : (
                                  <span className="block text-xs text-amber-600 mt-1">
                                    legacy matched service (no subcategory_id)
                                  </span>
                                )}
                              </li>
                            ))}
                          </ul>
                        </td>
                      </tr>
                    )}
                  </React.Fragment>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  )
}

export default PremiumProvidersByCategory
