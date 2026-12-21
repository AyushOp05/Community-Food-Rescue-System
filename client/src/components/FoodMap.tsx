import { useEffect, useMemo, useRef, useState } from 'react'
import L from 'leaflet'
import 'leaflet/dist/leaflet.css'
import { Building2, Clock, ExternalLink, MapPin, Navigation, Route, Truck, Utensils } from 'lucide-react'
import { getPlaces, getRecords, isCancel, parseError } from '../api'
import type { EatingPlace, FoodRecord, Status } from '../types'
import { cx, formatClockTime, formatCountdown, timeAgo } from '../utils'
import { Section, Spinner, StatusBadge } from './ui'

const DEFAULT_CENTER: [number, number] = [13.035, 77.595] // Bengaluru

const STATUS_COLOR: Record<Status, string> = {
  pending: '#047857', // emerald-700
  in_progress: '#d97706', // amber-600
  resolved: '#57534e', // stone-600
}

function makeCircleIcon(color: string, label: string, isSquare = false) {
  return L.divIcon({
    className: 'custom-map-pin',
    html: `<div style="
      width: 28px; height: 28px;
      border-radius: ${isSquare ? '8px' : '9999px'};
      background: ${color};
      border: 2.5px solid #ffffff;
      box-shadow: 0 2px 6px rgba(0,0,0,0.3);
      color: #fff;
      font-size: 11px;
      font-weight: 700;
      display: flex;
      align-items: center;
      justify-content: center;
    ">${label}</div>`,
    iconSize: [28, 28],
    iconAnchor: [14, 14],
    popupAnchor: [0, -14],
  })
}

export default function FoodMap({
  version,
  selectedRecordId: controlledId,
  onSelectRecord,
}: {
  version: number
  selectedRecordId?: number | null
  onSelectRecord?: (id: number | null) => void
}) {
  const mapEl = useRef<HTMLDivElement | null>(null)
  const mapRef = useRef<L.Map | null>(null)
  const layerRef = useRef<L.LayerGroup | null>(null)

  const [records, setRecords] = useState<FoodRecord[]>([])
  const [places, setPlaces] = useState<EatingPlace[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [showFood, setShowFood] = useState<'all' | 'active'>('active')
  const [showPlaces, setShowPlaces] = useState(true)
  const [internalId, setInternalId] = useState<number | null>(null)

  const selectedRecordId = controlledId !== undefined ? controlledId : internalId
  const setSelectedRecordId = (id: number | null) => {
    setInternalId(id)
    onSelectRecord?.(id)
  }

  useEffect(() => {
    const ctrl = new AbortController()
    setLoading(true)
    Promise.all([getRecords({}, ctrl.signal), getPlaces(ctrl.signal)])
      .then(([recList, placeList]) => {
        setRecords(recList)
        setPlaces(placeList)
        setError(null)
      })
      .catch((e) => {
        if (!isCancel(e)) setError(parseError(e).message)
      })
      .finally(() => {
        if (!ctrl.signal.aborted) setLoading(false)
      })
    return () => ctrl.abort()
  }, [version])

  const visibleRecords = useMemo(() => {
    return records.filter((r) => {
      if (typeof r.lat !== 'number' || typeof r.lng !== 'number') return false
      if (showFood === 'active') return r.status !== 'resolved'
      return true
    })
  }, [records, showFood])

  const selectedRecord = useMemo(
    () => visibleRecords.find((r) => r.id === selectedRecordId) ?? null,
    [visibleRecords, selectedRecordId],
  )

  const selectedDestination = useMemo(() => {
    if (!selectedRecord?.destinationPlaceId) return null
    return places.find((p) => p.id === selectedRecord.destinationPlaceId) ?? null
  }, [selectedRecord, places])

  // Initialize Leaflet map once
  useEffect(() => {
    if (!mapEl.current || mapRef.current) return
    const map = L.map(mapEl.current, {
      center: DEFAULT_CENTER,
      zoom: 11,
      scrollWheelZoom: false,
    })
    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
      attribution: '&copy; OpenStreetMap contributors',
      maxZoom: 19,
    }).addTo(map)

    layerRef.current = L.layerGroup().addTo(map)
    mapRef.current = map

    return () => {
      map.remove()
      mapRef.current = null
      layerRef.current = null
    }
  }, [])

  // Render markers and route line when data or filters change
  useEffect(() => {
    const map = mapRef.current
    const layer = layerRef.current
    if (!map || !layer) return

    layer.clearLayers()
    const bounds: [number, number][] = []

    if (showPlaces) {
      for (const p of places) {
        bounds.push([p.lat, p.lng])
        const marker = L.marker([p.lat, p.lng], {
          icon: makeCircleIcon('#1d4ed8', 'E', true),
        })
        marker.bindPopup(
          `<div style="min-width:190px;font-family:sans-serif">
            <div style="font-size:11px;font-weight:700;color:#1d4ed8;text-transform:uppercase">Eating Place / Shelter</div>
            <div style="font-weight:700;margin-top:2px">${p.name}</div>
            <div style="font-size:12px;color:#57534e;margin-top:4px">${p.address}</div>
            <div style="font-size:12px;margin-top:4px"><strong>Hours:</strong> ${p.openHours}</div>
            <div style="font-size:12px"><strong>Capacity:</strong> ~${p.capacityServings} servings</div>
          </div>`,
        )
        marker.addTo(layer)
      }
    }

    for (const r of visibleRecords) {
      if (typeof r.lat !== 'number' || typeof r.lng !== 'number') continue
      bounds.push([r.lat, r.lng])
      const marker = L.marker([r.lat, r.lng], {
        icon: makeCircleIcon(STATUS_COLOR[r.status], `${r.servings}`),
      })
      marker.on('click', () => setSelectedRecordId(r.id))
      marker.bindPopup(
        `<div style="min-width:200px;font-family:sans-serif">
          <div style="font-size:11px;font-weight:700;color:${STATUS_COLOR[r.status]};text-transform:uppercase">${r.category} • ${r.servings} servings</div>
          <div style="font-weight:700;margin-top:2px">${r.title}</div>
          <div style="font-size:12px;color:#57534e;margin-top:4px">${r.location}</div>
          <div style="font-size:12px;margin-top:4px">Posted by ${r.citizenName} (${timeAgo(r.createdAt)})</div>
        </div>`,
      )
      marker.addTo(layer)
    }

    // Draw route line if a record has a destination eating place
    if (
      selectedRecord &&
      typeof selectedRecord.lat === 'number' &&
      typeof selectedRecord.lng === 'number' &&
      selectedDestination
    ) {
      L.polyline(
        [
          [selectedRecord.lat, selectedRecord.lng],
          [selectedDestination.lat, selectedDestination.lng],
        ],
        {
          color: '#047857',
          weight: 4,
          dashArray: '8 6',
        },
      ).addTo(layer)

      map.fitBounds(
        [
          [selectedRecord.lat, selectedRecord.lng],
          [selectedDestination.lat, selectedDestination.lng],
        ],
        { padding: [50, 50], maxZoom: 13 },
      )
    } else if (bounds.length > 0) {
      map.fitBounds(bounds, { padding: [36, 36], maxZoom: 13 })
    }
  }, [visibleRecords, places, showPlaces, selectedRecord, selectedDestination])

  return (
    <Section
      id="map"
      eyebrow="Live Rescue Map"
      title="Food pickups & eating places near you"
      intro="Click any food pin to preview its route to a partner eating place or shelter. Numbers inside pins show available servings."
    >
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-stone-200 bg-white p-3.5 shadow-xs">
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => setShowFood('active')}
            className={cx(
              'rounded-lg px-3 py-1.5 text-sm font-semibold transition',
              showFood === 'active'
                ? 'bg-emerald-700 text-white'
                : 'bg-stone-100 text-stone-700 hover:bg-stone-200',
            )}
          >
            Active Pickups
          </button>
          <button
            type="button"
            onClick={() => setShowFood('all')}
            className={cx(
              'rounded-lg px-3 py-1.5 text-sm font-semibold transition',
              showFood === 'all'
                ? 'bg-emerald-700 text-white'
                : 'bg-stone-100 text-stone-700 hover:bg-stone-200',
            )}
          >
            All Listings
          </button>
          <button
            type="button"
            onClick={() => setShowPlaces((v) => !v)}
            className={cx(
              'inline-flex items-center gap-1.5 rounded-lg border px-3 py-1.5 text-sm font-semibold transition',
              showPlaces
                ? 'border-blue-600 bg-blue-50 text-blue-800'
                : 'border-stone-200 bg-white text-stone-600',
            )}
          >
            <Building2 className="h-4 w-4" aria-hidden />
            Eating Places ({places.length})
          </button>
        </div>

        <div className="flex flex-wrap items-center gap-4 text-xs font-semibold text-stone-600">
          <span className="inline-flex items-center gap-1.5">
            <span className="h-3 w-3 rounded-full bg-emerald-700" /> Available
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="h-3 w-3 rounded-full bg-amber-600" /> In Progress
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="h-3 w-3 rounded-sm bg-blue-700" /> Eating Place
          </span>
        </div>
      </div>

      {error && (
        <div className="mb-4 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800">
          {error}
        </div>
      )}

      <div className="grid gap-6 lg:grid-cols-[1fr_22rem]">
        <div className="relative overflow-hidden rounded-2xl border border-stone-200 bg-stone-100 shadow-sm">
          {loading && (
            <div className="absolute right-3 top-3 z-[400] inline-flex items-center gap-2 rounded-full bg-white/95 px-3 py-1 text-xs font-semibold text-stone-700 shadow">
              <Spinner /> Updating map...
            </div>
          )}
          <div ref={mapEl} className="h-[26rem] w-full sm:h-[30rem]" />
        </div>

        <aside className="flex flex-col gap-4">
          {selectedRecord ? (
            <div className="rounded-2xl border border-emerald-200 bg-white p-4 shadow-sm">
              <div className="flex items-start justify-between gap-2">
                <span className="inline-flex items-center gap-1 text-xs font-bold uppercase tracking-wide text-emerald-800">
                  <Route className="h-3.5 w-3.5" aria-hidden />
                  Selected Route
                </span>
                <StatusBadge status={selectedRecord.status} />
              </div>
              <h3 className="mt-1.5 font-bold text-stone-900">{selectedRecord.title}</h3>
              <p className="mt-1 flex items-start gap-1.5 text-xs text-stone-600">
                <MapPin className="mt-0.5 h-3.5 w-3.5 shrink-0 text-emerald-700" aria-hidden />
                <span>
                  <strong>Pickup:</strong> {selectedRecord.location}
                </span>
              </p>

              {selectedDestination && (
                <div className="mt-3 rounded-xl border border-indigo-100 bg-indigo-50/70 p-3 text-xs text-slate-800">
                  <div className="font-bold text-indigo-950">
                    Drop-off: {selectedDestination.name}
                  </div>
                  <div className="mt-0.5 text-slate-600">{selectedDestination.address}</div>
                  <div className="mt-1 font-medium text-indigo-800">
                    Accepting meals: {selectedDestination.openHours} · capacity ~{selectedDestination.capacityServings} servings
                  </div>
                </div>
              )}

              {selectedRecord.status !== 'resolved' && formatCountdown(selectedRecord.expiresAt) && (
                <div className="mt-2.5 flex items-center gap-1.5 text-xs font-semibold text-amber-800">
                  <Clock className="h-3.5 w-3.5" aria-hidden />
                  {formatCountdown(selectedRecord.expiresAt)?.label}
                </div>
              )}

              {(selectedRecord.departedAt || selectedRecord.etaAt) && (
                <div className="mt-1.5 flex items-center gap-1.5 text-xs font-medium text-slate-700">
                  <Truck className="h-3.5 w-3.5 text-indigo-600" aria-hidden />
                  <span>
                    {selectedRecord.departedAt && `Departed ${formatClockTime(selectedRecord.departedAt)}`}
                    {selectedRecord.etaAt && ` · ETA ${formatClockTime(selectedRecord.etaAt)}`}
                  </span>
                </div>
              )}

              {typeof selectedRecord.lat === 'number' && typeof selectedRecord.lng === 'number' && (
                <a
                  href={
                    selectedDestination
                      ? `https://www.google.com/maps/dir/?api=1&origin=${selectedRecord.lat},${selectedRecord.lng}&destination=${selectedDestination.lat},${selectedDestination.lng}`
                      : `https://www.google.com/maps/search/?api=1&query=${selectedRecord.lat},${selectedRecord.lng}`
                  }
                  target="_blank"
                  rel="noreferrer"
                  className="mt-3 inline-flex w-full items-center justify-center gap-1.5 rounded-lg bg-emerald-700 px-3 py-2 text-xs font-semibold text-white hover:bg-emerald-800"
                >
                  <Navigation className="h-3.5 w-3.5" aria-hidden />
                  Open Route in Google Maps
                  <ExternalLink className="h-3 w-3" aria-hidden />
                </a>
              )}
            </div>
          ) : (
            <div className="rounded-2xl border border-stone-200 bg-white p-4 text-sm text-stone-600">
              Select a food listing below or click a pin on the map to view pickup and drop-off route details.
            </div>
          )}

          <div className="max-h-[19rem] space-y-2 overflow-y-auto rounded-2xl border border-stone-200 bg-white p-3">
            <h4 className="px-1 text-xs font-bold uppercase tracking-wide text-stone-500">
              Mapped Food Listings ({visibleRecords.length})
            </h4>
            {visibleRecords.map((r) => (
              <button
                key={r.id}
                type="button"
                onClick={() => setSelectedRecordId(r.id)}
                className={cx(
                  'w-full rounded-xl border p-2.5 text-left transition',
                  selectedRecordId === r.id
                    ? 'border-emerald-600 bg-emerald-50/70'
                    : 'border-stone-200 hover:border-stone-300 hover:bg-stone-50',
                )}
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="truncate text-sm font-semibold text-stone-900">{r.title}</span>
                  <span className="inline-flex shrink-0 items-center gap-1 rounded-full bg-stone-100 px-2 py-0.5 text-xs font-semibold text-stone-700">
                    <Utensils className="h-3 w-3" aria-hidden />
                    {r.servings}
                  </span>
                </div>
                <p className="mt-0.5 truncate text-xs text-stone-600">{r.location}</p>
              </button>
            ))}
          </div>
        </aside>
      </div>
    </Section>
  )
}
