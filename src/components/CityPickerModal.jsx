import { useEffect, useMemo, useRef, useState } from 'react'
import { Search, X, MapPin, Clock, Sparkles, Globe, Plane } from 'lucide-react'
import {
  MAP_LOCATIONS,
  DOMESTIC_AIRPORTS,
  ALL_INDIAN_AIRPORTS_COUNT,
} from '../data/mapDestinations'
import { usePreferences } from '../context/PreferencesContext'
import { CityThumbnail } from './CityThumbnail'

const RECOMMENDED_CODES = new Set(['DEL', 'BOM', 'GOI', 'PNQ', 'DXB', 'SIN', 'LHR', 'BKK'])

export function CityPickerModal({
  open,
  title = 'Select city or airport',
  selectedValue = '',
  excludeValue = '',
  defaultTab = 'all',
  onSelect,
  onClose,
}) {
  const [query, setQuery] = useState('')
  const [tab, setTab] = useState(defaultTab) // all | india | international
  const inputRef = useRef(null)
  const { recentCities, addRecentCity } = usePreferences()

  const internationalLocations = useMemo(
    () => MAP_LOCATIONS.filter((item) => item.scope === 'INTERNATIONAL'),
    []
  )

  useEffect(() => {
    if (open) {
      setQuery('')
      setTab(defaultTab || 'all')
      setTimeout(() => inputRef.current?.focus(), 60)
    }
  }, [open, defaultTab])

  useEffect(() => {
    if (!open) return
    const onKey = (e) => {
      if (e.key === 'Escape') onClose()
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [open, onClose])

  const excludeLower = (excludeValue || '').trim().toLowerCase()

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase()
    const baseList =
      tab === 'india'
        ? DOMESTIC_AIRPORTS
        : tab === 'international'
        ? internationalLocations
        : MAP_LOCATIONS

    if (!q) return baseList

    return baseList.filter(
      (item) =>
        item.city.toLowerCase().includes(q) ||
        item.country.toLowerCase().includes(q) ||
        item.code.toLowerCase().includes(q) ||
        item.airport.toLowerCase().includes(q) ||
        (item.state && item.state.toLowerCase().includes(q)) ||
        (item.region && item.region.toLowerCase().includes(q))
    )
  }, [query, tab, internationalLocations])

  const recentEntries = useMemo(
    () =>
      recentCities
        .map((name) =>
          MAP_LOCATIONS.find(
            (c) =>
              c.city.toLowerCase() === name.toLowerCase() ||
              c.code.toLowerCase() === name.toLowerCase()
          )
        )
        .filter(Boolean),
    [recentCities]
  )

  const recommended = useMemo(
    () => MAP_LOCATIONS.filter((c) => RECOMMENDED_CODES.has(c.code)).slice(0, 4),
    []
  )

  if (!open) return null

  const handleChoose = (entry) => {
    if (
      entry.city.toLowerCase() === excludeLower ||
      entry.code.toLowerCase() === excludeLower
    ) {
      return
    }
    addRecentCity(entry.city)
    onSelect(entry)
    onClose()
  }

  const renderRow = (entry) => {
    const isExcluded =
      entry.city.toLowerCase() === excludeLower ||
      entry.code.toLowerCase() === excludeLower
    const selLower = (selectedValue || '').trim().toLowerCase()
    const isSelected =
      entry.city.toLowerCase() === selLower || entry.code.toLowerCase() === selLower

    return (
      <button
        key={`${entry.scope}-${entry.code}-${entry.city}`}
        type="button"
        disabled={isExcluded}
        onClick={() => handleChoose(entry)}
        className={`flex w-full items-center gap-3 rounded-2xl border p-2.5 text-left transition-all ${
          isExcluded
            ? 'cursor-not-allowed border-slate-100 bg-slate-50 opacity-50'
            : isSelected
            ? 'cursor-pointer border-blue-400 bg-blue-50/70'
            : 'cursor-pointer border-transparent hover:border-slate-200 hover:bg-slate-50'
        }`}
      >
        <CityThumbnail
          city={entry.city}
          country={entry.country}
          state={entry.state}
          code={entry.code}
          imageUrl={entry.imageUrl}
          landmarkTitle={entry.landmarkTitle}
          className="h-11 w-11 shrink-0 rounded-xl"
        />
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5">
            <span className="font-bold text-sm text-slate-900 truncate">{entry.city}</span>
            <span className="text-[11px] font-medium text-slate-500 truncate">
              {entry.scope === 'DOMESTIC' && entry.state ? entry.state : entry.country}
            </span>
            {isExcluded && (
              <span className="rounded-full bg-rose-50 px-2 py-0.5 text-[10px] font-semibold text-rose-600">
                Selected
              </span>
            )}
          </div>
          <p className="truncate text-xs text-slate-500">{entry.airport}</p>
        </div>
        <span className="shrink-0 rounded-lg bg-slate-100 px-2 py-1 font-mono text-xs font-extrabold text-slate-700">
          {entry.code}
        </span>
      </button>
    )
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/55 backdrop-blur-sm p-3 sm:p-5"
      role="dialog"
      aria-modal="true"
      aria-label={title}
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose()
      }}
    >
      <div className="flex max-h-[88vh] w-full max-w-2xl flex-col overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-2xl animate-fade-up">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-slate-100 px-5 py-4">
          <div>
            <h2 className="font-display text-lg font-extrabold text-slate-900">{title}</h2>
            <p className="text-xs text-slate-500">
              Search all {ALL_INDIAN_AIRPORTS_COUNT} Indian airports &amp; {internationalLocations.length} worldwide destinations by city, state/UT, airport, or IATA code
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-xl p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-700 cursor-pointer"
            aria-label="Close city picker"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Search Input + Tabs */}
        <div className="border-b border-slate-100 px-5 py-3.5 space-y-3 bg-slate-50/70">
          <div className="flex h-12 items-center gap-2.5 rounded-2xl border border-slate-300 bg-white px-4 focus-within:border-blue-500 focus-within:ring-4 focus-within:ring-blue-500/10">
            <Search className="h-4.5 w-4.5 text-slate-400 shrink-0" />
            <input
              ref={inputRef}
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search PNQ, GOI, LKO, SXR, IXZ, Maharashtra, Tamil Nadu, Dubai..."
              className="w-full bg-transparent text-sm font-medium text-slate-900 placeholder:text-slate-400 focus:outline-none"
            />
            {query && (
              <button
                type="button"
                onClick={() => setQuery('')}
                className="rounded-lg p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-600 cursor-pointer"
                aria-label="Clear search"
              >
                <X className="h-4 w-4" />
              </button>
            )}
          </div>

          <div className="flex flex-wrap items-center gap-1.5">
            {[
              { id: 'all', label: `All (${MAP_LOCATIONS.length})`, icon: Plane },
              { id: 'india', label: `India (${ALL_INDIAN_AIRPORTS_COUNT})`, icon: MapPin },
              { id: 'international', label: `International (${internationalLocations.length})`, icon: Globe },
            ].map((t) => {
              const Icon = t.icon
              return (
                <button
                  key={t.id}
                  type="button"
                  onClick={() => setTab(t.id)}
                  className={`inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs font-bold transition-colors cursor-pointer ${
                    tab === t.id
                      ? 'bg-blue-600 text-white'
                      : 'bg-white text-slate-600 border border-slate-200 hover:bg-slate-100'
                  }`}
                >
                  <Icon className="h-3.5 w-3.5" />
                  {t.label}
                </button>
              )
            })}
          </div>
        </div>

        {/* Scrollable Full List (no slice cap!) */}
        <div className="flex-1 overflow-y-auto px-5 py-4 space-y-5">
          {!query && tab === 'all' && recentEntries.length > 0 && (
            <div>
              <p className="mb-2 flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-slate-500">
                <Clock className="h-3.5 w-3.5 text-slate-400" />
                Recently Searched
              </p>
              <div className="flex flex-wrap gap-2">
                {recentEntries.map((entry) => {
                  const disabled = entry.city.toLowerCase() === excludeLower
                  return (
                    <button
                      key={`${entry.scope}-${entry.code}`}
                      type="button"
                      disabled={disabled}
                      onClick={() => handleChoose(entry)}
                      className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-xs font-semibold transition-colors ${
                        disabled
                          ? 'cursor-not-allowed border-slate-200 bg-slate-100 text-slate-400'
                          : 'cursor-pointer border-slate-200 bg-white text-slate-800 hover:border-blue-300 hover:bg-blue-50 hover:text-blue-700'
                      }`}
                    >
                      <span>{entry.city}</span>
                      <span className="font-mono text-[10px] text-slate-500">{entry.code}</span>
                    </button>
                  )
                })}
              </div>
            </div>
          )}

          {!query && tab === 'all' && recommended.length > 0 && (
            <div>
              <p className="mb-2 flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-slate-500">
                <Sparkles className="h-3.5 w-3.5 text-amber-500" />
                Recommended Hubs
              </p>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                {recommended.map((entry) => {
                  const disabled = entry.city.toLowerCase() === excludeLower
                  return (
                    <button
                      key={`${entry.scope}-${entry.code}`}
                      type="button"
                      disabled={disabled}
                      onClick={() => handleChoose(entry)}
                      className={`group relative overflow-hidden rounded-2xl border aspect-[16/10] text-left transition-all ${
                        disabled ? 'opacity-45 cursor-not-allowed border-slate-200' : 'cursor-pointer border-slate-200 hover:border-blue-400 hover:shadow-md'
                      }`}
                    >
                      <CityThumbnail
                        city={entry.city}
                        country={entry.country}
                        state={entry.state}
                        code={entry.code}
                        imageUrl={entry.imageUrl}
                        landmarkTitle={entry.landmarkTitle}
                        className="h-full w-full transition-transform duration-300 group-hover:scale-105"
                      />
                      <div className="absolute inset-0 bg-gradient-to-t from-slate-950/80 via-slate-950/20 to-transparent" />
                      <div className="absolute bottom-2 left-2.5 right-2.5 text-white">
                        <p className="text-xs font-extrabold leading-tight truncate">{entry.city}</p>
                        <p className="font-mono text-[10px] text-sky-200">{entry.code}</p>
                      </div>
                    </button>
                  )
                })}
              </div>
            </div>
          )}

          <div>
            <p className="mb-2 text-[11px] font-bold uppercase tracking-wider text-slate-500">
              {query
                ? `Matching airports (${filtered.length})`
                : tab === 'india'
                ? `All Indian Airports — 28 States & 8 UTs (${filtered.length})`
                : tab === 'international'
                ? `All International Destinations (${filtered.length})`
                : `All Airports & Countries (${filtered.length})`}
            </p>
            {filtered.length === 0 ? (
              <div className="rounded-2xl border border-dashed border-slate-300 py-10 text-center">
                <p className="text-sm font-semibold text-slate-700">No airports matched &ldquo;{query}&rdquo;</p>
                <p className="mt-1 text-xs text-slate-500">Try PNQ, LKO, SXR, IXZ, IXR, Maharashtra, Assam, or Dubai.</p>
              </div>
            ) : (
              <div className="space-y-1">{filtered.map(renderRow)}</div>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}
