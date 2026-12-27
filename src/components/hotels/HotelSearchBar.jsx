import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import {
  Plane,
  Bus,
  TrainFront,
  Building2,
  MapPin,
  Calendar,
  Users,
  Search,
  Minus,
  Plus,
} from 'lucide-react'
import { getMapLocation } from '../../data/mapDestinations'
import { calculateNights } from '../../data/hotelsData'
import { CityPickerModal } from '../CityPickerModal'
import { CityThumbnail } from '../CityThumbnail'

const MODES = [
  { id: 'flights', label: 'Flights', icon: Plane, route: '/flights' },
  { id: 'bus', label: 'Bus', icon: Bus, route: '/bus' },
  { id: 'trains', label: 'Trains', icon: TrainFront, route: '/trains' },
  { id: 'hotels', label: 'Hotels', icon: Building2, route: '/hotels' },
]

function addDays(iso, days) {
  const d = iso ? new Date(iso) : new Date()
  if (Number.isNaN(d.getTime())) return new Date().toISOString().split('T')[0]
  d.setDate(d.getDate() + days)
  return d.toISOString().split('T')[0]
}

export function HotelSearchBar({
  initialCity = 'Goa',
  initialCheckIn,
  initialCheckOut,
  initialAdults = 2,
  initialChildren = 0,
  initialRooms = 1,
  onSearch,
}) {
  const navigate = useNavigate()
  const [city, setCity] = useState(initialCity || 'Goa')
  const [checkIn, setCheckIn] = useState(initialCheckIn || addDays(null, 14))
  const [checkOut, setCheckOut] = useState(initialCheckOut || addDays(initialCheckIn || null, initialCheckIn ? 2 : 16))
  const [adults, setAdults] = useState(Math.max(1, Number(initialAdults) || 2))
  const [children, setChildren] = useState(Math.max(0, Number(initialChildren) || 0))
  const [rooms, setRooms] = useState(Math.max(1, Number(initialRooms) || 1))
  const [cityModalOpen, setCityModalOpen] = useState(false)
  const [validationMsg, setValidationMsg] = useState('')

  const cityMeta = getMapLocation(city)
  const nights = calculateNights(checkIn, checkOut)

  const handleCheckInChange = (val) => {
    setCheckIn(val)
    if (checkOut <= val) {
      setCheckOut(addDays(val, 1))
    }
    setValidationMsg('')
  }

  const handleCheckOutChange = (val) => {
    if (val <= checkIn) {
      setValidationMsg('Check-out date must be after check-in date.')
      return
    }
    setCheckOut(val)
    setValidationMsg('')
  }

  const handleSubmit = (e) => {
    e.preventDefault()
    if (!city.trim()) {
      setValidationMsg('Please select a destination city.')
      return
    }
    if (checkOut <= checkIn) {
      setValidationMsg('Check-out date must be after check-in date.')
      return
    }
    const safeAdults = Math.max(1, Math.min(50, Number(adults) || 1))
    const safeChildren = Math.max(0, Math.min(50, Number(children) || 0))
    const safeRooms = Math.max(1, Math.min(25, Number(rooms) || 1))
    setValidationMsg('')
    onSearch?.({
      city: city.trim(),
      checkIn,
      checkOut,
      nights: calculateNights(checkIn, checkOut),
      adults: safeAdults,
      children: safeChildren,
      rooms: safeRooms,
      passengers: safeAdults + safeChildren,
    })
  }

  const Counter = ({ label, value, min = 0, max = 50, onChange }) => (
    <div className="rounded-xl border border-slate-200 bg-white px-2.5 py-1.5">
      <p className="text-[10px] font-bold uppercase tracking-wider text-slate-500">{label}</p>
      <div className="mt-0.5 flex items-center justify-between gap-1">
        <button
          type="button"
          onClick={() => onChange(Math.max(min, (Number(value) || 0) - 1))}
          disabled={Number(value) <= min}
          className="flex h-6 w-6 shrink-0 items-center justify-center rounded-md border border-slate-300 bg-slate-50 text-slate-700 hover:bg-blue-50 disabled:opacity-35 cursor-pointer"
          aria-label={`Decrease ${label}`}
        >
          <Minus className="h-3 w-3" />
        </button>
        <input
          type="number"
          min={min}
          max={max}
          inputMode="numeric"
          value={value}
          aria-label={label}
          onChange={(e) => {
            const raw = e.target.value
            if (raw === '') {
              onChange('')
              return
            }
            const parsed = parseInt(raw, 10)
            if (!Number.isNaN(parsed)) onChange(Math.max(min, Math.min(max, parsed)))
          }}
          onBlur={() => {
            if (value === '' || Number(value) < min) onChange(min)
          }}
          className="w-full min-w-[26px] bg-transparent text-center text-xs font-extrabold text-slate-900 tabular-nums focus:outline-none"
        />
        <button
          type="button"
          onClick={() => onChange(Math.min(max, (Number(value) || 0) + 1))}
          disabled={Number(value) >= max}
          className="flex h-6 w-6 shrink-0 items-center justify-center rounded-md border border-slate-300 bg-slate-50 text-slate-700 hover:bg-blue-50 disabled:opacity-35 cursor-pointer"
          aria-label={`Increase ${label}`}
        >
          <Plus className="h-3 w-3" />
        </button>
      </div>
    </div>
  )

  return (
    <div className="rounded-3xl bg-white shadow-2xl shadow-slate-950/20 border border-slate-200/80 p-4 sm:p-5">
      {/* Mode Switcher Tabs */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 pb-4">
        <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar" role="tablist" aria-label="Travel modes">
          {MODES.map((m) => {
            const Icon = m.icon
            const active = m.id === 'hotels'
            return (
              <button
                key={m.id}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => {
                  if (!active) navigate(`${m.route}?to=${encodeURIComponent(city)}&date=${checkIn}&passengers=${(Number(adults) || 1) + (Number(children) || 0)}`)
                }}
                className={`inline-flex items-center gap-2 rounded-xl px-4 py-2 text-sm font-bold whitespace-nowrap transition-all cursor-pointer ${
                  active
                    ? 'bg-blue-600 text-white shadow-md shadow-blue-600/25'
                    : 'bg-slate-50 text-slate-600 hover:bg-slate-100 hover:text-slate-900'
                }`}
              >
                <Icon className="h-4 w-4 shrink-0" />
                {m.label}
              </button>
            )
          })}
        </div>

        <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-200 bg-emerald-50 px-3 py-1 text-xs font-extrabold text-emerald-700 tabular-nums">
          {nights} Night{nights === 1 ? '' : 's'} · {rooms} Room{rooms === 1 ? '' : 's'} · {(Number(adults) || 1) + (Number(children) || 0)} Guest{(Number(adults) || 1) + (Number(children) || 0) === 1 ? '' : 's'}
        </span>
      </div>

      {/* Form */}
      <form onSubmit={handleSubmit} className="mt-4 space-y-3">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-3 items-stretch">
          {/* City Picker */}
          <button
            type="button"
            onClick={() => setCityModalOpen(true)}
            className="lg:col-span-4 flex items-center gap-3 rounded-2xl border border-slate-200 bg-slate-50/70 px-3.5 py-2.5 text-left hover:border-blue-400 transition-all cursor-pointer"
          >
            <CityThumbnail
              city={cityMeta?.city || city}
              country={cityMeta?.country || 'India'}
              code={cityMeta?.code || ''}
              className="h-11 w-11 rounded-xl shrink-0"
            />
            <div className="min-w-0">
              <span className="flex items-center gap-1 text-[10.5px] font-bold uppercase tracking-wider text-slate-500">
                <MapPin className="h-3 w-3 text-orange-500" /> City / Destination
              </span>
              <p className="text-base font-extrabold text-slate-900 truncate">{city}</p>
              <p className="text-[11px] text-slate-500 truncate">
                {cityMeta ? `${cityMeta.country} · ${cityMeta.code}` : 'Search Indian or worldwide cities'}
              </p>
            </div>
          </button>

          {/* Check-in */}
          <label className="lg:col-span-2 block rounded-2xl border border-slate-200 bg-slate-50/70 px-3.5 py-2.5 focus-within:border-blue-500 focus-within:bg-white">
            <span className="flex items-center gap-1 text-[10.5px] font-bold uppercase tracking-wider text-slate-500">
              <Calendar className="h-3 w-3 text-blue-600" /> Check-in
            </span>
            <input
              type="date"
              value={checkIn}
              onChange={(e) => handleCheckInChange(e.target.value)}
              className="mt-1.5 w-full bg-transparent text-sm font-bold text-slate-900 focus:outline-none tabular-nums"
            />
          </label>

          {/* Check-out */}
          <label className="lg:col-span-2 block rounded-2xl border border-slate-200 bg-slate-50/70 px-3.5 py-2.5 focus-within:border-blue-500 focus-within:bg-white">
            <span className="flex items-center gap-1 text-[10.5px] font-bold uppercase tracking-wider text-slate-500">
              <Calendar className="h-3 w-3 text-orange-500" /> Check-out
            </span>
            <input
              type="date"
              min={addDays(checkIn, 1)}
              value={checkOut}
              onChange={(e) => handleCheckOutChange(e.target.value)}
              className="mt-1.5 w-full bg-transparent text-sm font-bold text-slate-900 focus:outline-none tabular-nums"
            />
          </label>

          {/* Adults / Children / Rooms */}
          <div className="lg:col-span-4 grid grid-cols-3 gap-2">
            <Counter label="Adults" value={adults} min={1} max={50} onChange={setAdults} />
            <Counter label="Children" value={children} min={0} max={50} onChange={setChildren} />
            <Counter label="Rooms" value={rooms} min={1} max={25} onChange={setRooms} />
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-1.5 text-xs text-slate-500">
            <Users className="h-3.5 w-3.5 text-blue-600" />
            <span>Popular stay cities:</span>
            {['Goa', 'Jaipur', 'Manali', 'Mumbai', 'Dubai', 'Singapore', 'Paris'].map((c) => (
              <button
                key={c}
                type="button"
                onClick={() => setCity(c)}
                className="rounded-full border border-slate-200 bg-slate-50 px-2.5 py-0.5 font-semibold text-slate-700 hover:border-blue-300 hover:bg-blue-50 hover:text-blue-700 cursor-pointer"
              >
                {c}
              </button>
            ))}
          </div>

          <button
            type="submit"
            className="inline-flex items-center justify-center gap-2 rounded-2xl bg-gradient-to-r from-orange-500 to-coral-500 px-7 py-2.5 text-sm font-extrabold text-white shadow-lg shadow-orange-500/25 hover:from-orange-600 hover:to-rose-600 cursor-pointer"
          >
            <Search className="h-4 w-4" />
            Search Hotels
          </button>
        </div>

        {validationMsg && (
          <p className="text-xs font-semibold text-rose-600" role="alert">
            {validationMsg}
          </p>
        )}
      </form>

      <CityPickerModal
        open={cityModalOpen}
        defaultTab="all"
        title="Select hotel city or destination"
        selectedValue={city}
        onSelect={(entry) => {
          setCity(entry.city)
          setCityModalOpen(false)
        }}
        onClose={() => setCityModalOpen(false)}
      />
    </div>
  )
}

