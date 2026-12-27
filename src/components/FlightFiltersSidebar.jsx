import { Sparkles, Luggage, Sun, Moon, Armchair, RotateCcw, GraduationCap, SlidersHorizontal } from 'lucide-react'
import { usePreferences } from '../context/PreferencesContext'
import { getTravelPeriod } from '../utils/travelPeriod'

const TIME_BUCKETS = ['Early Morning', 'Morning', 'Afternoon', 'Evening', 'Night']

export function FlightFiltersSidebar({
  allFlights = [],
  filters,
  onChange,
  onReset,
  maxPossiblePrice,
  minPossiblePrice,
  isRoundTrip = false,
  simulateMode,
  onSimulateChange,
}) {
  const { formatPrice } = usePreferences()

  // Dynamic counts from unfiltered route flights
  const stopCounts = {
    0: allFlights.filter((f) => f.stopsCount === 0).length,
    1: allFlights.filter((f) => f.stopsCount === 1).length,
    2: allFlights.filter((f) => f.stopsCount >= 2).length,
  }

  const airlineCounts = allFlights.reduce((acc, f) => {
    if (!acc[f.airlineCode]) {
      acc[f.airlineCode] = { code: f.airlineCode, name: f.provider, count: 0 }
    }
    acc[f.airlineCode].count++
    return acc
  }, {})

  const periodCounts = {
    all: allFlights.length,
    day: allFlights.filter((f) => getTravelPeriod(f.depart) === 'day').length,
    night: allFlights.filter((f) => getTravelPeriod(f.depart) === 'night').length,
  }

  const fromAirports = Array.from(
    new Map(
      allFlights.map((f) => [
        f.fromCode,
        { code: f.fromCode, name: f.fromAirport, distanceKm: f.fromDistanceKm, isNearby: f.fromIsNearby },
      ])
    ).values()
  )

  const toAirports = Array.from(
    new Map(
      allFlights.map((f) => [
        f.toCode,
        { code: f.toCode, name: f.toAirport, distanceKm: f.toDistanceKm, isNearby: f.toIsNearby },
      ])
    ).values()
  )

  const toggleInArray = (key, value) => {
    const cur = filters[key] || []
    const next = cur.includes(value) ? cur.filter((v) => v !== value) : [...cur, value]
    onChange({ ...filters, [key]: next })
  }

  return (
    <aside className="space-y-4">
      {/* Smart Filters */}
      <div className="rounded-2xl border border-indigo-200 bg-gradient-to-br from-indigo-50 via-white to-sky-50 p-4 shadow-sm">
        <div className="flex items-center justify-between gap-2">
          <div>
            <h2 className="flex items-center gap-1.5 font-display text-sm font-extrabold text-slate-900">
              <Sparkles className="h-4 w-4 text-indigo-600" />
              Smart Filters
            </h2>
          </div>
          <button
            type="button"
            onClick={onReset}
            className="inline-flex items-center gap-1 rounded-lg px-2 py-1 text-[11px] font-bold text-slate-600 hover:bg-white hover:text-blue-700 cursor-pointer"
          >
            <RotateCcw className="h-3 w-3" />
            Clear All
          </button>
        </div>

        <div className="mt-3 space-y-2">
          {[
            {
              key: 'checkInBaggage',
              label: 'Flights with check-in baggage',
              icon: Luggage,
            },
            {
              key: 'morningNonStop',
              label: 'Morning non-stop flights',
              icon: Sun,
            },
            {
              key: 'freeSeatSelection',
              label: 'Flights with free seat selection',
              icon: Armchair,
            },
          ].map(({ key, label, icon: Icon }) => {
            const active = Boolean(filters[key])
            return (
              <button
                key={key}
                type="button"
                onClick={() => onChange({ ...filters, [key]: !active })}
                className={`flex w-full items-center gap-2.5 rounded-xl border px-3 py-2 text-left text-xs font-bold transition-all cursor-pointer ${
                  active
                    ? 'border-indigo-500 bg-indigo-600 text-white shadow-sm'
                    : 'border-indigo-100 bg-white text-slate-700 hover:border-indigo-300'
                }`}
              >
                <Icon className={`h-3.5 w-3.5 shrink-0 ${active ? 'text-amber-300' : 'text-indigo-500'}`} />
                <span className="leading-tight">{label}</span>
              </button>
            )
          })}
        </div>
      </div>

      {/* Main Filters Card */}
      <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm space-y-5 text-xs">
        <div className="flex items-center justify-between border-b border-slate-100 pb-3">
          <span className="flex items-center gap-1.5 font-display text-sm font-extrabold text-slate-900">
            <SlidersHorizontal className="h-4 w-4 text-blue-600" />
            All Filters
          </span>
          <select
            value={filters.sortBy}
            onChange={(e) => onChange({ ...filters, sortBy: e.target.value })}
            aria-label="Sort flights"
            className="rounded-lg border border-slate-200 bg-slate-50 px-2 py-1 text-[11px] font-bold text-slate-700 focus:outline-none cursor-pointer"
          >
            <option value="recommended">Recommended</option>
            <option value="price">Lowest Price</option>
            <option value="duration">Shortest Duration</option>
          </select>
        </div>

        {/* Day / Night Travel Toggle */}
        <div>
          <p className="mb-2 font-bold text-slate-800">Day / Night Travel</p>
          <div className="grid grid-cols-3 gap-1.5">
            {[
              { id: 'all', label: 'All', count: periodCounts.all, icon: null },
              { id: 'day', label: 'Day', count: periodCounts.day, icon: Sun },
              { id: 'night', label: 'Night', count: periodCounts.night, icon: Moon },
            ].map(({ id, label, count, icon: PIcon }) => {
              const active = (filters.dayNight || 'all') === id
              return (
                <button
                  key={id}
                  type="button"
                  onClick={() => onChange({ ...filters, dayNight: id })}
                  className={`inline-flex items-center justify-center gap-1 rounded-xl border py-2 text-[11px] font-bold transition-colors cursor-pointer ${
                    active
                      ? id === 'day'
                        ? 'border-amber-500 bg-amber-500 text-white'
                        : id === 'night'
                        ? 'border-indigo-600 bg-indigo-600 text-white'
                        : 'border-blue-600 bg-blue-600 text-white'
                      : 'border-slate-200 bg-slate-50 text-slate-700 hover:bg-slate-100'
                  }`}
                >
                  {PIcon && <PIcon className="h-3 w-3 shrink-0" />}
                  {label} ({count})
                </button>
              )
            })}
          </div>
          <p className="mt-1.5 text-[10px] text-slate-400">
            Day: 6:00 AM – 5:59 PM · Night: 6:00 PM – 5:59 AM
          </p>
        </div>

        {/* Price Range */}
        <div className="border-t border-slate-100 pt-4">
          <div className="flex items-center justify-between font-bold text-slate-800">
            <span>Max Price</span>
            <span className="tabular-nums text-blue-700">
              {formatPrice(filters.maxPrice, { showApprox: true })}
            </span>
          </div>
          <input
            type="range"
            min={minPossiblePrice}
            max={maxPossiblePrice}
            step={100}
            value={Math.min(filters.maxPrice, maxPossiblePrice)}
            onChange={(e) => onChange({ ...filters, maxPrice: Number(e.target.value) })}
            className="mt-2 w-full accent-blue-600 cursor-pointer"
          />
          <div className="flex justify-between text-[10px] text-slate-400 tabular-nums">
            <span>{formatPrice(minPossiblePrice, { showApprox: true })}</span>
            <span>{formatPrice(maxPossiblePrice, { showApprox: true })}</span>
          </div>
        </div>

        {/* Stops */}
        <div className="border-t border-slate-100 pt-4">
          <p className="mb-2 font-bold text-slate-800">Stops</p>
          <div className="space-y-1.5">
            {[
              { val: 0, label: 'Non Stop' },
              { val: 1, label: '1 Stop' },
              { val: 2, label: '2+ Stops' },
            ].map((s) => (
              <label key={s.val} className="flex items-center justify-between cursor-pointer hover:text-slate-900">
                <span className="flex items-center gap-2 font-medium text-slate-700">
                  <input
                    type="checkbox"
                    checked={filters.stops.includes(s.val)}
                    onChange={() => toggleInArray('stops', s.val)}
                    className="rounded accent-blue-600"
                  />
                  {s.label}
                </span>
                <span className="rounded bg-slate-100 px-1.5 py-0.5 text-[10px] font-bold text-slate-500 tabular-nums">
                  {stopCounts[s.val]}
                </span>
              </label>
            ))}
          </div>
        </div>

        {/* Nearby Airports & Student Fare Toggles */}
        <div className="border-t border-slate-100 pt-4 space-y-2.5">
          <label className="flex items-center justify-between gap-2 cursor-pointer">
            <span className="font-bold text-slate-800">Hide Nearby Airports</span>
            <input
              type="checkbox"
              checked={filters.hideNearbyAirports}
              onChange={(e) => onChange({ ...filters, hideNearbyAirports: e.target.checked })}
              className="h-4 w-4 accent-blue-600"
            />
          </label>

          <label className="flex items-start justify-between gap-2 cursor-pointer rounded-xl border border-violet-100 bg-violet-50/60 p-2.5">
            <span>
              <span className="flex items-center gap-1 font-bold text-violet-900">
                <GraduationCap className="h-3.5 w-3.5" /> Student Fares
              </span>
              <span className="block text-[10px] text-violet-700 mt-0.5">
                Discounted fares · ID verification required
              </span>
            </span>
            <input
              type="checkbox"
              checked={filters.studentFaresOnly}
              onChange={(e) => onChange({ ...filters, studentFaresOnly: e.target.checked })}
              className="mt-0.5 h-4 w-4 accent-violet-600"
            />
          </label>
        </div>

        {/* Airlines */}
        <div className="border-t border-slate-100 pt-4">
          <p className="mb-2 font-bold text-slate-800">Airlines</p>
          <div className="space-y-1.5">
            {Object.values(airlineCounts).map((a) => (
              <label key={a.code} className="flex items-center justify-between cursor-pointer">
                <span className="flex items-center gap-2 font-medium text-slate-700 truncate">
                  <input
                    type="checkbox"
                    checked={filters.airlines.includes(a.code)}
                    onChange={() => toggleInArray('airlines', a.code)}
                    className="rounded accent-blue-600"
                  />
                  <span className="truncate">{a.name}</span>
                </span>
                <span className="rounded bg-slate-100 px-1.5 py-0.5 text-[10px] font-bold text-slate-500 tabular-nums">
                  {a.count}
                </span>
              </label>
            ))}
          </div>
        </div>

        {/* Onward Departure Airports */}
        {fromAirports.length > 0 && (
          <div className="border-t border-slate-100 pt-4">
            <p className="mb-2 font-bold text-slate-800">Onward Departure Airports</p>
            <div className="space-y-1.5">
              {fromAirports.map((ap) => (
                <label key={ap.code} className="flex items-start gap-2 cursor-pointer text-slate-700">
                  <input
                    type="checkbox"
                    checked={filters.fromAirports.includes(ap.code)}
                    onChange={() => toggleInArray('fromAirports', ap.code)}
                    className="mt-0.5 rounded accent-blue-600"
                  />
                  <span className="leading-snug">
                    <strong className="font-semibold">{ap.code}</strong> · {ap.name}
                    {ap.isNearby && (
                      <span className="ml-1 text-[10px] font-semibold text-amber-700">
                        ({ap.distanceKm} km)
                      </span>
                    )}
                  </span>
                </label>
              ))}
            </div>
          </div>
        )}

        {/* Arrival / Return Airports */}
        {(isRoundTrip || toAirports.length > 1) && toAirports.length > 0 && (
          <div className="border-t border-slate-100 pt-4">
            <p className="mb-2 font-bold text-slate-800">
              {isRoundTrip ? 'Return / Arrival Airports' : 'Arrival Airports'}
            </p>
            <div className="space-y-1.5">
              {toAirports.map((ap) => (
                <label key={ap.code} className="flex items-start gap-2 cursor-pointer text-slate-700">
                  <input
                    type="checkbox"
                    checked={filters.toAirports.includes(ap.code)}
                    onChange={() => toggleInArray('toAirports', ap.code)}
                    className="mt-0.5 rounded accent-blue-600"
                  />
                  <span className="leading-snug">
                    <strong className="font-semibold">{ap.code}</strong> · {ap.name}
                    {ap.isNearby && (
                      <span className="ml-1 text-[10px] font-semibold text-amber-700">
                        ({ap.distanceKm} km)
                      </span>
                    )}
                  </span>
                </label>
              ))}
            </div>
          </div>
        )}

        {/* Duration */}
        <div className="border-t border-slate-100 pt-4">
          <div className="flex items-center justify-between font-bold text-slate-800">
            <span>Max Duration</span>
            <span className="tabular-nums text-blue-700">
              {Math.floor(filters.maxDurationMins / 60)}h {filters.maxDurationMins % 60}m
            </span>
          </div>
          <input
            type="range"
            min={60}
            max={1200}
            step={30}
            value={filters.maxDurationMins}
            onChange={(e) => onChange({ ...filters, maxDurationMins: Number(e.target.value) })}
            className="mt-2 w-full accent-blue-600 cursor-pointer"
          />
        </div>

        {/* Departure Time */}
        <div className="border-t border-slate-100 pt-4">
          <p className="mb-2 font-bold text-slate-800">Departure Time</p>
          <div className="flex flex-wrap gap-1.5">
            {TIME_BUCKETS.map((b) => {
              const active = filters.departureTimes.includes(b)
              return (
                <button
                  key={b}
                  type="button"
                  onClick={() => toggleInArray('departureTimes', b)}
                  className={`rounded-lg border px-2 py-1 text-[10.5px] font-semibold transition-colors cursor-pointer ${
                    active ? 'border-blue-600 bg-blue-600 text-white' : 'border-slate-200 bg-slate-50 text-slate-600 hover:bg-slate-100'
                  }`}
                >
                  {b}
                </button>
              )
            })}
          </div>
        </div>

        {/* Arrival Time */}
        <div className="border-t border-slate-100 pt-4">
          <p className="mb-2 font-bold text-slate-800">Arrival Time</p>
          <div className="flex flex-wrap gap-1.5">
            {TIME_BUCKETS.map((b) => {
              const active = filters.arrivalTimes.includes(b)
              return (
                <button
                  key={b}
                  type="button"
                  onClick={() => toggleInArray('arrivalTimes', b)}
                  className={`rounded-lg border px-2 py-1 text-[10.5px] font-semibold transition-colors cursor-pointer ${
                    active ? 'border-blue-600 bg-blue-600 text-white' : 'border-slate-200 bg-slate-50 text-slate-600 hover:bg-slate-100'
                  }`}
                >
                  {b}
                </button>
              )
            })}
          </div>
        </div>

        {/* Additional Checkboxes */}
        <div className="border-t border-slate-100 pt-4 space-y-2">
          <p className="font-bold text-slate-800">Additional Filters</p>
          {[
            { key: 'refundableOnly', label: 'Refundable tickets' },
            { key: 'freeCancellationOnly', label: 'Free cancellation' },
            { key: 'extraBaggageOnly', label: 'Extra baggage included' },
          ].map((opt) => (
            <label key={opt.key} className="flex items-center gap-2 font-medium text-slate-700 cursor-pointer">
              <input
                type="checkbox"
                checked={Boolean(filters[opt.key])}
                onChange={(e) => onChange({ ...filters, [opt.key]: e.target.checked })}
                className="rounded accent-blue-600"
              />
              {opt.label}
            </label>
          ))}
        </div>

        {/* UI State Simulator (preserved from existing app) */}
        {onSimulateChange && (
          <div className="border-t border-slate-100 pt-4">
            <p className="mb-2 font-bold text-slate-700">Preview UI States</p>
            <div className="grid grid-cols-3 gap-1.5">
              {[
                { id: 'normal', label: 'Data' },
                { id: 'empty', label: 'Empty' },
                { id: 'error', label: 'Error' },
              ].map((opt) => (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => onSimulateChange(opt.id)}
                  className={`rounded-lg py-1.5 text-[11px] font-bold border transition-colors cursor-pointer ${
                    simulateMode === opt.id
                      ? 'bg-blue-600 text-white border-blue-600'
                      : 'bg-slate-50 text-slate-600 border-slate-200 hover:bg-slate-100'
                  }`}
                >
                  {opt.label}
                </button>
              ))}
            </div>
          </div>
        )}
      </div>
    </aside>
  )
}

