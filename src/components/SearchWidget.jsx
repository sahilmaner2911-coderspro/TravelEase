import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import {
  Bus,
  Plane,
  TrainFront,
  Building2,
  ArrowLeftRight,
  Calendar,
  Users,
  MapPin,
  Search,
  Sparkles,
  Plus,
  Minus,
  Trash2,
} from 'lucide-react'
import { POPULAR_CITIES } from '../data/mockData'
import { getMapLocation, ALL_INDIAN_AIRPORTS_COUNT } from '../data/mapDestinations'
import indianAirports from '../data/indianAirports.json'
import { classifyFlightRoute } from '../data/flightData'
import { calculateRouteDistance } from '../utils/distance'
import { usePreferences } from '../context/PreferencesContext'
import { CityPickerModal } from './CityPickerModal'
import { DateCalendarPicker, formatDisplayDate } from './DateCalendarPicker'
import { TravellersCabinSelector } from './TravellersCabinSelector'

const MODES = [
  { id: 'flights', label: 'Flights', icon: Plane, route: '/flights' },
  { id: 'bus', label: 'Bus', icon: Bus, route: '/bus' },
  { id: 'trains', label: 'Trains', icon: TrainFront, route: '/trains' },
  { id: 'hotels', label: 'Hotels', icon: Building2, route: '/hotels' },
]

function getDefaultDate(daysAhead = 14) {
  const d = new Date()
  d.setDate(d.getDate() + daysAhead)
  return d.toISOString().split('T')[0]
}

export function SearchWidget({
  initialMode = 'flights',
  initialFrom = 'Pune',
  initialTo = 'Goa',
  initialDate = '',
  initialReturnDate = '',
  initialTripType = 'oneway',
  initialAdults = 1,
  initialChildren = 0,
  initialInfants = 0,
  initialPassengers = 2,
  initialCabinClass = 'Economy',
  compact = false,
  onSearch,
  onModeChange,
}) {
  const [mode, setMode] = useState(initialMode)

  useEffect(() => {
    setMode(initialMode)
  }, [initialMode])
  const [tripType, setTripType] = useState(initialTripType) // oneway | roundtrip | multicity
  const [from, setFrom] = useState(initialFrom)
  const [to, setTo] = useState(initialTo)
  const [date, setDate] = useState(initialDate || getDefaultDate(14))
  const [returnDate, setReturnDate] = useState(initialReturnDate || getDefaultDate(18))
  const [adults, setAdults] = useState(initialMode === 'flights' ? Math.max(1, initialAdults || initialPassengers) : 1)
  const [childrenCount, setChildrenCount] = useState(initialChildren || 0)
  const [infants, setInfants] = useState(initialInfants || 0)
  const [passengers, setPassengers] = useState(initialPassengers)
  const [cabinClass, setCabinClass] = useState(initialCabinClass || 'Economy')
  const [multiLegs, setMultiLegs] = useState([
    { from: 'Pune', to: 'Delhi', date: getDefaultDate(14) },
    { from: 'Delhi', to: 'Goa', date: getDefaultDate(18) },
  ])
  const [validationMsg, setValidationMsg] = useState('')

  // Modal States for Flight Upgrades
  const [cityModal, setCityModal] = useState(null) // { target: 'from'|'to'|'leg-from'|'leg-to', idx?: number }
  const [dateModal, setDateModal] = useState(null) // { target: 'depart'|'return'|'leg', idx?: number }
  const [paxModalOpen, setPaxModalOpen] = useState(false)

  const { addRecentCity } = usePreferences()
  const navigate = useNavigate()

  const isHotel = mode === 'hotels'
  const isFlight = mode === 'flights'
  const totalFlightPax = adults + childrenCount + infants
  const fromCityMeta = getMapLocation(from)
  const toCityMeta = getMapLocation(to)
  const routeClassification = isFlight ? classifyFlightRoute(from, to) : null
  const isIntlRoute = Boolean(routeClassification?.isInternational)
  const routeDistance =
    !isHotel && fromCityMeta && toCityMeta && from.trim().toLowerCase() !== to.trim().toLowerCase()
      ? calculateRouteDistance(fromCityMeta, toCityMeta, mode)
      : null
  const routeDistanceLabel = routeDistance?.distanceLabel || ''

  const handleCategorySwitch = (targetCat) => {
    setValidationMsg('')
    setMode('flights')
    if (targetCat === 'INTERNATIONAL') {
      navigate(`/flights/international?from=${encodeURIComponent(isIntlRoute ? from : 'Delhi')}&to=ANYWHERE`)
      return
    }
    if (targetCat === 'DOMESTIC' && isIntlRoute) {
      setFrom('Pune')
      setTo('Delhi')
    }
  }

  const handleSwap = () => {
    setFrom(to)
    setTo(from)
    setValidationMsg('')
  }

  const applyQuickRoute = (src, dst, nextMode) => {
    setTripType('oneway')
    setFrom(src)
    setTo(dst)
    setValidationMsg('')
    if (nextMode) {
      setMode(nextMode)
      if (onModeChange && nextMode !== mode) {
        onModeChange(nextMode, { from: src, to: dst })
      }
    }
  }

  const handleCitySelect = (entry) => {
    if (!cityModal) return
    if (cityModal.target === 'from') {
      setFrom(entry.city)
    } else if (cityModal.target === 'to') {
      setTo(entry.city)
    } else if (cityModal.target === 'leg-from') {
      setMultiLegs((prev) => prev.map((l, i) => (i === cityModal.idx ? { ...l, from: entry.city } : l)))
    } else if (cityModal.target === 'leg-to') {
      setMultiLegs((prev) => prev.map((l, i) => (i === cityModal.idx ? { ...l, to: entry.city } : l)))
    }
    setValidationMsg('')
  }

  const handleDateSelect = (iso) => {
    if (!dateModal) return
    if (dateModal.target === 'depart') {
      setDate(iso)
      if (returnDate && returnDate < iso) {
        setReturnDate(iso)
      }
    } else if (dateModal.target === 'return') {
      setReturnDate(iso)
    } else if (dateModal.target === 'leg') {
      setMultiLegs((prev) => prev.map((l, i) => (i === dateModal.idx ? { ...l, date: iso } : l)))
    }
    setValidationMsg('')
  }

  const handleSubmit = (e) => {
    e.preventDefault()

    if (isFlight && tripType === 'multicity') {
      const invalidLeg = multiLegs.find((l) => !l.from || !l.to || l.from.toLowerCase() === l.to.toLowerCase())
      if (invalidLeg) {
        setValidationMsg('Each multi-city leg needs different origin and destination cities.')
        return
      }
      const primary = multiLegs[0]
      setValidationMsg('')
      addRecentCity(primary.from)
      addRecentCity(primary.to)
      const params = new URLSearchParams({
        from: primary.from,
        to: primary.to,
        date: primary.date,
        tripType: 'multicity',
        adults: String(adults),
        children: String(childrenCount),
        infants: String(infants),
        passengers: String(totalFlightPax),
        cabinClass,
        legs: JSON.stringify(multiLegs),
      })
      navigate(`/flights?${params.toString()}`)
      return
    }

    if (!isHotel && (!from.trim() || !to.trim())) {
      setValidationMsg('Please select both origin and destination cities.')
      return
    }
    if (isHotel && !to.trim()) {
      setValidationMsg('Please enter a destination city or resort area.')
      return
    }
    if (!isHotel && from.trim().toLowerCase() === to.trim().toLowerCase()) {
      setValidationMsg('Origin and destination cannot be the same city.')
      return
    }
    if (isFlight && tripType === 'roundtrip' && returnDate < date) {
      setValidationMsg('Return date cannot be earlier than departure date.')
      return
    }
    const paxNum = isFlight ? totalFlightPax : Number(passengers)
    if (!Number.isInteger(paxNum) || paxNum < 1 || paxNum > 100) {
      setValidationMsg('Please enter a valid number of passengers between 1 and 100.')
      return
    }
    setValidationMsg('')

    if (!isHotel) addRecentCity(from.trim())
    addRecentCity(to.trim())

    const payload = {
      mode,
      from: isHotel ? '' : from.trim(),
      to: to.trim(),
      date,
      returnDate: isFlight && tripType === 'roundtrip' ? returnDate : '',
      tripType: isFlight ? tripType : 'oneway',
      adults: isFlight ? adults : passengers,
      children: isFlight ? childrenCount : 0,
      infants: isFlight ? infants : 0,
      passengers: isFlight ? totalFlightPax : Number(passengers),
      cabinClass: isFlight ? cabinClass : undefined,
    }

    if (onSearch) {
      onSearch(payload)
      return
    }

    const params = new URLSearchParams()
    if (!isHotel) params.set('from', payload.from)
    params.set('to', payload.to)
    params.set('date', payload.date)
    if (payload.returnDate) params.set('returnDate', payload.returnDate)
    if (isFlight) {
      params.set('tripType', payload.tripType)
      params.set('adults', String(payload.adults))
      params.set('children', String(payload.children))
      params.set('infants', String(payload.infants))
      params.set('cabinClass', payload.cabinClass)
    }
    params.set('passengers', String(payload.passengers))
    const target = MODES.find((m) => m.id === mode)?.route || '/flights'
    navigate(`${target}?${params.toString()}`)
  }

  return (
    <div
      className={`rounded-3xl bg-white shadow-2xl shadow-slate-950/20 border border-slate-200/80 ${
        compact ? 'p-4 sm:p-5' : 'p-5 sm:p-7'
      }`}
    >
      {/* Mode Tabs */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 pb-4">
        <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar" role="tablist" aria-label="Travel modes">
          {MODES.map((item) => {
            const Icon = item.icon
            const active = mode === item.id
            return (
              <button
                key={item.id}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => {
                  setMode(item.id)
                  setValidationMsg('')
                  if (onModeChange) {
                    onModeChange(item.id)
                  }
                }}
                className={`inline-flex items-center gap-2 rounded-xl px-4 py-2.5 text-sm font-bold whitespace-nowrap transition-all cursor-pointer ${
                  active
                    ? 'bg-blue-600 text-white shadow-md shadow-blue-600/25'
                    : 'bg-slate-50 text-slate-600 hover:bg-slate-100 hover:text-slate-900'
                }`}
              >
                <Icon className="h-4 w-4 shrink-0" />
                {item.label}
              </button>
            )
          })}
        </div>

        <div className="flex items-center gap-2">
          {!isFlight && !isHotel && routeDistance && (
            <span className="inline-flex items-center rounded-full border border-sky-200 bg-sky-50 px-3 py-1 text-[11px] font-extrabold text-sky-800 tabular-nums">
              {from} → {to} • {routeDistance.distanceLabel} • est. {routeDistance.durationLabel}
            </span>
          )}
          <button
            type="button"
            onClick={() => applyQuickRoute('Pune', 'Delhi', 'flights')}
            className="inline-flex items-center gap-1.5 rounded-full border border-blue-200 bg-blue-50 px-3 py-1.5 text-xs font-semibold text-blue-700 hover:bg-blue-100 transition-colors cursor-pointer"
          >
            <Sparkles className="h-3.5 w-3.5" />
            Try Pune → Delhi
          </button>
        </div>
      </div>

      {/* Domestic / International Category + Journey Type (Flights only) */}
      {isFlight && (
        <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-2">
            <div className="inline-flex rounded-xl border border-slate-200 bg-slate-100/80 p-1">
              <button
                type="button"
                onClick={() => handleCategorySwitch('DOMESTIC')}
                className={`rounded-lg px-3 py-1.5 text-xs font-extrabold transition-all cursor-pointer ${
                  !isIntlRoute
                    ? 'bg-white text-blue-700 shadow-sm'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                Domestic Flights ({ALL_INDIAN_AIRPORTS_COUNT} Airports)
              </button>
              <button
                type="button"
                onClick={() => handleCategorySwitch('INTERNATIONAL')}
                className={`rounded-lg px-3 py-1.5 text-xs font-extrabold transition-all cursor-pointer ${
                  isIntlRoute
                    ? 'bg-white text-indigo-700 shadow-sm'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                International Flights (195 Countries Map)
              </button>
            </div>

            <span
              className={`inline-flex items-center rounded-full border px-2.5 py-1 text-[10.5px] font-extrabold uppercase tracking-wider ${
                isIntlRoute
                  ? 'border-indigo-200 bg-indigo-50 text-indigo-700'
                  : 'border-emerald-200 bg-emerald-50 text-emerald-700'
              }`}
              title="Auto-classified based on selected FROM and TO airports"
            >
              Auto: {routeClassification?.category}
            </span>
            {routeDistanceLabel && (
              <span className="inline-flex items-center rounded-full border border-sky-200 bg-sky-50 px-2.5 py-1 text-[10.5px] font-extrabold text-sky-800 tabular-nums">
                {from} → {to} • {routeDistanceLabel}
              </span>
            )}
          </div>

          <div className="flex flex-wrap items-center gap-1.5">
            {[
              { id: 'oneway', label: 'One Way' },
              { id: 'roundtrip', label: 'Round Trip' },
              { id: 'multicity', label: 'Multi-City' },
            ].map((jt) => (
              <button
                key={jt.id}
                type="button"
                onClick={() => {
                  setTripType(jt.id)
                  setValidationMsg('')
                }}
                className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-xs font-bold transition-all cursor-pointer ${
                  tripType === jt.id
                    ? 'border-blue-600 bg-blue-50 text-blue-700'
                    : 'border-slate-200 bg-white text-slate-600 hover:bg-slate-50'
                }`}
              >
                <span
                  className={`h-2 w-2 rounded-full border-2 ${
                    tripType === jt.id ? 'border-blue-600 bg-blue-600' : 'border-slate-300'
                  }`}
                />
                {jt.label}
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Form Fields */}
      <form onSubmit={handleSubmit} className="mt-4">
        {isFlight && tripType === 'multicity' ? (
          <div className="space-y-2.5">
            {multiLegs.map((leg, idx) => (
              <div key={idx} className="grid grid-cols-1 gap-2.5 md:grid-cols-12 items-stretch">
                <button
                  type="button"
                  onClick={() => setCityModal({ target: 'leg-from', idx })}
                  className="md:col-span-4 rounded-2xl border border-slate-200 bg-slate-50/70 px-4 py-2.5 text-left hover:border-blue-400 transition-colors cursor-pointer"
                >
                  <span className="text-[10px] font-bold uppercase tracking-wider text-slate-500">From · Leg {idx + 1}</span>
                  <p className="text-sm font-extrabold text-slate-900 truncate">{leg.from}</p>
                </button>
                <button
                  type="button"
                  onClick={() => setCityModal({ target: 'leg-to', idx })}
                  className="md:col-span-4 rounded-2xl border border-slate-200 bg-slate-50/70 px-4 py-2.5 text-left hover:border-blue-400 transition-colors cursor-pointer"
                >
                  <span className="text-[10px] font-bold uppercase tracking-wider text-slate-500">To · Leg {idx + 1}</span>
                  <p className="text-sm font-extrabold text-slate-900 truncate">{leg.to}</p>
                </button>
                <button
                  type="button"
                  onClick={() => setDateModal({ target: 'leg', idx })}
                  className="md:col-span-3 rounded-2xl border border-slate-200 bg-slate-50/70 px-4 py-2.5 text-left hover:border-blue-400 transition-colors cursor-pointer"
                >
                  <span className="text-[10px] font-bold uppercase tracking-wider text-slate-500">Date</span>
                  <p className="text-sm font-bold text-slate-900">{formatDisplayDate(leg.date).day}</p>
                </button>
                <div className="md:col-span-1 flex items-center justify-end">
                  {multiLegs.length > 2 && (
                    <button
                      type="button"
                      onClick={() => setMultiLegs((prev) => prev.filter((_, i) => i !== idx))}
                      className="rounded-xl p-2 text-slate-400 hover:bg-rose-50 hover:text-rose-600 cursor-pointer"
                      aria-label="Remove leg"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  )}
                </div>
              </div>
            ))}
            <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
              <div className="flex flex-wrap items-center gap-2">
                {multiLegs.length < 4 && (
                  <button
                    type="button"
                    onClick={() =>
                      setMultiLegs((prev) => [
                        ...prev,
                        { from: prev[prev.length - 1]?.to || 'Goa', to: 'Mumbai', date: getDefaultDate(22) },
                      ])
                    }
                    className="inline-flex items-center gap-1 rounded-xl border border-dashed border-blue-300 bg-blue-50 px-3 py-2 text-xs font-bold text-blue-700 hover:bg-blue-100 cursor-pointer"
                  >
                    <Plus className="h-3.5 w-3.5" /> Add Another City
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => setPaxModalOpen(true)}
                  className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs font-bold text-slate-800 hover:border-blue-400 cursor-pointer"
                >
                  <Users className="h-3.5 w-3.5 text-blue-600" />
                  {totalFlightPax} Traveller{totalFlightPax === 1 ? '' : 's'} · {cabinClass}
                </button>
              </div>
              <button
                type="submit"
                className="inline-flex items-center justify-center gap-2 rounded-2xl bg-gradient-to-r from-orange-500 to-coral-500 px-8 py-3 text-sm font-extrabold text-white shadow-lg shadow-orange-500/30 hover:from-orange-600 hover:to-rose-600 cursor-pointer"
              >
                <Search className="h-4 w-4" />
                Search Multi-City
              </button>
            </div>
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-3 md:grid-cols-12">
            {/* From */}
            {!isHotel && (
              <div className="relative md:col-span-3">
                {isFlight ? (
                  <button
                    type="button"
                    onClick={() => setCityModal({ target: 'from' })}
                    className="block w-full rounded-2xl border border-slate-200 bg-slate-50/70 px-4 py-3 text-left hover:border-blue-400 focus:border-blue-500 focus:bg-white focus:ring-2 focus:ring-blue-500/15 transition-all cursor-pointer"
                  >
                    <span className="flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-slate-500">
                      <MapPin className="h-3.5 w-3.5 text-blue-600" />
                      From
                    </span>
                    <p className="mt-1 text-base font-extrabold text-slate-900 truncate">{from || 'Select city'}</p>
                    <p className="truncate text-[11px] text-slate-500">
                      {fromCityMeta ? `${fromCityMeta.code} · ${fromCityMeta.airport}` : 'Search city or airport'}
                    </p>
                  </button>
                ) : (
                  <label className="block rounded-2xl border border-slate-200 bg-slate-50/70 px-4 py-3 focus-within:border-blue-500 focus-within:bg-white focus-within:ring-2 focus-within:ring-blue-500/15 transition-all">
                    <span className="flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-slate-500">
                      <MapPin className="h-3.5 w-3.5 text-blue-600" />
                      From
                    </span>
                    <input
                      type="text"
                      list="travelease-cities"
                      value={from}
                      onChange={(e) => setFrom(e.target.value)}
                      placeholder="e.g. Pune"
                      className="mt-1 w-full bg-transparent text-base font-bold text-slate-900 placeholder:text-slate-400 focus:outline-none"
                    />
                  </label>
                )}

                <button
                  type="button"
                  onClick={handleSwap}
                  title="Swap origin and destination"
                  className="hidden md:flex absolute -right-4 top-1/2 z-10 h-8 w-8 -translate-y-1/2 items-center justify-center rounded-full border border-slate-200 bg-white text-blue-600 shadow-md hover:bg-blue-50 hover:rotate-180 transition-all cursor-pointer"
                >
                  <ArrowLeftRight className="h-3.5 w-3.5" />
                </button>
              </div>
            )}

            {/* To */}
            <div className={isHotel ? 'md:col-span-5' : isFlight && tripType === 'roundtrip' ? 'md:col-span-2' : 'md:col-span-3'}>
              {isFlight ? (
                <button
                  type="button"
                  onClick={() => setCityModal({ target: 'to' })}
                  className="block w-full rounded-2xl border border-slate-200 bg-slate-50/70 px-4 py-3 text-left hover:border-blue-400 focus:border-blue-500 focus:bg-white focus:ring-2 focus:ring-blue-500/15 transition-all cursor-pointer"
                >
                  <span className="flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-slate-500">
                    <MapPin className="h-3.5 w-3.5 text-orange-500" />
                    To
                  </span>
                  <p className="mt-1 text-base font-extrabold text-slate-900 truncate">{to || 'Select city'}</p>
                  <p className="truncate text-[11px] text-slate-500">
                    {toCityMeta ? `${toCityMeta.code} · ${toCityMeta.airport}` : 'Search city or airport'}
                  </p>
                </button>
              ) : (
                <label className="block rounded-2xl border border-slate-200 bg-slate-50/70 px-4 py-3 focus-within:border-blue-500 focus-within:bg-white focus-within:ring-2 focus-within:ring-blue-500/15 transition-all">
                  <span className="flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-slate-500">
                    <MapPin className="h-3.5 w-3.5 text-orange-500" />
                    {isHotel ? 'City or Hotel Area' : 'To'}
                  </span>
                  <input
                    type="text"
                    list="travelease-cities"
                    value={to}
                    onChange={(e) => setTo(e.target.value)}
                    placeholder="e.g. Goa"
                    className="mt-1 w-full bg-transparent text-base font-bold text-slate-900 placeholder:text-slate-400 focus:outline-none"
                  />
                </label>
              )}
            </div>

            {/* Departure Date */}
            <div className={isHotel ? 'md:col-span-3' : 'md:col-span-2'}>
              {isFlight ? (
                <button
                  type="button"
                  onClick={() => setDateModal({ target: 'depart' })}
                  className="block w-full rounded-2xl border border-slate-200 bg-slate-50/70 px-4 py-3 text-left hover:border-blue-400 transition-all cursor-pointer"
                >
                  <span className="flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-slate-500">
                    <Calendar className="h-3.5 w-3.5 text-blue-600" />
                    Departure
                  </span>
                  <p className="mt-1 text-sm font-extrabold text-slate-900 truncate tabular-nums">
                    {formatDisplayDate(date).day}
                  </p>
                  <p className="text-[11px] text-slate-500 truncate">{formatDisplayDate(date).weekday}</p>
                </button>
              ) : (
                <label className="block rounded-2xl border border-slate-200 bg-slate-50/70 px-4 py-3 focus-within:border-blue-500 focus-within:bg-white focus-within:ring-2 focus-within:ring-blue-500/15 transition-all">
                  <span className="flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-slate-500">
                    <Calendar className="h-3.5 w-3.5 text-blue-600" />
                    {isHotel ? 'Check-in' : 'Date'}
                  </span>
                  <input
                    type="date"
                    value={date}
                    onChange={(e) => setDate(e.target.value)}
                    className="mt-1 w-full bg-transparent text-sm font-bold text-slate-900 focus:outline-none tabular-nums"
                  />
                </label>
              )}
            </div>

            {/* Return Date (shown when Round Trip) */}
            {isFlight && tripType === 'roundtrip' && (
              <div className="md:col-span-2">
                <button
                  type="button"
                  onClick={() => setDateModal({ target: 'return' })}
                  className="block w-full rounded-2xl border border-slate-200 bg-slate-50/70 px-4 py-3 text-left hover:border-blue-400 transition-all cursor-pointer"
                >
                  <span className="flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-slate-500">
                    <Calendar className="h-3.5 w-3.5 text-orange-500" />
                    Return
                  </span>
                  <p className="mt-1 text-sm font-extrabold text-slate-900 truncate tabular-nums">
                    {formatDisplayDate(returnDate).day}
                  </p>
                  <p className="text-[11px] text-slate-500 truncate">{formatDisplayDate(returnDate).weekday}</p>
                </button>
              </div>
            )}

            {/* Travellers & Cabin Class */}
            <div className={isFlight && tripType === 'roundtrip' ? 'md:col-span-2' : 'md:col-span-2'}>
              {isFlight ? (
                <button
                  type="button"
                  onClick={() => setPaxModalOpen(true)}
                  className="block w-full rounded-2xl border border-slate-200 bg-slate-50/70 px-4 py-3 text-left hover:border-blue-400 transition-all cursor-pointer"
                >
                  <span className="flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-slate-500">
                    <Users className="h-3.5 w-3.5 text-blue-600" />
                    Travellers
                  </span>
                  <p className="mt-1 text-sm font-extrabold text-slate-900 truncate tabular-nums">
                    {totalFlightPax} Pax
                  </p>
                  <p className="text-[11px] text-slate-500 truncate">{cabinClass}</p>
                </button>
              ) : (
                <div className="block rounded-2xl border border-slate-200 bg-slate-50/70 px-3 py-2.5 focus-within:border-blue-500 focus-within:bg-white focus-within:ring-2 focus-within:ring-blue-500/15 transition-all">
                  <span className="flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-slate-500">
                    <Users className="h-3.5 w-3.5 text-blue-600" />
                    {isHotel ? 'Guests' : 'Passengers'}
                  </span>
                  <div className="mt-1 flex items-center justify-between gap-1">
                    <button
                      type="button"
                      onClick={() => setPassengers((p) => Math.max(1, (Number(p) || 1) - 1))}
                      disabled={Number(passengers) <= 1}
                      aria-label="Decrease passengers"
                      className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg border border-slate-300 bg-white text-slate-700 hover:bg-blue-50 disabled:opacity-35 cursor-pointer"
                    >
                      <Minus className="h-3 w-3" />
                    </button>
                    <input
                      type="number"
                      min={1}
                      max={100}
                      inputMode="numeric"
                      value={passengers}
                      aria-label={isHotel ? 'Number of guests' : 'Number of passengers'}
                      onChange={(e) => {
                        const raw = e.target.value
                        if (raw === '') {
                          setPassengers('')
                          return
                        }
                        const parsed = parseInt(raw, 10)
                        if (!Number.isNaN(parsed)) {
                          setPassengers(Math.max(1, Math.min(100, parsed)))
                        }
                      }}
                      onBlur={() => {
                        if (!passengers || Number(passengers) < 1) setPassengers(1)
                      }}
                      className="w-full min-w-[36px] bg-transparent text-center text-sm font-extrabold text-slate-900 tabular-nums focus:outline-none"
                    />
                    <button
                      type="button"
                      onClick={() => setPassengers((p) => Math.min(100, (Number(p) || 0) + 1))}
                      disabled={Number(passengers) >= 100}
                      aria-label="Increase passengers"
                      className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg border border-slate-300 bg-white text-slate-700 hover:bg-blue-50 disabled:opacity-35 cursor-pointer"
                    >
                      <Plus className="h-3 w-3" />
                    </button>
                  </div>
                </div>
              )}
            </div>

            {/* Submit */}
            <div className={isFlight && tripType === 'roundtrip' ? 'md:col-span-1 flex' : 'md:col-span-2 flex'}>
              <button
                type="submit"
                className="w-full min-h-[68px] md:min-h-0 inline-flex items-center justify-center gap-2 rounded-2xl bg-gradient-to-r from-orange-500 to-coral-500 px-4 py-3 text-base font-extrabold text-white shadow-lg shadow-orange-500/30 hover:from-orange-600 hover:to-rose-600 active:scale-[0.98] transition-all cursor-pointer"
                aria-label="Search"
              >
                <Search className="h-5 w-5 shrink-0" />
                <span className={isFlight && tripType === 'roundtrip' ? 'md:hidden lg:hidden' : ''}>Search</span>
              </button>
            </div>
          </div>
        )}

        {validationMsg && (
          <p className="mt-3 text-xs font-semibold text-rose-600" role="alert">
            {validationMsg}
          </p>
        )}

        {/* Quick examples grouped by category */}
        <div className="mt-4 flex flex-wrap items-center gap-2 text-xs text-slate-500">
          <span className="font-semibold text-slate-600">
            {isFlight && isIntlRoute ? 'International routes:' : 'Popular routes:'}
          </span>
          {(isFlight && isIntlRoute
            ? [
                { src: 'Mumbai', dst: 'Dubai', m: 'flights' },
                { src: 'Delhi', dst: 'London', m: 'flights' },
                { src: 'Pune', dst: 'Singapore', m: 'flights' },
                { src: 'Mumbai', dst: 'Bangkok', m: 'flights' },
                { src: 'Delhi', dst: 'New York', m: 'flights' },
                { src: 'Singapore', dst: 'London', m: 'flights' },
              ]
            : [
                { src: 'Pune', dst: 'Delhi', m: 'flights' },
                { src: 'Mumbai', dst: 'Bengaluru', m: 'flights' },
                { src: 'Pune', dst: 'Goa', m: 'flights' },
                { src: 'Delhi', dst: 'Chennai', m: 'flights' },
                { src: 'Mumbai', dst: 'Hyderabad', m: 'flights' },
                { src: 'Mumbai', dst: 'Dubai', m: 'flights', label: 'Mumbai → Dubai (Intl)' },
              ]
          ).map((ex, i) => (
            <button
              key={i}
              type="button"
              onClick={() => applyQuickRoute(ex.src, ex.dst, ex.m)}
              className="rounded-full border border-slate-200 bg-slate-50 px-3 py-1 font-medium text-slate-700 hover:border-blue-300 hover:bg-blue-50 hover:text-blue-700 transition-colors cursor-pointer"
            >
              {ex.label || `${ex.src} → ${ex.dst}`}
            </button>
          ))}
        </div>

        <datalist id="travelease-cities">
          {POPULAR_CITIES.map((city) => (
            <option key={city} value={city} />
          ))}
          {indianAirports.map((ap) => (
            <option key={ap.code} value={ap.city}>
              {ap.code} · {ap.airport} ({ap.state})
            </option>
          ))}
        </datalist>
      </form>

      {/* Upgraded Flight Modals */}
      <CityPickerModal
        open={Boolean(cityModal)}
        defaultTab={isFlight && !isIntlRoute ? 'india' : 'all'}
        title={
          cityModal?.target === 'from' || cityModal?.target === 'leg-from'
            ? 'Select departure city or airport'
            : 'Select destination city or airport'
        }
        selectedValue={
          cityModal?.target === 'from'
            ? from
            : cityModal?.target === 'to'
            ? to
            : cityModal?.target === 'leg-from'
            ? multiLegs[cityModal.idx]?.from
            : cityModal?.target === 'leg-to'
            ? multiLegs[cityModal.idx]?.to
            : ''
        }
        excludeValue={
          cityModal?.target === 'from'
            ? to
            : cityModal?.target === 'to'
            ? from
            : cityModal?.target === 'leg-from'
            ? multiLegs[cityModal.idx]?.to
            : cityModal?.target === 'leg-to'
            ? multiLegs[cityModal.idx]?.from
            : ''
        }
        onSelect={handleCitySelect}
        onClose={() => setCityModal(null)}
      />

      <DateCalendarPicker
        open={Boolean(dateModal)}
        title={
          dateModal?.target === 'return'
            ? 'Select return date'
            : 'Select departure date'
        }
        value={
          dateModal?.target === 'return'
            ? returnDate
            : dateModal?.target === 'leg'
            ? multiLegs[dateModal.idx]?.date
            : date
        }
        minDate={dateModal?.target === 'return' ? date : ''}
        compareDate={dateModal?.target === 'return' ? date : tripType === 'roundtrip' ? returnDate : ''}
        onSelect={handleDateSelect}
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
