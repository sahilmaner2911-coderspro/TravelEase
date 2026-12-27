import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { Link, useNavigate, useSearchParams } from 'react-router-dom'
import { Plane, Bus, TrainFront, Building2, SlidersHorizontal, ArrowUpDown, Globe, Sun, Moon } from 'lucide-react'
import { SearchWidget } from '../components/SearchWidget'
import { ListingCard } from '../components/ListingCard'
import { FlightCard } from '../components/FlightCard'
import { FlightFiltersSidebar } from '../components/FlightFiltersSidebar'
import { DatePriceStrip } from '../components/DatePriceStrip'
import { BookingModal } from '../components/BookingModal'
import { HotelSearchBar } from '../components/hotels/HotelSearchBar'
import { HotelFiltersSidebar } from '../components/hotels/HotelFiltersSidebar'
import { HotelResultCard } from '../components/hotels/HotelResultCard'
import { HotelDetailsModal } from '../components/hotels/HotelDetailsModal'
import { LoadingState, EmptyState, ErrorState } from '../components/StateViews'
import { flightsApi, searchApi, lookupCityCoords } from '../services/api'
import { classifyFlightRoute } from '../data/flightData'
import { generateHotelsForCity, calculateNights } from '../data/hotelsData'
import { calculateRouteDistance } from '../utils/distance'
import { getTravelPeriod } from '../utils/travelPeriod'

const MODE_META = {
  flights: {
    title: 'Flights',
    subtitle: 'Compare route-matched flights across 15 domestic & international airlines.',
    icon: Plane,
  },
  bus: {
    title: 'Bus Tickets',
    subtitle: 'AC sleeper, Volvo & express intercity coaches across India.',
    icon: Bus,
  },
  trains: {
    title: 'Trains',
    subtitle: 'Superfast, Shatabdi & coastal rail journeys across India.',
    icon: TrainFront,
  },
  hotels: {
    title: 'Hotels & Resorts',
    subtitle: 'Coastal resorts, heritage havelis & mountain lodges across India.',
    icon: Building2,
  },
}

const DEFAULT_FLIGHT_FILTERS = {
  checkInBaggage: false,
  morningNonStop: false,
  freeSeatSelection: false,
  stops: [],
  hideNearbyAirports: false,
  studentFaresOnly: false,
  maxPrice: 200000,
  airlines: [],
  fromAirports: [],
  toAirports: [],
  maxDurationMins: 1200,
  departureTimes: [],
  arrivalTimes: [],
  refundableOnly: false,
  freeCancellationOnly: false,
  extraBaggageOnly: false,
  dayNight: 'all',
  sortBy: 'recommended',
}

const MODE_ROUTES = {
  flights: '/flights',
  bus: '/bus',
  trains: '/trains',
  hotels: '/hotels',
}

function normalizeMode(rawMode) {
  const m = String(rawMode || '').trim().toLowerCase()
  if (m === 'flight' || m === 'flights') return 'flights'
  if (m === 'bus' || m === 'buses') return 'bus'
  if (m === 'train' || m === 'trains') return 'trains'
  if (m === 'hotel' || m === 'hotels') return 'hotels'
  return 'flights'
}

function defaultFutureDate(daysAhead = 14) {
  const d = new Date()
  d.setDate(d.getDate() + daysAhead)
  return d.toISOString().split('T')[0]
}

export function SearchResultsPage({ mode: rawMode = 'flights' }) {
  const [searchParams, setSearchParams] = useSearchParams()
  const navigate = useNavigate()
  const mode = normalizeMode(rawMode)
  const meta = MODE_META[mode]
  const Icon = meta.icon
  const isFlight = mode === 'flights'
  const isHotel = mode === 'hotels'

  const from = searchParams.get('from') ?? (isHotel ? '' : 'Pune')
  const to = searchParams.get('to') ?? 'Goa'
  const date = searchParams.get('date') ?? defaultFutureDate(14)
  const checkOut = searchParams.get('checkOut') ?? defaultFutureDate(16)
  const returnDate = searchParams.get('returnDate') ?? ''
  const tripType = searchParams.get('tripType') ?? 'oneway'
  const cabinClass = searchParams.get('cabinClass') ?? 'Economy'
  const adults = Number(searchParams.get('adults') || (isHotel ? 2 : 1))
  const childrenCount = Number(searchParams.get('children') || 0)
  const infants = Number(searchParams.get('infants') || 0)
  const rooms = Math.max(1, Number(searchParams.get('rooms') || 1))
  const nights = isHotel ? calculateNights(date, checkOut) : 1
  const passengers = Number(searchParams.get('passengers') || (adults + childrenCount + infants) || 2)
  const routeClassification = isFlight ? classifyFlightRoute(from, to) : null
  const modeDistance =
    mode !== 'hotels'
      ? calculateRouteDistance(lookupCityCoords(from), lookupCityCoords(to), mode)
      : null

  const [results, setResults] = useState([])
  const [calendarPrices, setCalendarPrices] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const [simulateMode, setSimulateMode] = useState('normal') // normal | empty | error
  const requestSeqRef = useRef(0)

  // Legacy Bus/Train/Hotel filters
  const [sortBy, setSortBy] = useState('price')
  const [maxPrice, setMaxPrice] = useState(10000)
  const [dayNightFilter, setDayNightFilter] = useState('all')
  const [selectedItem, setSelectedItem] = useState(null)
  const [hotelSelection, setHotelSelection] = useState(null)
  const [hotelDetails, setHotelDetails] = useState(null)
  const [hotelFilters, setHotelFilters] = useState({
    maxPrice: 12000,
    stars: [],
    minRating: 0,
    propertyTypes: [],
    amenities: [],
    sortBy: 'recommended',
  })

  // Reset mode-specific transient state cleanly when switching travel mode tabs
  useEffect(() => {
    setDayNightFilter('all')
    setSelectedItem(null)
    setHotelSelection(null)
    setHotelDetails(null)
    setResults([])
    setCalendarPrices([])
    setError(null)
    setSimulateMode('normal')
  }, [mode])

  // Advanced Flight filters
  const [flightFilters, setFlightFilters] = useState(DEFAULT_FLIGHT_FILTERS)

  const runSearch = useCallback(async () => {
    const seq = ++requestSeqRef.current
    setLoading(true)
    setError(null)
    try {
      if (isFlight) {
        const [flightRes, calRes] = await Promise.all([
          flightsApi.search({ from, to, date, cabinClass, passengers, simulate: simulateMode }),
          flightsApi.getCalendarPrices({ from, to, date, cabinClass }),
        ])
        if (seq !== requestSeqRef.current) return
        setResults(flightRes.data)
        setCalendarPrices(calRes.data)
        const maxFound = flightRes.data.length
          ? Math.max(...flightRes.data.map((f) => f.price))
          : 200000
        setFlightFilters((prev) => ({
          ...DEFAULT_FLIGHT_FILTERS,
          sortBy: prev.sortBy,
          maxPrice: maxFound,
        }))
      } else if (isHotel) {
        const hotelList = generateHotelsForCity(to || 'Goa')
        if (seq !== requestSeqRef.current) return
        setResults(hotelList)
        setCalendarPrices([])
        const maxFound = hotelList.length
          ? Math.max(...hotelList.map((h) => h.pricePerNight))
          : 12000
        setHotelFilters((prev) => ({
          ...prev,
          maxPrice: Math.max(prev.maxPrice, maxFound),
        }))
      } else {
        const res = await searchApi.search({
          mode,
          from,
          to,
          date,
          passengers,
          simulate: simulateMode,
        })
        if (seq !== requestSeqRef.current) return
        setResults(res.data)
        setCalendarPrices([])
      }
    } catch (err) {
      if (seq !== requestSeqRef.current) return
      setError(err.message || 'Unable to load search results.')
      setResults([])
    } finally {
      if (seq === requestSeqRef.current) {
        setLoading(false)
      }
    }
  }, [isFlight, isHotel, mode, from, to, date, cabinClass, passengers, simulateMode])

  useEffect(() => {
    runSearch()
  }, [runSearch])

  const handleModeChange = (nextRawMode, overrides = {}) => {
    const targetMode = normalizeMode(nextRawMode)
    if (targetMode === mode) return
    const nextFrom = overrides.from ?? from ?? 'Pune'
    const nextTo = overrides.to ?? to ?? 'Goa'
    const next = new URLSearchParams()
    if (targetMode !== 'hotels') next.set('from', nextFrom)
    next.set('to', nextTo)
    if (date) next.set('date', date)
    next.set('passengers', String(passengers || 2))
    if (targetMode === 'flights') {
      next.set('tripType', tripType || 'oneway')
      next.set('cabinClass', cabinClass || 'Economy')
      next.set('adults', String(Math.max(1, adults || 1)))
      next.set('children', String(childrenCount || 0))
      next.set('infants', String(infants || 0))
    }
    navigate(`${MODE_ROUTES[targetMode]}?${next.toString()}`)
  }

  const handleWidgetSearch = (payload) => {
    const targetMode = normalizeMode(payload.mode || mode)
    const targetIsFlight = targetMode === 'flights'
    const next = new URLSearchParams()
    if (targetMode !== 'hotels' && payload.from) next.set('from', payload.from)
    if (payload.to) next.set('to', payload.to)
    if (payload.date) next.set('date', payload.date)
    if (targetIsFlight && payload.returnDate) next.set('returnDate', payload.returnDate)
    if (targetIsFlight) {
      next.set('tripType', payload.tripType || 'oneway')
      next.set('adults', String(payload.adults || 1))
      next.set('children', String(payload.children || 0))
      next.set('infants', String(payload.infants || 0))
      next.set('cabinClass', payload.cabinClass || 'Economy')
    }
    next.set('passengers', String(payload.passengers))
    setSimulateMode('normal')
    if (targetMode !== mode) {
      navigate(`${MODE_ROUTES[targetMode]}?${next.toString()}`)
    } else {
      setSearchParams(next)
    }
  }

  const handleSelectDateFromStrip = (nextDate) => {
    const next = new URLSearchParams(searchParams)
    next.set('date', nextDate)
    if (returnDate && returnDate < nextDate) {
      next.set('returnDate', nextDate)
    }
    setSearchParams(next)
  }

  const handleSelectFlight = (flight) => {
    navigate('/flights/book', {
      state: {
        flight,
        passengers,
        adults,
        children: childrenCount,
        infants,
        returnDate,
        tripType,
        studentFare: flightFilters.studentFaresOnly,
      },
    })
  }

  const priceBounds = useMemo(() => {
    if (!isFlight || results.length === 0) return { min: 1000, max: 20000 }
    const prices = results.map((f) => f.price)
    return {
      min: Math.min(...prices),
      max: Math.max(...prices),
    }
  }, [isFlight, results])

  const filteredFlights = useMemo(() => {
    if (!isFlight) return []
    const f = flightFilters
    const list = results.filter((item) => {
      const effectivePrice =
        f.studentFaresOnly && item.studentEligible && item.studentPrice
          ? item.studentPrice
          : item.price
      if (effectivePrice > f.maxPrice) return false
      if (f.checkInBaggage && !item.checkInIncluded) return false
      if (f.morningNonStop && !(item.stopsCount === 0 && (item.departureBucket === 'Morning' || item.departureBucket === 'Early Morning')))
        return false
      if (f.freeSeatSelection && !item.freeSeatSelection) return false
      if (f.stops.length > 0 && !f.stops.includes(item.stopsCount >= 2 ? 2 : item.stopsCount)) return false
      if (f.hideNearbyAirports && (item.fromIsNearby || item.toIsNearby)) return false
      if (f.studentFaresOnly && !item.studentEligible) return false
      if (f.airlines.length > 0 && !f.airlines.includes(item.airlineCode)) return false
      if (f.fromAirports.length > 0 && !f.fromAirports.includes(item.fromCode)) return false
      if (f.toAirports.length > 0 && !f.toAirports.includes(item.toCode)) return false
      if (item.durationMins > f.maxDurationMins) return false
      if (f.departureTimes.length > 0 && !f.departureTimes.includes(item.departureBucket)) return false
      if (f.arrivalTimes.length > 0 && !f.arrivalTimes.includes(item.arrivalBucket)) return false
      if (f.refundableOnly && !item.refundable) return false
      if (f.freeCancellationOnly && !item.freeCancellation) return false
      if (f.extraBaggageOnly && !item.extraBaggage) return false
      if (f.dayNight && f.dayNight !== 'all' && getTravelPeriod(item.depart) !== f.dayNight) return false
      return true
    })

    return [...list].sort((a, b) => {
      if (f.sortBy === 'price') return a.price - b.price
      if (f.sortBy === 'duration') return a.durationMins - b.durationMins
      return b.recommendedScore - a.recommendedScore
    })
  }, [isFlight, results, flightFilters])

  const handleHotelSearch = (payload) => {
    const next = new URLSearchParams({
      to: payload.city,
      date: payload.checkIn,
      checkOut: payload.checkOut,
      adults: String(payload.adults),
      children: String(payload.children),
      rooms: String(payload.rooms),
      passengers: String(payload.passengers),
    })
    setSearchParams(next)
  }

  const handleBookHotel = (selection) => {
    setHotelDetails(null)
    setHotelSelection(selection)
    setSelectedItem(selection.hotel)
  }

  const hotelMaxPrice = useMemo(() => {
    if (!isHotel || results.length === 0) return 12000
    return Math.max(...results.map((h) => h.pricePerNight || 0), 10000)
  }, [isHotel, results])

  const filteredHotels = useMemo(() => {
    if (!isHotel) return []
    const hf = hotelFilters
    const list = results.filter((h) => {
      if (h.pricePerNight > hf.maxPrice) return false
      if (hf.stars.length > 0 && !hf.stars.includes(h.stars)) return false
      if (hf.minRating > 0 && (h.rating || 0) < hf.minRating) return false
      if (hf.propertyTypes.length > 0 && !hf.propertyTypes.includes(h.propertyType)) return false
      if (hf.amenities.length > 0 && !hf.amenities.every((a) => h.amenities?.includes(a))) return false
      return true
    })
    return [...list].sort((a, b) => {
      if (hf.sortBy === 'price') return a.pricePerNight - b.pricePerNight
      if (hf.sortBy === 'price-desc') return b.pricePerNight - a.pricePerNight
      if (hf.sortBy === 'rating') return (b.rating || 0) - (a.rating || 0)
      return (b.rating || 0) * (b.reviews || 1) - (a.rating || 0) * (a.reviews || 1)
    })
  }, [isHotel, results, hotelFilters])

  const filteredResults = useMemo(() => {
    if (isFlight) return filteredFlights
    if (isHotel) return filteredHotels
    const list = results.filter((item) => {
      const price = mode === 'hotels' ? item.pricePerNight : item.price
      if (price > maxPrice) return false
      if (
        (mode === 'trains' || mode === 'bus') &&
        dayNightFilter !== 'all' &&
        getTravelPeriod(item.depart) !== dayNightFilter
      ) {
        return false
      }
      return true
    })
    return [...list].sort((a, b) => {
      const pa = mode === 'hotels' ? a.pricePerNight : a.price
      const pb = mode === 'hotels' ? b.pricePerNight : b.price
      if (sortBy === 'price') return pa - pb
      if (sortBy === 'price-desc') return pb - pa
      if (sortBy === 'rating') return (b.rating || 0) - (a.rating || 0)
      return 0
    })
  }, [isFlight, filteredFlights, results, mode, maxPrice, sortBy, dayNightFilter])

  return (
    <div className="bg-slate-50 min-h-[80vh]">
      {/* Page Banner */}
      <div className="bg-gradient-to-br from-navy-950 via-navy-900 to-indigo-950 text-white">
        <div className="mx-auto max-w-7xl px-4 pt-8 pb-24 sm:px-6 lg:px-8">
          <div className="flex flex-wrap items-center gap-2">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-white/10 px-3 py-1 text-xs font-semibold text-sky-200 border border-white/15">
              <Icon className="h-3.5 w-3.5" />
              {meta.title}
              {isFlight && ` · ${cabinClass}`}
              {isFlight && tripType === 'roundtrip' && ' · Round Trip'}
              {isFlight && tripType === 'multicity' && ' · Multi-City'}
            </span>
            {isFlight && routeClassification && (
              <span
                className={`inline-flex items-center rounded-full border px-3 py-1 text-xs font-extrabold uppercase tracking-wider ${
                  routeClassification.isInternational
                    ? 'border-indigo-300/40 bg-indigo-500/30 text-indigo-100'
                    : 'border-emerald-300/40 bg-emerald-500/30 text-emerald-100'
                }`}
              >
                {routeClassification.routeLabel}
              </span>
            )}
            {isFlight && (
              <Link
                to={routeClassification?.isInternational ? '/flights/international' : '/flights/domestic'}
                className="inline-flex items-center gap-1.5 rounded-full border border-sky-300/40 bg-sky-500/20 px-3 py-1 text-xs font-bold text-sky-100 hover:bg-sky-500/35 transition-colors"
              >
                <Globe className="h-3.5 w-3.5" />
                {routeClassification?.isInternational ? 'Open World Map' : 'Open India Map'}
              </Link>
            )}
          </div>
          <h1 className="mt-3 font-display text-3xl sm:text-4xl font-extrabold">
            {mode === 'hotels' ? `Stays in ${to || 'India'}` : `${from || 'Anywhere'} → ${to || 'Anywhere'}`}
            {modeDistance && (
              <span className="ml-3 align-middle inline-flex items-center rounded-full border border-sky-300/35 bg-sky-500/20 px-3 py-1 text-xs sm:text-sm font-bold text-sky-100 tabular-nums">
                {modeDistance.distanceLabel}
              </span>
            )}
          </h1>
          <p className="mt-1.5 text-sm text-slate-300 max-w-2xl">
            {isFlight && routeClassification
              ? `${routeClassification.fromMeta.country} → ${routeClassification.toMeta.country} · ${meta.subtitle}`
              : meta.subtitle}
          </p>
        </div>
      </div>

      {/* Overlapping Search Widget */}
      <div className="mx-auto -mt-16 max-w-7xl px-4 sm:px-6 lg:px-8">
        {isHotel ? (
          <HotelSearchBar
            key={`hotel-${to}-${date}-${checkOut}-${adults}-${childrenCount}-${rooms}`}
            initialCity={to || 'Goa'}
            initialCheckIn={date}
            initialCheckOut={checkOut}
            initialAdults={adults}
            initialChildren={childrenCount}
            initialRooms={rooms}
            onSearch={handleHotelSearch}
          />
        ) : (
          <SearchWidget
            key={`${mode}-${from}-${to}-${tripType}-${cabinClass}-${date}`}
            initialMode={mode}
            initialFrom={from || 'Pune'}
            initialTo={to || 'Goa'}
            initialDate={date}
            initialReturnDate={returnDate}
            initialTripType={tripType}
            initialAdults={adults}
            initialChildren={childrenCount}
            initialInfants={infants}
            initialPassengers={passengers}
            initialCabinClass={cabinClass}
            compact
            onModeChange={handleModeChange}
            onSearch={handleWidgetSearch}
          />
        )}
      </div>

      {/* Results Layout */}
      <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
          {/* Sidebar Filters */}
          <div className="lg:col-span-3 space-y-4">
            {isFlight ? (
              <FlightFiltersSidebar
                allFlights={results}
                filters={flightFilters}
                onChange={setFlightFilters}
                onReset={() =>
                  setFlightFilters({
                    ...DEFAULT_FLIGHT_FILTERS,
                    maxPrice: priceBounds.max,
                  })
                }
                minPossiblePrice={priceBounds.min}
                maxPossiblePrice={priceBounds.max}
                isRoundTrip={tripType === 'roundtrip'}
                simulateMode={simulateMode}
                onSimulateChange={setSimulateMode}
              />
            ) : isHotel ? (
              <HotelFiltersSidebar
                filters={hotelFilters}
                onChange={setHotelFilters}
                maxPossiblePrice={hotelMaxPrice}
                onReset={() =>
                  setHotelFilters({
                    maxPrice: hotelMaxPrice,
                    stars: [],
                    minRating: 0,
                    propertyTypes: [],
                    amenities: [],
                    sortBy: 'recommended',
                  })
                }
              />
            ) : (
              <aside className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
                <div className="flex items-center gap-2 pb-3 border-b border-slate-100">
                  <SlidersHorizontal className="h-4 w-4 text-blue-600" />
                  <h2 className="font-display text-sm font-extrabold text-slate-900">
                    Filters
                  </h2>
                </div>

                {(mode === 'trains' || mode === 'bus') && (
                  <div className="mt-4 pb-4 border-b border-slate-100">
                    <p className="text-xs font-bold text-slate-700 mb-2">Day / Night Travel</p>
                    <div className="grid grid-cols-3 gap-1.5">
                      {[
                        { id: 'all', label: 'All', count: results.length, icon: null },
                        { id: 'day', label: 'Day', count: results.filter((i) => getTravelPeriod(i.depart) === 'day').length, icon: Sun },
                        { id: 'night', label: 'Night', count: results.filter((i) => getTravelPeriod(i.depart) === 'night').length, icon: Moon },
                      ].map(({ id, label, count, icon: PIcon }) => (
                        <button
                          key={id}
                          type="button"
                          onClick={() => setDayNightFilter(id)}
                          className={`inline-flex items-center justify-center gap-1 rounded-xl py-2 text-[11px] font-bold border transition-colors cursor-pointer ${
                            dayNightFilter === id
                              ? id === 'day'
                                ? 'bg-amber-500 text-white border-amber-500'
                                : id === 'night'
                                ? 'bg-indigo-600 text-white border-indigo-600'
                                : 'bg-blue-600 text-white border-blue-600'
                              : 'bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100'
                          }`}
                        >
                          {PIcon && <PIcon className="h-3 w-3" />}
                          {label} ({count})
                        </button>
                      ))}
                    </div>
                    <p className="mt-1.5 text-[10px] text-slate-400">
                      Day: 6:00 AM – 5:59 PM · Night: 6:00 PM – 5:59 AM
                    </p>
                  </div>
                )}

                <div className="mt-4">
                  <div className="flex items-center justify-between text-xs font-semibold text-slate-700">
                    <span>Max Fare</span>
                    <span className="tabular-nums text-blue-700">₹{maxPrice.toLocaleString('en-IN')}</span>
                  </div>
                  <input
                    type="range"
                    min={500}
                    max={10000}
                    step={250}
                    value={maxPrice}
                    onChange={(e) => setMaxPrice(Number(e.target.value))}
                    className="mt-2 w-full accent-blue-600 cursor-pointer"
                  />
                  <div className="flex justify-between text-[10px] text-slate-400">
                    <span>₹500</span>
                    <span>₹10,000</span>
                  </div>
                </div>

                <div className="mt-5 pt-4 border-t border-slate-100">
                  <label className="text-xs font-bold text-slate-700 flex items-center gap-1.5">
                    <ArrowUpDown className="h-3.5 w-3.5 text-slate-500" />
                    Sort By
                  </label>
                  <select
                    value={sortBy}
                    onChange={(e) => setSortBy(e.target.value)}
                    className="mt-1.5 w-full rounded-xl border border-slate-300 bg-slate-50 px-3 py-2 text-xs font-semibold text-slate-800 focus:border-blue-500 focus:outline-none cursor-pointer"
                  >
                    <option value="price">Price: Low to High</option>
                    <option value="price-desc">Price: High to Low</option>
                    {mode === 'hotels' && <option value="rating">Guest Rating</option>}
                  </select>
                </div>
              </aside>
            )}
          </div>

          {/* Main List */}
          <div className="lg:col-span-9 space-y-4">
            {isFlight && !loading && !error && calendarPrices.length > 0 && (
              <DatePriceStrip items={calendarPrices} onSelectDate={handleSelectDateFromStrip} />
            )}

            <div className="flex flex-wrap items-center justify-between gap-2">
              <p className="text-sm font-semibold text-slate-700">
                {loading
                  ? 'Searching options...'
                  : error
                  ? 'Request failed'
                  : `Showing ${filteredResults.length} ${meta.title.toLowerCase()} option${filteredResults.length === 1 ? '' : 's'}`}
              </p>
            </div>

            {loading ? (
              <LoadingState message={`Searching ${meta.title.toLowerCase()} options...`} />
            ) : error ? (
              <ErrorState
                title={`Could not load ${meta.title.toLowerCase()}`}
                message={error}
                onRetry={() => {
                  setSimulateMode('normal')
                  runSearch()
                }}
              />
            ) : filteredResults.length === 0 ? (
              <EmptyState
                title="No matching options"
                description="Try clearing your filters, raising the max price slider, or selecting a different date."
                actionLabel="Clear Filters"
                onAction={() => {
                  setMaxPrice(10000)
                  setFlightFilters({ ...DEFAULT_FLIGHT_FILTERS, maxPrice: priceBounds.max })
                  setHotelFilters({
                    maxPrice: hotelMaxPrice,
                    stars: [],
                    minRating: 0,
                    propertyTypes: [],
                    amenities: [],
                    sortBy: 'recommended',
                  })
                  setSimulateMode('normal')
                }}
              />
            ) : isFlight ? (
              <div className="space-y-4">
                {filteredFlights.map((flight) => (
                  <FlightCard
                    key={flight.id}
                    flight={flight}
                    passengers={passengers}
                    showStudentFare={flightFilters.studentFaresOnly}
                    onSelect={handleSelectFlight}
                  />
                ))}
              </div>
            ) : isHotel ? (
              <div className="space-y-4">
                {filteredHotels.map((hotel) => (
                  <HotelResultCard
                    key={hotel.id}
                    hotel={hotel}
                    nights={nights}
                    rooms={rooms}
                    adults={adults}
                    childrenCount={childrenCount}
                    onViewDetails={(payload) => setHotelDetails(payload)}
                    onBook={handleBookHotel}
                  />
                ))}
              </div>
            ) : (
              <div className="space-y-4">
                {filteredResults.map((item) => (
                  <ListingCard
                    key={item.id}
                    item={item}
                    mode={mode}
                    passengers={passengers}
                    onSelect={(selected) => setSelectedItem(selected)}
                  />
                ))}
              </div>
            )}
          </div>
        </div>
      </div>

      {hotelDetails && (
        <HotelDetailsModal
          hotel={hotelDetails.hotel}
          initialRoomType={hotelDetails.roomType}
          initialMealPlan={hotelDetails.mealPlan}
          nights={nights}
          rooms={rooms}
          adults={adults}
          childrenCount={childrenCount}
          onBook={handleBookHotel}
          onClose={() => setHotelDetails(null)}
        />
      )}

      {selectedItem && (
        <BookingModal
          item={selectedItem}
          mode={mode}
          date={date}
          checkOutDate={isHotel ? checkOut : undefined}
          hotelSelection={isHotel ? hotelSelection : undefined}
          passengers={passengers}
          onClose={() => {
            setSelectedItem(null)
            setHotelSelection(null)
          }}
        />
      )}
    </div>
  )
}
