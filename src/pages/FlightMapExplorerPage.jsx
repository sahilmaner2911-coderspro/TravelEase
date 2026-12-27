import { useMemo, useState } from 'react'
import { useNavigate, useSearchParams } from 'react-router-dom'
import {
  SlidersHorizontal,
  ArrowLeft,
  ArrowRight,
  X,
  RotateCcw,
  Luggage,
  ShieldCheck,
  Plane,
  Users,
  Calendar,
} from 'lucide-react'
import {
  buildMapDestinationsData,
  getMapLocation,
  getOriginOptions,
  WORLD_REGIONS,
  REGION_VIEWS,
  INDIAN_STATES_UTS,
  ALL_WORLD_COUNTRIES_COUNT,
  ALL_INDIAN_AIRPORTS_COUNT,
} from '../data/mapDestinations'
import { InteractiveFlightMap } from '../components/InteractiveFlightMap'
import { DateCalendarPicker, formatDisplayDate } from '../components/DateCalendarPicker'
import { TravellersCabinSelector } from '../components/TravellersCabinSelector'
import { CityThumbnail } from '../components/CityThumbnail'
import { DemoBadge } from '../components/DemoBadge'
import { usePreferences } from '../context/PreferencesContext'
import { formatTimeTo12Hour } from '../utils/formatTime'

const DEFAULT_FILTERS = {
  visaTypes: [],
  maxDurationMins: 2400,
  maxPrice: 100000,
  stops: [],
  airlines: [],
  departureTimes: [],
  arrivalTimes: [],
  baggageOnly: false,
  refundableOnly: false,
  sortBy: 'price',
}

const TIME_BUCKETS = ['Early Morning', 'Morning', 'Afternoon', 'Evening', 'Night']

function defaultFutureDate(daysAhead = 14) {
  const d = new Date()
  d.setDate(d.getDate() + daysAhead)
  return d.toISOString().split('T')[0]
}

export function FlightMapExplorerPage({ initialScope = 'INTERNATIONAL' }) {
  const [searchParams, setSearchParams] = useSearchParams()
  const navigate = useNavigate()
  const { formatPrice } = usePreferences()

  const scope = initialScope // 'INTERNATIONAL' | 'DOMESTIC'
  const isIntl = scope === 'INTERNATIONAL'

  const [tripType, setTripType] = useState(searchParams.get('tripType') || 'oneway')
  const [originCity, setOriginCity] = useState(
    searchParams.get('from') || (isIntl ? 'Delhi' : 'Pune')
  )
  const [toQuery, setToQuery] = useState(searchParams.get('to') || 'ANYWHERE')
  const [departDate, setDepartDate] = useState(searchParams.get('date') || '')
  const [returnDate, setReturnDate] = useState(searchParams.get('returnDate') || defaultFutureDate(21))
  const [adults, setAdults] = useState(Number(searchParams.get('adults') || 1))
  const [childrenCount, setChildrenCount] = useState(Number(searchParams.get('children') || 0))
  const [infants, setInfants] = useState(Number(searchParams.get('infants') || 0))
  const [cabinClass, setCabinClass] = useState(searchParams.get('cabinClass') || 'Economy')

  const [selectedCity, setSelectedCity] = useState(
    searchParams.get('to') && searchParams.get('to') !== 'ANYWHERE'
      ? searchParams.get('to')
      : ''
  )
  const [detailMode, setDetailMode] = useState(
    Boolean(searchParams.get('to') && searchParams.get('to') !== 'ANYWHERE')
  )
  const [filters, setFilters] = useState(DEFAULT_FILTERS)
  const [activeRegion, setActiveRegion] = useState('All')
  const [selectedState, setSelectedState] = useState('All')
  const [mobileFiltersOpen, setMobileFiltersOpen] = useState(false)
  const [dateModal, setDateModal] = useState(null) // 'depart' | 'return' | null
  const [paxModalOpen, setPaxModalOpen] = useState(false)

  const totalPax = adults + childrenCount + infants
  const originOptions = useMemo(() => getOriginOptions(scope), [scope])
  const originMeta = useMemo(
    () => getMapLocation(originCity) || originOptions[0],
    [originCity, originOptions]
  )

  const allDestinations = useMemo(
    () =>
      buildMapDestinationsData({
        originCity: originMeta.city,
        scope,
        date: departDate,
        cabinClass,
      }),
    [originMeta.city, scope, departDate, cabinClass]
  )

  const bounds = useMemo(() => {
    if (!allDestinations.length) return { minPrice: 0, maxPrice: 100000, minDur: 60, maxDur: 1500 }
    return {
      minPrice: Math.min(...allDestinations.map((d) => d.startingPrice)),
      maxPrice: Math.max(...allDestinations.map((d) => d.startingPrice)),
      minDur: Math.min(...allDestinations.map((d) => d.minDurationMins)),
      maxDur: Math.max(...allDestinations.map((d) => d.minDurationMins)),
    }
  }, [allDestinations])

  const availableAirlines = useMemo(() => {
    const map = new Map()
    allDestinations.forEach((d) => {
      d.flights.forEach((f) => {
        if (!map.has(f.airlineCode)) {
          map.set(f.airlineCode, { code: f.airlineCode, name: f.provider, count: 0 })
        }
        map.get(f.airlineCode).count += 1
      })
    })
    return Array.from(map.values())
  }, [allDestinations])

  const regionCounts = useMemo(() => {
    const counts = { All: allDestinations.length }
    for (const r of WORLD_REGIONS) {
      if (r === 'All') continue
      counts[r] = allDestinations.filter((d) => d.region === r).length
    }
    return counts
  }, [allDestinations])

  const filteredDestinations = useMemo(() => {
    const q = (toQuery && toQuery !== 'ANYWHERE' ? toQuery : '').trim().toLowerCase()
    const list = allDestinations.filter((d) => {
      if (isIntl && activeRegion !== 'All' && d.region !== activeRegion) return false
      if (!isIntl && selectedState !== 'All' && d.state !== selectedState) return false
      if (
        q &&
        !d.city.toLowerCase().includes(q) &&
        !d.country.toLowerCase().includes(q) &&
        !(d.state && d.state.toLowerCase().includes(q)) &&
        !d.code.toLowerCase().includes(q) &&
        !d.airport.toLowerCase().includes(q)
      ) {
        return false
      }
      if (filters.visaTypes.length > 0 && !filters.visaTypes.includes(d.visaType)) return false
      if (d.minDurationMins > filters.maxDurationMins) return false
      if (d.startingPrice > Math.min(filters.maxPrice, bounds.maxPrice === 0 ? 200000 : filters.maxPrice)) return false
      if (filters.stops.length > 0 && !filters.stops.includes(d.stopsCount >= 2 ? 2 : d.stopsCount)) return false
      if (filters.airlines.length > 0 && !d.airlineCodes.some((c) => filters.airlines.includes(c))) return false
      if (filters.departureTimes.length > 0 && !d.departureBuckets.some((t) => filters.departureTimes.includes(t))) return false
      if (filters.arrivalTimes.length > 0 && !d.arrivalBuckets.some((t) => filters.arrivalTimes.includes(t))) return false
      if (filters.baggageOnly && !d.hasCheckInBaggage) return false
      if (filters.refundableOnly && !d.hasRefundable) return false
      return true
    })

    return [...list].sort((a, b) => {
      if (filters.sortBy === 'duration') return a.minDurationMins - b.minDurationMins
      return a.startingPrice - b.startingPrice
    })
  }, [allDestinations, isIntl, activeRegion, selectedState, toQuery, filters, bounds.maxPrice])

  // Auto-compute map camera view when a specific State/UT is selected in Domestic mode
  const domesticStateView = useMemo(() => {
    if (isIntl || selectedState === 'All') return null
    const matches = allDestinations.filter((d) => d.state === selectedState)
    if (!matches.length) return null
    const avgLat = matches.reduce((s, d) => s + d.lat, 0) / matches.length
    const avgLng = matches.reduce((s, d) => s + d.lng, 0) / matches.length
    return { center: { lat: avgLat, lng: avgLng }, zoom: matches.length === 1 ? 8 : 7 }
  }, [isIntl, selectedState, allDestinations])

  const activeDestination = useMemo(
    () =>
      filteredDestinations.find((d) => d.city.toLowerCase() === selectedCity.toLowerCase()) ||
      allDestinations.find((d) => d.city.toLowerCase() === selectedCity.toLowerCase()) ||
      null,
    [filteredDestinations, allDestinations, selectedCity]
  )

  const toggleArrFilter = (key, val) => {
    setFilters((prev) => {
      const cur = prev[key] || []
      const next = cur.includes(val) ? cur.filter((x) => x !== val) : [...cur, val]
      return { ...prev, [key]: next }
    })
  }

  const handleSearchSubmit = (e) => {
    e.preventDefault()
    const nextParams = new URLSearchParams()
    nextParams.set('from', originCity)
    nextParams.set('to', toQuery || 'ANYWHERE')
    if (departDate) nextParams.set('date', departDate)
    if (tripType === 'roundtrip' && returnDate) nextParams.set('returnDate', returnDate)
    nextParams.set('tripType', tripType)
    nextParams.set('cabinClass', cabinClass)
    nextParams.set('passengers', String(totalPax))
    setSearchParams(nextParams)

    if (toQuery && toQuery !== 'ANYWHERE') {
      const match = allDestinations.find(
        (d) => d.city.toLowerCase().includes(toQuery.trim().toLowerCase()) || d.code.toLowerCase() === toQuery.trim().toLowerCase()
      )
      if (match) {
        setSelectedCity(match.city)
        setDetailMode(true)
      }
    } else {
      setDetailMode(false)
    }
  }

  const handleSelectDest = (dest) => {
    setSelectedCity(dest.city)
  }

  const handleViewFlights = (dest) => {
    setSelectedCity(dest.city)
    setToQuery(dest.city)
    setDetailMode(true)
  }

  const handleBookFlight = (flight) => {
    navigate('/flights/book', {
      state: {
        flight,
        passengers: totalPax,
        adults,
        children: childrenCount,
        infants,
        returnDate: tripType === 'roundtrip' ? returnDate : '',
        tripType,
      },
    })
  }

  const resetFilters = () => {
    setFilters({ ...DEFAULT_FILTERS, maxPrice: bounds.maxPrice || 200000, maxDurationMins: bounds.maxDur || 2400 })
    setActiveRegion('All')
    setSelectedState('All')
    setToQuery('ANYWHERE')
    setDetailMode(false)
    setSelectedCity('')
  }

  const filterPanelContent = (
    <div className="space-y-5 text-xs">
      <div className="flex items-center justify-between border-b border-slate-100 pb-2.5">
        <span className="font-display text-sm font-extrabold text-slate-900">Filters</span>
        <button
          type="button"
          onClick={resetFilters}
          className="inline-flex items-center gap-1 text-[11px] font-bold text-blue-600 hover:underline cursor-pointer"
        >
          <RotateCcw className="h-3 w-3" /> Reset
        </button>
      </div>

      {/* Visa & Documents (International) */}
      {isIntl && (
        <div>
          <p className="mb-2 font-bold text-slate-900">Visa &amp; Documents</p>
          <div className="space-y-1.5">
            {['Visa on Arrival', 'E-visa', 'Pre-apply'].map((v) => (
              <label key={v} className="flex items-center gap-2 text-slate-700 font-medium cursor-pointer">
                <input
                  type="checkbox"
                  checked={filters.visaTypes.includes(v)}
                  onChange={() => toggleArrFilter('visaTypes', v)}
                  className="rounded accent-blue-600"
                />
                {v}
              </label>
            ))}
          </div>
          <p className="mt-1.5 text-[10px] text-slate-400">
            Informational only — verify with official embassy sources.
          </p>
        </div>
      )}

      {/* Flight Duration */}
      <div className="border-t border-slate-100 pt-4">
        <p className="mb-1.5 font-bold text-slate-900">Flight Duration</p>
        <input
          type="range"
          min={bounds.minDur}
          max={Math.max(bounds.maxDur, bounds.minDur + 60)}
          step={30}
          value={Math.min(filters.maxDurationMins, Math.max(bounds.maxDur, bounds.minDur + 60))}
          onChange={(e) => setFilters((p) => ({ ...p, maxDurationMins: Number(e.target.value) }))}
          className="w-full accent-blue-600 cursor-pointer"
        />
        <div className="mt-1 flex justify-between text-[10.5px] font-medium text-slate-500 tabular-nums">
          <span>{Math.floor(bounds.minDur / 60)}h {bounds.minDur % 60}m</span>
          <span>≤ {Math.floor(Math.min(filters.maxDurationMins, bounds.maxDur) / 60)}h {Math.min(filters.maxDurationMins, bounds.maxDur) % 60}m</span>
        </div>
      </div>

      {/* One Way Price */}
      <div className="border-t border-slate-100 pt-4">
        <p className="mb-1.5 font-bold text-slate-900">One Way Price</p>
        <input
          type="range"
          min={bounds.minPrice}
          max={Math.max(bounds.maxPrice, bounds.minPrice + 500)}
          step={500}
          value={Math.min(filters.maxPrice, Math.max(bounds.maxPrice, bounds.minPrice + 500))}
          onChange={(e) => setFilters((p) => ({ ...p, maxPrice: Number(e.target.value) }))}
          className="w-full accent-blue-600 cursor-pointer"
        />
        <div className="mt-1 flex justify-between text-[10.5px] font-medium text-slate-500 tabular-nums">
          <span>{formatPrice(bounds.minPrice, { showApprox: true })}</span>
          <span>{formatPrice(Math.min(filters.maxPrice, bounds.maxPrice), { showApprox: true })}</span>
        </div>
      </div>

      {/* Stops */}
      <div className="border-t border-slate-100 pt-4">
        <p className="mb-2 font-bold text-slate-900">Stops</p>
        <div className="space-y-1.5">
          {[
            { val: 0, label: 'Non Stop' },
            { val: 1, label: '1 Stop' },
            { val: 2, label: '1+ Stop' },
          ].map((s) => (
            <label key={s.val} className="flex items-center gap-2 font-medium text-slate-700 cursor-pointer">
              <input
                type="checkbox"
                checked={filters.stops.includes(s.val)}
                onChange={() => toggleArrFilter('stops', s.val)}
                className="rounded accent-blue-600"
              />
              {s.label}
            </label>
          ))}
        </div>
      </div>

      {/* Popular Filters */}
      <div className="border-t border-slate-100 pt-4 space-y-2">
        <p className="font-bold text-slate-900">Popular Filters</p>
        <label className="flex items-center gap-2 font-medium text-slate-700 cursor-pointer">
          <input
            type="checkbox"
            checked={filters.baggageOnly}
            onChange={(e) => setFilters((p) => ({ ...p, baggageOnly: e.target.checked }))}
            className="rounded accent-blue-600"
          />
          <Luggage className="h-3.5 w-3.5 text-slate-400" /> Check-in Baggage
        </label>
        <label className="flex items-center gap-2 font-medium text-slate-700 cursor-pointer">
          <input
            type="checkbox"
            checked={filters.refundableOnly}
            onChange={(e) => setFilters((p) => ({ ...p, refundableOnly: e.target.checked }))}
            className="rounded accent-blue-600"
          />
          <ShieldCheck className="h-3.5 w-3.5 text-slate-400" /> Refundable Tickets
        </label>
      </div>

      {/* Airlines */}
      <div className="border-t border-slate-100 pt-4">
        <p className="mb-2 font-bold text-slate-900">Airlines</p>
        <div className="space-y-1.5 max-h-40 overflow-y-auto pr-1">
          {availableAirlines.map((a) => (
            <label key={a.code} className="flex items-center justify-between gap-2 font-medium text-slate-700 cursor-pointer">
              <span className="flex items-center gap-2 truncate">
                <input
                  type="checkbox"
                  checked={filters.airlines.includes(a.code)}
                  onChange={() => toggleArrFilter('airlines', a.code)}
                  className="rounded accent-blue-600"
                />
                <span className="truncate">{a.name}</span>
              </span>
              <span className="text-[10px] text-slate-400 tabular-nums">{a.count}</span>
            </label>
          ))}
        </div>
      </div>

      {/* Departure Time */}
      <div className="border-t border-slate-100 pt-4">
        <p className="mb-2 font-bold text-slate-900">Departure Time</p>
        <div className="flex flex-wrap gap-1">
          {TIME_BUCKETS.map((b) => (
            <button
              key={b}
              type="button"
              onClick={() => toggleArrFilter('departureTimes', b)}
              className={`rounded-md border px-2 py-1 text-[10px] font-semibold cursor-pointer ${
                filters.departureTimes.includes(b)
                  ? 'border-blue-600 bg-blue-600 text-white'
                  : 'border-slate-200 bg-slate-50 text-slate-600 hover:bg-slate-100'
              }`}
            >
              {b}
            </button>
          ))}
        </div>
      </div>

      {/* Arrival Time */}
      <div className="border-t border-slate-100 pt-4">
        <p className="mb-2 font-bold text-slate-900">Arrival Time</p>
        <div className="flex flex-wrap gap-1">
          {TIME_BUCKETS.map((b) => (
            <button
              key={b}
              type="button"
              onClick={() => toggleArrFilter('arrivalTimes', b)}
              className={`rounded-md border px-2 py-1 text-[10px] font-semibold cursor-pointer ${
                filters.arrivalTimes.includes(b)
                  ? 'border-blue-600 bg-blue-600 text-white'
                  : 'border-slate-200 bg-slate-50 text-slate-600 hover:bg-slate-100'
              }`}
            >
              {b}
            </button>
          ))}
        </div>
      </div>
    </div>
  )

  return (
    <div className="flex flex-col bg-slate-100 min-h-[calc(100vh-96px)]">
      {/* Dark Navy Top Search Strip (closely mirrors reference screenshot) */}
      <div className="bg-[#061428] text-white border-b border-slate-800 px-3 py-3 sm:px-5">
        <form
          onSubmit={handleSearchSubmit}
          className="mx-auto flex max-w-[1600px] flex-wrap items-center gap-2.5"
        >
          {/* Domestic / International Mode Switch */}
          <div className="inline-flex rounded-lg border border-white/15 bg-white/5 p-0.5 shrink-0">
            <button
              type="button"
              onClick={() => navigate('/flights/domestic')}
              className={`rounded-md px-2.5 py-1.5 text-[11px] font-bold transition-colors cursor-pointer ${
                !isIntl ? 'bg-emerald-500 text-white' : 'text-slate-300 hover:text-white'
              }`}
            >
              Domestic
            </button>
            <button
              type="button"
              onClick={() => navigate('/flights/international')}
              className={`rounded-md px-2.5 py-1.5 text-[11px] font-bold transition-colors cursor-pointer ${
                isIntl ? 'bg-blue-600 text-white' : 'text-slate-300 hover:text-white'
              }`}
            >
              International
            </button>
          </div>

          {/* Trip Type */}
          <label className="flex flex-col rounded-lg bg-white/10 px-3 py-1.5 min-w-[115px] hover:bg-white/15 transition-colors">
            <span className="text-[9.5px] font-bold uppercase tracking-wider text-sky-400">Trip Type</span>
            <select
              value={tripType}
              onChange={(e) => setTripType(e.target.value)}
              className="bg-transparent text-xs font-bold text-white focus:outline-none cursor-pointer"
            >
              <option value="oneway" className="text-slate-900">One Way</option>
              <option value="roundtrip" className="text-slate-900">Round Trip</option>
            </select>
          </label>

          {/* From */}
          <label className="flex flex-col rounded-lg bg-white/10 px-3 py-1.5 min-w-[155px] flex-1 max-w-[220px] hover:bg-white/15 transition-colors">
            <span className="text-[9.5px] font-bold uppercase tracking-wider text-sky-400">From</span>
            <select
              value={originMeta.city}
              onChange={(e) => {
                setOriginCity(e.target.value)
                setSelectedCity('')
                setDetailMode(false)
              }}
              className="bg-transparent text-xs font-bold text-white focus:outline-none cursor-pointer"
            >
              {originOptions.map((o) => (
                <option key={o.code} value={o.city} className="text-slate-900">
                  {o.city}, {o.country} ({o.code})
                </option>
              ))}
            </select>
          </label>

          {/* To / Anywhere */}
          <label className="flex flex-col rounded-lg bg-white/10 px-3 py-1.5 min-w-[140px] flex-1 max-w-[210px] hover:bg-white/15 transition-colors">
            <span className="text-[9.5px] font-bold uppercase tracking-wider text-sky-400">To</span>
            <input
              type="text"
              value={toQuery}
              onChange={(e) => {
                setToQuery(e.target.value)
                if (!e.target.value || e.target.value.toUpperCase() === 'ANYWHERE') {
                  setDetailMode(false)
                }
              }}
              placeholder="ANYWHERE"
              className="bg-transparent text-xs font-bold text-white placeholder:text-slate-300 focus:outline-none uppercase"
            />
          </label>

          {/* Departure */}
          <button
            type="button"
            onClick={() => setDateModal('depart')}
            className="flex flex-col items-start rounded-lg bg-white/10 px-3 py-1.5 min-w-[125px] hover:bg-white/15 transition-colors cursor-pointer"
          >
            <span className="flex items-center gap-1 text-[9.5px] font-bold uppercase tracking-wider text-sky-400">
              <Calendar className="h-2.5 w-2.5" /> Departure
            </span>
            <span className="text-xs font-bold text-white tabular-nums">
              {departDate ? formatDisplayDate(departDate).day : 'Anytime'}
            </span>
          </button>

          {/* Return (Round trip only) */}
          {tripType === 'roundtrip' && (
            <button
              type="button"
              onClick={() => setDateModal('return')}
              className="flex flex-col items-start rounded-lg bg-white/10 px-3 py-1.5 min-w-[125px] hover:bg-white/15 transition-colors cursor-pointer"
            >
              <span className="text-[9.5px] font-bold uppercase tracking-wider text-amber-300">Return</span>
              <span className="text-xs font-bold text-white tabular-nums">
                {formatDisplayDate(returnDate).day}
              </span>
            </button>
          )}

          {/* Travellers / Cabin */}
          <button
            type="button"
            onClick={() => setPaxModalOpen(true)}
            className="flex flex-col items-start rounded-lg bg-white/10 px-3 py-1.5 min-w-[125px] hover:bg-white/15 transition-colors cursor-pointer"
          >
            <span className="flex items-center gap-1 text-[9.5px] font-bold uppercase tracking-wider text-sky-400">
              <Users className="h-2.5 w-2.5" /> Cabin &amp; Pax
            </span>
            <span className="text-xs font-bold text-white truncate max-w-[140px]">
              {totalPax} Pax · {cabinClass}
            </span>
          </button>

          <button
            type="submit"
            className="rounded-full bg-gradient-to-r from-sky-400 to-blue-600 px-7 py-2.5 text-xs font-extrabold uppercase tracking-wider text-white shadow-lg shadow-blue-500/30 hover:from-sky-500 hover:to-blue-700 cursor-pointer"
          >
            Search
          </button>
        </form>

        {/* Region Filter Pills (International Explorer — all ~195 countries) */}
        {isIntl && (
          <div className="mx-auto mt-2.5 flex max-w-[1600px] items-center gap-1.5 overflow-x-auto no-scrollbar pb-0.5">
            {WORLD_REGIONS.map((region) => {
              const active = activeRegion === region
              return (
                <button
                  key={region}
                  type="button"
                  onClick={() => {
                    setActiveRegion(region)
                    setSelectedCity('')
                    setDetailMode(false)
                    setToQuery('ANYWHERE')
                  }}
                  className={`inline-flex shrink-0 items-center gap-1.5 rounded-full border px-3 py-1 text-[11px] font-bold transition-all cursor-pointer ${
                    active
                      ? 'border-sky-400 bg-sky-500 text-white shadow-sm'
                      : 'border-white/15 bg-white/5 text-slate-200 hover:bg-white/15'
                  }`}
                >
                  <span>{region}</span>
                  <span className={`rounded-full px-1.5 text-[10px] tabular-nums ${active ? 'bg-white/25 text-white' : 'bg-white/10 text-slate-300'}`}>
                    {regionCounts[region] ?? 0}
                  </span>
                </button>
              )
            })}
            <span className="ml-auto hidden xl:inline text-[10.5px] font-medium text-sky-300/90 whitespace-nowrap">
              {ALL_WORLD_COUNTRIES_COUNT} countries cataloged
            </span>
          </div>
        )}

        {/* State / UT Filter Row (Domestic India Explorer — all 28 states & 8 UTs) */}
        {!isIntl && (
          <div className="mx-auto mt-2.5 flex max-w-[1600px] flex-wrap items-center gap-2 pb-0.5">
            <label className="inline-flex items-center gap-2 rounded-full border border-emerald-400/35 bg-white/10 px-3 py-1 text-[11px] font-bold text-white">
              <span className="text-emerald-300">State / UT:</span>
              <select
                value={selectedState}
                onChange={(e) => {
                  setSelectedState(e.target.value)
                  setSelectedCity('')
                  setDetailMode(false)
                  setToQuery('ANYWHERE')
                }}
                aria-label="Filter by Indian state or union territory"
                className="bg-transparent text-xs font-bold text-white focus:outline-none cursor-pointer"
              >
                <option value="All" className="text-slate-900">All 28 States &amp; 8 UTs ({ALL_INDIAN_AIRPORTS_COUNT})</option>
                {INDIAN_STATES_UTS.map((st) => (
                  <option key={st} value={st} className="text-slate-900">
                    {st}
                  </option>
                ))}
              </select>
            </label>

            {['Maharashtra', 'Tamil Nadu', 'Uttar Pradesh', 'Assam', 'Rajasthan', 'Kerala', 'Goa'].map((st) => (
              <button
                key={st}
                type="button"
                onClick={() => {
                  setSelectedState(st)
                  setSelectedCity('')
                  setDetailMode(false)
                  setToQuery('ANYWHERE')
                }}
                className={`rounded-full border px-2.5 py-1 text-[10.5px] font-bold transition-colors cursor-pointer ${
                  selectedState === st
                    ? 'border-emerald-400 bg-emerald-500 text-white'
                    : 'border-white/15 bg-white/5 text-slate-200 hover:bg-white/15'
                }`}
              >
                {st}
              </button>
            ))}

            <span className="ml-auto hidden xl:inline text-[10.5px] font-medium text-emerald-300/90 whitespace-nowrap">
              {ALL_INDIAN_AIRPORTS_COUNT} operational airports · 28 States + 8 UTs
            </span>
          </div>
        )}
      </div>

      {/* Main 3-Column Split Layout — SINGLE InteractiveFlightMap with explicit height so it always auto-loads */}
      <div className="flex flex-col lg:flex-row lg:h-[calc(100vh-170px)] lg:min-h-[580px] w-full lg:overflow-hidden">
        {/* Desktop Left Filters Sidebar */}
        <aside className="hidden lg:block lg:order-1 w-[225px] xl:w-[245px] shrink-0 overflow-y-auto border-r border-slate-200 bg-white p-4">
          {filterPanelContent}
        </aside>

        {/* Middle Scrollable Destination / Flight List */}
        <section className="order-2 lg:order-2 w-full lg:w-[360px] xl:w-[395px] shrink-0 flex flex-col border-r border-slate-200 bg-white lg:h-full lg:overflow-hidden">
          <div className="flex items-center justify-between gap-2 border-b border-slate-200 px-4 py-3 bg-white">
            <div className="min-w-0">
              {detailMode && activeDestination ? (
                <button
                  type="button"
                  onClick={() => {
                    setDetailMode(false)
                    setToQuery('ANYWHERE')
                  }}
                  className="inline-flex items-center gap-1 text-xs font-bold text-blue-600 hover:underline cursor-pointer"
                >
                  <ArrowLeft className="h-3.5 w-3.5" />
                  All destinations from {originMeta.city}
                </button>
              ) : (
                <h1 className="truncate font-display text-sm font-extrabold text-slate-900">
                  Flights from {originMeta.city} to
                </h1>
              )}
              <div className="mt-0.5 flex flex-wrap items-center gap-x-2 gap-y-0.5">
                <span className="text-[11px] text-slate-500 tabular-nums">
                  {detailMode && activeDestination
                    ? `${originMeta.city} → ${activeDestination.city}${activeDestination.distanceLabel ? ` • ${activeDestination.distanceLabel}` : ''} · ${activeDestination.flightCount} flights`
                    : activeDestination?.distanceLabel
                    ? `${originMeta.city} → ${activeDestination.city} • ${activeDestination.distanceLabel}`
                    : `${filteredDestinations.length} destinations`}
                </span>
                <DemoBadge label="Demo fares" />
              </div>
            </div>

            <div className="flex items-center gap-1.5 shrink-0">
              <button
                type="button"
                onClick={() => setMobileFiltersOpen(true)}
                className="lg:hidden inline-flex items-center gap-1 rounded-lg border border-slate-300 bg-slate-50 px-2.5 py-1.5 text-[11px] font-bold text-slate-700 cursor-pointer"
              >
                <SlidersHorizontal className="h-3.5 w-3.5" />
                Filters
              </button>
              <select
                value={filters.sortBy}
                onChange={(e) => setFilters((p) => ({ ...p, sortBy: e.target.value }))}
                aria-label="Sort results"
                className="rounded-lg border border-slate-300 bg-white px-2 py-1.5 text-[11px] font-semibold text-slate-700 focus:outline-none cursor-pointer"
              >
                <option value="price">Sort: Price</option>
                <option value="duration">Sort: Duration</option>
              </select>
            </div>
          </div>

          <div className="flex-1 overflow-y-auto divide-y divide-slate-100">
            {detailMode && activeDestination ? (
              activeDestination.flights.length === 0 ? (
                <div className="p-8 text-center text-xs text-slate-500">
                  No demo flights matched this destination.
                </div>
              ) : (
                activeDestination.flights.map((flight) => (
                  <article key={flight.id} className="p-4 hover:bg-blue-50/40 transition-colors">
                    <div className="flex items-center justify-between gap-2">
                      <div className="flex items-center gap-2">
                        <span
                          className="flex h-8 w-8 items-center justify-center rounded-lg text-[10px] font-extrabold"
                          style={{ backgroundColor: flight.airlineBg, color: flight.airlineColor }}
                        >
                          {flight.airlineCode}
                        </span>
                        <div>
                          <p className="text-xs font-extrabold text-slate-900">{flight.provider}</p>
                          <p className="text-[10.5px] text-slate-500 font-mono">{flight.code} · {flight.cabin}</p>
                        </div>
                      </div>
                      <p className="font-display text-base font-extrabold text-blue-700 tabular-nums">
                        {formatPrice(flight.price, { showApprox: true })}
                      </p>
                    </div>
                    <div className="mt-2.5 flex items-center justify-between text-xs text-slate-700">
                      <span className="font-bold tabular-nums">{formatTimeTo12Hour(flight.depart)} ({flight.fromCode})</span>
                      <span className="text-[10.5px] text-slate-500 tabular-nums">
                        {flight.duration}
                        {flight.distanceLabel ? ` • ${flight.distanceLabel}` : ''} · {flight.stops}
                      </span>
                      <span className="font-bold tabular-nums">{formatTimeTo12Hour(flight.arrive)} ({flight.toCode})</span>
                    </div>
                    <div className="mt-2.5 flex items-center justify-between gap-2">
                      <span className="text-[10.5px] text-slate-500 truncate">{flight.baggage}</span>
                      <button
                        type="button"
                        onClick={() => handleBookFlight(flight)}
                        className="inline-flex shrink-0 items-center gap-1 rounded-lg bg-blue-600 px-3 py-1.5 text-[11px] font-bold text-white hover:bg-blue-700 cursor-pointer"
                      >
                        Select <ArrowRight className="h-3 w-3" />
                      </button>
                    </div>
                  </article>
                ))
              )
            ) : filteredDestinations.length === 0 ? (
              <div className="p-8 text-center">
                <Plane className="mx-auto h-8 w-8 text-slate-300" />
                <p className="mt-2 text-sm font-bold text-slate-700">No destinations match filters</p>
                <p className="mt-1 text-xs text-slate-500">Reset filters or raise the max price slider.</p>
                <button
                  type="button"
                  onClick={resetFilters}
                  className="mt-4 rounded-xl bg-blue-600 px-4 py-2 text-xs font-bold text-white hover:bg-blue-700 cursor-pointer"
                >
                  Clear All Filters
                </button>
              </div>
            ) : (
              filteredDestinations.map((dest) => {
                const isSelected = selectedCity.toLowerCase() === dest.city.toLowerCase()
                return (
                  <button
                    key={dest.code}
                    type="button"
                    onClick={() => handleSelectDest(dest)}
                    className={`flex w-full items-center gap-3 p-3.5 text-left transition-colors cursor-pointer ${
                      isSelected ? 'bg-blue-50/90 border-l-4 border-l-blue-600' : 'hover:bg-slate-50'
                    }`}
                  >
                    <CityThumbnail
                      city={dest.city}
                      country={dest.country}
                      state={dest.state}
                      code={dest.code}
                      imageUrl={dest.imageUrl}
                      landmarkTitle={dest.landmarkTitle}
                      className="h-14 w-16 shrink-0 rounded-lg"
                    />
                    <div className="min-w-0 flex-1">
                      <h2 className="truncate font-display text-sm font-extrabold text-slate-900">
                        {dest.city}, {isIntl ? dest.country : `${dest.state} (${dest.code})`}
                      </h2>
                      <p className="mt-0.5 text-[11px] text-slate-500 truncate tabular-nums">
                        {dest.stopsLabel} · {dest.durationLabel}
                        {dest.distanceLabel ? ` • ${dest.distanceLabel}` : ''}
                      </p>
                      <div className="mt-1 flex items-center gap-1.5">
                        {isIntl && (
                          <span className="rounded bg-indigo-50 px-1.5 py-0.5 text-[10px] font-bold text-indigo-700">
                            {dest.visaType}
                          </span>
                        )}
                        <span
                          onClick={(e) => {
                            e.stopPropagation()
                            handleViewFlights(dest)
                          }}
                          className="text-[10.5px] font-bold text-blue-600 hover:underline"
                        >
                          View {dest.flightCount} flights →
                        </span>
                      </div>
                    </div>
                    <div className="text-right shrink-0">
                      <p className="text-[10px] text-slate-400">starting</p>
                      <p className="font-display text-sm font-extrabold text-slate-900 tabular-nums">
                        {formatPrice(dest.startingPrice, { showApprox: true })}
                      </p>
                    </div>
                  </button>
                )
              })
            )}
          </div>
        </section>

        {/* Single Interactive World / India Map (top on mobile, right ~60-65% on desktop) */}
        <div className="order-1 lg:order-3 h-[360px] w-full shrink-0 border-b lg:border-b-0 border-slate-200 lg:h-full lg:flex-1 lg:min-w-0">
          <InteractiveFlightMap
            origin={originMeta}
            destinations={filteredDestinations}
            selectedCity={selectedCity}
            scope={scope}
            activeRegion={isIntl ? activeRegion : selectedState}
            regionView={isIntl ? REGION_VIEWS[activeRegion] : domesticStateView}
            onSelectDestination={handleSelectDest}
            onViewFlights={handleViewFlights}
          />
        </div>
      </div>

      {/* Mobile Collapsible Filters Drawer */}
      {mobileFiltersOpen && (
        <div
          className="fixed inset-0 z-50 flex lg:hidden bg-slate-950/50 backdrop-blur-sm"
          onClick={(e) => {
            if (e.target === e.currentTarget) setMobileFiltersOpen(false)
          }}
        >
          <div className="h-full w-80 max-w-[85vw] overflow-y-auto bg-white p-5 shadow-2xl">
            <div className="mb-3 flex items-center justify-between">
              <span className="font-display text-base font-extrabold text-slate-900">Filter Flights</span>
              <button
                type="button"
                onClick={() => setMobileFiltersOpen(false)}
                className="rounded-lg p-1 text-slate-400 hover:bg-slate-100 cursor-pointer"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            {filterPanelContent}
            <button
              type="button"
              onClick={() => setMobileFiltersOpen(false)}
              className="mt-5 w-full rounded-xl bg-blue-600 py-2.5 text-sm font-bold text-white cursor-pointer"
            >
              Show {filteredDestinations.length} Destinations
            </button>
          </div>
        </div>
      )}

      {/* Calendar & Travellers Modals */}
      <DateCalendarPicker
        open={Boolean(dateModal)}
        title={dateModal === 'return' ? 'Select return date' : 'Select departure date'}
        value={dateModal === 'return' ? returnDate : departDate}
        minDate={dateModal === 'return' && departDate ? departDate : ''}
        compareDate={dateModal === 'return' ? departDate : tripType === 'roundtrip' ? returnDate : ''}
        onSelect={(iso) => {
          if (dateModal === 'return') {
            setReturnDate(iso)
          } else {
            setDepartDate(iso)
            if (returnDate && returnDate < iso) setReturnDate(iso)
          }
        }}
        onClose={() => setDateModal(null)}
      />

      <TravellersCabinSelector
        open={paxModalOpen}
        adults={adults}
        childrenCount={childrenCount}
        infants={infants}
        cabinClass={cabinClass}
        onChange={({ adults: a, children: c, infants: inf, cabinClass: cls }) => {
          setAdults(a)
          setChildrenCount(c)
          setInfants(inf)
          setCabinClass(cls)
        }}
        onClose={() => setPaxModalOpen(false)}
      />
    </div>
  )
}

