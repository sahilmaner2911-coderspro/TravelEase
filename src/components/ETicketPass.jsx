import { useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import {
  Plane,
  TrainFront,
  Bus,
  Building2,
  Printer,
  Copy,
  Check,
  Home,
  Briefcase,
  Sun,
  Moon,
  Clock,
  Route,
  Calendar,
  CreditCard,
} from 'lucide-react'
import travelEaseLogo from '../assets/travelease-logo.png'
import { getModeLabel } from '../utils/bookingId'
import { getTravelPeriod } from '../utils/travelPeriod'
import { formatTimeTo12Hour } from '../utils/formatTime'
import { useToast } from './ToastProvider'

const MODE_META = {
  FLIGHT: { icon: Plane, accent: 'from-blue-600 to-indigo-700', pill: 'bg-blue-50 text-blue-700 border-blue-200' },
  TRAIN: { icon: TrainFront, accent: 'from-sky-600 to-blue-800', pill: 'bg-sky-50 text-sky-700 border-sky-200' },
  BUS: { icon: Bus, accent: 'from-orange-500 to-rose-600', pill: 'bg-orange-50 text-orange-700 border-orange-200' },
  HOTEL: { icon: Building2, accent: 'from-emerald-600 to-teal-700', pill: 'bg-emerald-50 text-emerald-700 border-emerald-200' },
}

/**
 * Deterministic hash-based 21×21 QR-style verification matrix encoded from the Booking ID.
 * Keeps the boarding pass crisp, offline-ready, and unique per booking ID.
 */
function buildMatrix(seedStr) {
  const size = 21
  const grid = Array.from({ length: size }, () => Array(size).fill(false))

  const drawFinder = (ox, oy) => {
    for (let r = 0; r < 7; r += 1) {
      for (let c = 0; c < 7; c += 1) {
        const edge = r === 0 || r === 6 || c === 0 || c === 6
        const center = r >= 2 && r <= 4 && c >= 2 && c <= 4
        grid[oy + r][ox + c] = edge || center
      }
    }
  }
  drawFinder(0, 0)
  drawFinder(size - 7, 0)
  drawFinder(0, size - 7)

  // Deterministic LCG seeded from booking ID
  let h = 2166136261
  for (let i = 0; i < seedStr.length; i += 1) {
    h ^= seedStr.charCodeAt(i)
    h = Math.imul(h, 16777619)
  }
  const nextBit = () => {
    h ^= h << 13
    h ^= h >>> 17
    h ^= h << 5
    return (h >>> 0) % 2 === 1
  }

  for (let r = 0; r < size; r += 1) {
    for (let c = 0; c < size; c += 1) {
      const inTL = r < 8 && c < 8
      const inTR = r < 8 && c >= size - 8
      const inBL = r >= size - 8 && c < 8
      if (inTL || inTR || inBL) continue
      if (r === 6 || c === 6) {
        grid[r][c] = (r + c) % 2 === 0
      } else {
        grid[r][c] = nextBit()
      }
    }
  }
  return grid
}

function TicketQrCode({ value }) {
  const grid = useMemo(() => buildMatrix(String(value || 'TE-TICKET')), [value])
  const size = grid.length
  return (
    <svg
      viewBox={`0 0 ${size + 2} ${size + 2}`}
      className="h-32 w-32 rounded-xl bg-white p-1.5 border border-slate-200 shadow-inner"
      role="img"
      aria-label={`Verification QR code for booking ${value}`}
    >
      <rect x="0" y="0" width={size + 2} height={size + 2} fill="#ffffff" />
      {grid.map((row, r) =>
        row.map((on, c) =>
          on ? <rect key={`${r}-${c}`} x={c + 1} y={r + 1} width="1" height="1" fill="#0f172a" /> : null
        )
      )}
    </svg>
  )
}

function TicketBarcode({ value }) {
  const bars = useMemo(() => {
    let h = 5381
    const str = String(value || 'TRAVELEASE')
    for (let i = 0; i < str.length; i += 1) {
      h = (Math.imul(h, 33) ^ str.charCodeAt(i)) >>> 0
    }
    return Array.from({ length: 34 }, (_, idx) => {
      h = (Math.imul(h, 1664525) + 1013904223 + idx) >>> 0
      return (h % 3) + 1
    })
  }, [value])

  let x = 0
  return (
    <svg viewBox="0 0 88 20" className="h-6 w-full max-w-[160px]" aria-hidden="true">
      {bars.map((w, i) => {
        const curX = x
        x += w
        if (i % 2 === 1) return null
        return <rect key={i} x={curX} y="0" width={Math.max(1, w)} height="20" fill="#0f172a" />
      })}
    </svg>
  )
}

export function ETicketPass({ booking, onClose }) {
  const [copied, setCopied] = useState(false)
  const { pushToast } = useToast()

  if (!booking) return null

  const modeLabel = getModeLabel(booking.type)
  const meta = MODE_META[modeLabel] || MODE_META.FLIGHT
  const Icon = meta.icon
  const isHotel = modeLabel === 'HOTEL'

  const fromName = booking.from || String(booking.title || '').split('→')[0]?.replace(/\(.*?\)/g, '').trim() || ''
  const toName = booking.to || String(booking.title || '').split('→')[1]?.replace(/\(.*?\)/g, '').trim() || ''
  const fromCode = booking.fromCode || (fromName ? fromName.slice(0, 3).toUpperCase() : 'ORI')
  const toCode = booking.toCode || (toName ? toName.slice(0, 3).toUpperCase() : 'DST')

  const timeParts = String(booking.time || '').split(/[–-]/)
  const rawDepart = booking.depart || timeParts[0]?.trim() || '09:00'
  const rawArrive = booking.arrive || timeParts[1]?.trim() || '11:30'
  const departTime = formatTimeTo12Hour(rawDepart)
  const arriveTime = formatTimeTo12Hour(rawArrive)
  const period = !isHotel ? getTravelPeriod(rawDepart) : null

  const seatOrRoom = isHotel
    ? booking.roomType || 'Deluxe Room'
    : Array.isArray(booking.seats) && booking.seats.length > 0
    ? booking.seats.join(', ')
    : modeLabel === 'TRAIN'
    ? 'Coach B2 · Auto'
    : modeLabel === 'BUS'
    ? 'Berth U4 · Auto'
    : 'Auto-assigned'

  const gateOrPoint = isHotel
    ? `Check-in ${formatTimeTo12Hour(booking.checkInTime || '12:00 PM')}`
    : modeLabel === 'TRAIN'
    ? 'Platform 4'
    : modeLabel === 'BUS'
    ? 'Boarding Bay A7'
    : booking.gate || 'Gate B12'

  const handleCopyId = async () => {
    try {
      await navigator.clipboard.writeText(booking.id)
    } catch {
      // ignore clipboard errors
    }
    setCopied(true)
    pushToast(`Booking ID ${booking.id} copied!`, 'success')
    setTimeout(() => setCopied(false), 2000)
  }

  const handlePrint = () => {
    window.print()
  }

  return (
    <div className="space-y-5">
      {/* Printable Boarding Pass Card */}
      <div
        id="te-printable-ticket"
        className="relative overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-xl text-left"
      >
        {/* Top Colored Brand Strip */}
        <div className={`bg-gradient-to-r ${meta.accent} px-5 sm:px-6 py-4 text-white flex flex-wrap items-center justify-between gap-3`}>
          <div className="flex items-center gap-2.5">
            <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-white p-1 shadow-sm">
              <img src={travelEaseLogo} alt="TravelEase logo" className="h-7 w-7 object-contain" />
            </span>
            <div>
              <p className="font-display text-lg font-extrabold leading-none tracking-tight">
                TravelEase
              </p>
              <p className="text-[10px] uppercase tracking-widest text-white/80 font-semibold mt-0.5">
                E-Ticket &amp; Boarding Pass
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <span className="inline-flex items-center gap-1 rounded-full bg-white/20 px-2.5 py-1 text-[11px] font-extrabold uppercase tracking-wider">
              <Icon className="h-3.5 w-3.5" /> {modeLabel}
            </span>
            <span className="rounded-full bg-emerald-400 text-emerald-950 px-2.5 py-1 text-[11px] font-extrabold uppercase tracking-wider">
              CONFIRMED
            </span>
          </div>
        </div>

        {/* Horizontal Pass Body + Right Perforated Stub */}
        <div className="flex flex-col md:flex-row">
          {/* Main Left Section */}
          <div className="flex-1 p-5 sm:p-6 space-y-5">
            {/* PNR Header */}
            <div className="flex flex-wrap items-center justify-between gap-2 pb-4 border-b border-slate-100">
              <div>
                <p className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
                  Booking ID / PNR
                </p>
                <p className="font-mono text-lg sm:text-xl font-extrabold text-slate-900 tracking-wide">
                  {booking.id}
                </p>
              </div>
              <div className="text-right">
                <p className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
                  Operator / Property
                </p>
                <p className="text-xs sm:text-sm font-bold text-slate-800">{booking.provider || 'TravelEase Partner'}</p>
              </div>
            </div>

            {/* Route or Hotel Stay Section */}
            {isHotel ? (
              <div className="rounded-2xl bg-slate-50 border border-slate-200/80 p-4 flex flex-wrap items-center justify-between gap-3">
                <div>
                  <p className="text-[11px] font-bold uppercase tracking-wider text-emerald-700">Hotel Reservation</p>
                  <h2 className="font-display text-2xl font-extrabold text-slate-900 mt-0.5">{booking.title}</h2>
                  <p className="text-xs text-slate-500 mt-0.5">{booking.provider}</p>
                </div>
                <div className="text-right">
                  <p className="text-[11px] font-bold text-slate-500 flex items-center justify-end gap-1">
                    <Calendar className="h-3.5 w-3.5 text-emerald-600" /> Check-in
                  </p>
                  <p className="font-display text-lg font-extrabold text-slate-900 tabular-nums">{booking.date}</p>
                </div>
              </div>
            ) : (
              <div className="flex items-center justify-between gap-3 sm:gap-5">
                <div className="min-w-[80px]">
                  <p className="font-display text-3xl sm:text-4xl font-extrabold text-slate-900 tracking-tight">
                    {fromCode}
                  </p>
                  <p className="text-xs font-bold text-slate-700 truncate max-w-[140px]">{fromName}</p>
                  <p className="mt-1 font-mono text-sm font-extrabold text-blue-700 tabular-nums">{departTime}</p>
                </div>

                <div className="flex-1 flex flex-col items-center px-1">
                  <div className="flex flex-wrap items-center justify-center gap-1.5 text-[11px] font-semibold text-slate-500 tabular-nums">
                    {booking.duration && (
                      <span className="inline-flex items-center gap-1">
                        <Clock className="h-3 w-3" /> {booking.duration}
                      </span>
                    )}
                    {booking.distanceLabel && (
                      <span className="inline-flex items-center gap-1 text-slate-400">
                        <Route className="h-3 w-3" /> {booking.distanceLabel}
                      </span>
                    )}
                  </div>
                  <div className="my-2 flex w-full items-center gap-1">
                    <span className="h-2.5 w-2.5 rounded-full bg-blue-600 shrink-0" />
                    <span className="h-[2px] flex-1 border-t-2 border-dashed border-slate-300" />
                    <Icon className="h-4 w-4 text-blue-600 shrink-0" />
                    <span className="h-[2px] flex-1 border-t-2 border-dashed border-slate-300" />
                    <span className="h-2.5 w-2.5 rounded-full bg-orange-500 shrink-0" />
                  </div>
                  {period && (
                    <span
                      className={`inline-flex items-center gap-1 rounded-full border px-2 py-0.5 text-[10px] font-bold ${
                        period === 'day'
                          ? 'border-amber-200 bg-amber-50 text-amber-800'
                          : 'border-indigo-200 bg-indigo-50 text-indigo-800'
                      }`}
                    >
                      {period === 'day' ? <Sun className="h-3 w-3 text-amber-500" /> : <Moon className="h-3 w-3 text-indigo-500" />}
                      {period === 'day' ? 'Day Travel' : 'Night Travel'}
                    </span>
                  )}
                </div>

                <div className="min-w-[80px] text-right">
                  <p className="font-display text-3xl sm:text-4xl font-extrabold text-slate-900 tracking-tight">
                    {toCode}
                  </p>
                  <p className="ml-auto text-xs font-bold text-slate-700 truncate max-w-[140px]">{toName}</p>
                  <p className="mt-1 font-mono text-sm font-extrabold text-orange-600 tabular-nums">{arriveTime}</p>
                </div>
              </div>
            )}

            {/* Details Grid */}
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-4 border-t border-slate-100 pt-4 text-xs">
              <div>
                <p className="text-[10px] font-bold uppercase tracking-wider text-slate-400">Passenger</p>
                <p className="font-bold text-slate-900 mt-0.5 truncate">{booking.travelerName || 'Lead Traveler'}</p>
              </div>
              <div>
                <p className="text-[10px] font-bold uppercase tracking-wider text-slate-400">Travel Date</p>
                <p className="font-bold text-slate-900 mt-0.5 tabular-nums">{booking.date}</p>
              </div>
              <div>
                <p className="text-[10px] font-bold uppercase tracking-wider text-slate-400">Travellers</p>
                <p className="font-bold text-slate-900 mt-0.5 tabular-nums">{booking.passengers || 1}</p>
              </div>
              <div>
                <p className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
                  {isHotel ? 'Room Type' : 'Class / Seat'}
                </p>
                <p className="font-bold text-slate-900 mt-0.5">{booking.cabin ? `${booking.cabin} · ` : ''}{seatOrRoom}</p>
              </div>
              <div>
                <p className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
                  {isHotel ? 'Timing' : modeLabel === 'TRAIN' ? 'Platform' : modeLabel === 'BUS' ? 'Boarding Bay' : 'Gate'}
                </p>
                <p className="font-bold text-slate-900 mt-0.5">{gateOrPoint}</p>
              </div>
              <div>
                <p className="text-[10px] font-bold uppercase tracking-wider text-slate-400 flex items-center gap-1">
                  <CreditCard className="h-3 w-3" /> Paid Via
                </p>
                <p className="font-bold text-slate-900 mt-0.5">{booking.paymentMethod || 'UPI'}</p>
              </div>
            </div>
          </div>

          {/* Perforated Divider & Right Verification Stub */}
          <div className="relative flex flex-col items-center justify-center border-t-2 md:border-t-0 md:border-l-2 border-dashed border-slate-300 bg-slate-50/90 p-5 md:w-56 shrink-0 gap-3 text-center">
            {/* Boarding Pass Circular Cutout Notches */}
            <span className="hidden md:block absolute -left-3 -top-3 h-6 w-6 rounded-full bg-slate-100 border border-slate-200" aria-hidden="true" />
            <span className="hidden md:block absolute -left-3 -bottom-3 h-6 w-6 rounded-full bg-slate-100 border border-slate-200" aria-hidden="true" />

            <p className="text-[10px] font-extrabold uppercase tracking-widest text-slate-500">
              Boarding Pass
            </p>
            <TicketQrCode value={booking.id} />
            <TicketBarcode value={booking.id} />
            <div className="w-full border-t border-slate-200 pt-2.5">
              <p className="text-[10px] font-bold uppercase tracking-wider text-slate-400">Total Paid</p>
              <p className="font-display text-xl font-extrabold text-blue-700 tabular-nums">
                ₹{Number(booking.amount || 0).toLocaleString('en-IN')}
              </p>
            </div>
            <p className="text-[10px] font-mono text-slate-500">{booking.id}</p>
          </div>
        </div>
      </div>

      {/* Action Buttons (Hidden when printing) */}
      <div className="print:hidden flex flex-wrap items-center justify-center gap-2.5">
        <button
          type="button"
          onClick={handlePrint}
          className="inline-flex items-center gap-2 rounded-xl bg-blue-600 px-5 py-2.5 text-sm font-bold text-white shadow-sm hover:bg-blue-700 transition-colors cursor-pointer"
        >
          <Printer className="h-4 w-4" />
          Download / Print Ticket
        </button>

        <button
          type="button"
          onClick={handleCopyId}
          className="inline-flex items-center gap-2 rounded-xl border border-slate-300 bg-white px-4 py-2.5 text-sm font-bold text-slate-700 hover:bg-slate-50 transition-colors cursor-pointer"
        >
          {copied ? (
            <>
              <Check className="h-4 w-4 text-emerald-600" /> Copied ID
            </>
          ) : (
            <>
              <Copy className="h-4 w-4" /> Copy Booking ID
            </>
          )}
        </button>

        <Link
          to="/profile?tab=bookings"
          onClick={() => onClose?.()}
          className="inline-flex items-center gap-2 rounded-xl border border-slate-300 bg-white px-4 py-2.5 text-sm font-bold text-slate-700 hover:bg-slate-50 transition-colors"
        >
          <Briefcase className="h-4 w-4" /> View My Bookings
        </Link>

        <Link
          to="/"
          onClick={() => onClose?.()}
          className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-slate-100 px-4 py-2.5 text-sm font-bold text-slate-700 hover:bg-slate-200 transition-colors"
        >
          <Home className="h-4 w-4" /> Back to Home
        </Link>
      </div>
    </div>
  )
}

