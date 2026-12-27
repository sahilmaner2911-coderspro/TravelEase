import { useState } from 'react'
import {
  Heart,
  Clock,
  Luggage,
  ShieldCheck,
  Armchair,
  ChevronDown,
  ChevronUp,
  ArrowRight,
  GraduationCap,
  Sun,
  Moon,
} from 'lucide-react'
import { usePreferences } from '../context/PreferencesContext'
import { useWishlist } from '../context/WishlistContext'
import { useToast } from './ToastProvider'
import { DemoBadge } from './DemoBadge'
import { getTravelPeriod } from '../utils/travelPeriod'
import { formatTimeTo12Hour } from '../utils/formatTime'

export function FlightCard({
  flight,
  passengers = 1,
  showStudentFare = false,
  onSelect,
}) {
  const [expanded, setExpanded] = useState(false)
  const { formatPrice } = usePreferences()
  const { isWishlisted, toggleWishlist } = useWishlist()
  const { pushToast } = useToast()

  const wishId = `flight-${flight.id}`
  const saved = isWishlisted(wishId)
  const effectivePrice =
    showStudentFare && flight.studentEligible && flight.studentPrice
      ? flight.studentPrice
      : flight.price
  const safePax = Math.max(1, Number(passengers) || 1)
  const totalEst = effectivePrice * safePax
  const period = getTravelPeriod(flight.depart)

  const handleWishlist = () => {
    const added = toggleWishlist({
      id: wishId,
      type: 'flight',
      title: `${flight.from} → ${flight.to} · ${flight.provider}`,
      subtitle: `${flight.code} · ${formatTimeTo12Hour(flight.depart)} – ${formatTimeTo12Hour(flight.arrive)} · ${flight.cabin}`,
      priceInr: effectivePrice,
      link: `/flights?from=${encodeURIComponent(flight.from)}&to=${encodeURIComponent(flight.to)}&cabinClass=${encodeURIComponent(flight.cabin)}`,
    })
    pushToast(
      added ? `Saved ${flight.provider} ${flight.code} to wishlist.` : `Removed from wishlist.`,
      'info'
    )
  }

  return (
    <article className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm transition-all hover:border-blue-300 hover:shadow-lg">
      <div className="p-4 sm:p-5">
        {/* Top Row */}
        <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-slate-100">
          <div className="flex items-center gap-3">
            <span
              className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl font-display text-xs font-extrabold tracking-tight border border-black/5"
              style={{ backgroundColor: flight.airlineBg, color: flight.airlineColor }}
              aria-hidden="true"
            >
              {flight.airlineCode}
            </span>
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <h3 className="text-sm font-extrabold text-slate-900">{flight.provider}</h3>
                <span className="rounded bg-slate-100 px-1.5 py-0.5 font-mono text-[11px] font-semibold text-slate-600">
                  {flight.code}
                </span>
              </div>
              <p className="text-xs text-slate-500">
                {flight.airlineType} · {flight.cabin}
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <span
              className={`inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-[10.5px] font-bold ${
                period === 'day'
                  ? 'border-amber-200 bg-amber-50 text-amber-800'
                  : 'border-indigo-200 bg-indigo-50 text-indigo-800'
              }`}
              title={period === 'day' ? 'Day departure (6:00 AM – 5:59 PM)' : 'Night / overnight departure (6:00 PM – 5:59 AM)'}
            >
              {period === 'day' ? <Sun className="h-3 w-3 text-amber-500" /> : <Moon className="h-3 w-3 text-indigo-500" />}
              {period === 'day' ? 'Day' : 'Night'}
            </span>
            {flight.flightCategory && (
              <span
                className={`rounded-full border px-2.5 py-0.5 text-[10.5px] font-extrabold uppercase tracking-wider ${
                  flight.isInternational
                    ? 'border-indigo-200 bg-indigo-50 text-indigo-700'
                    : 'border-emerald-200 bg-emerald-50 text-emerald-700'
                }`}
              >
                {flight.flightCategory === 'INTERNATIONAL' ? 'International' : 'Domestic'}
              </span>
            )}
            {flight.badge && (
              <span className="rounded-full border border-emerald-200 bg-emerald-50 px-2.5 py-0.5 text-[11px] font-bold text-emerald-700">
                {flight.badge}
              </span>
            )}
            {showStudentFare && flight.studentEligible && (
              <span className="inline-flex items-center gap-1 rounded-full border border-violet-200 bg-violet-50 px-2.5 py-0.5 text-[11px] font-bold text-violet-700">
                <GraduationCap className="h-3 w-3" /> Student Fare
              </span>
            )}
            <button
              type="button"
              onClick={handleWishlist}
              aria-label={saved ? 'Remove flight from wishlist' : 'Add flight to wishlist'}
              className="flex h-8 w-8 items-center justify-center rounded-full border border-slate-200 bg-slate-50 text-slate-500 hover:border-rose-200 hover:bg-rose-50 hover:text-rose-500 transition-colors cursor-pointer"
            >
              <Heart className={`h-4 w-4 ${saved ? 'fill-rose-500 text-rose-500' : ''}`} />
            </button>
          </div>
        </div>

        {/* Main Row */}
        <div className="mt-4 grid grid-cols-1 gap-4 lg:grid-cols-12 lg:items-center">
          {/* Times & Route */}
          <div className="lg:col-span-7 flex items-center justify-between gap-3 sm:gap-5">
            <div className="min-w-[82px]">
              <p className="font-display text-2xl font-extrabold text-slate-900 tabular-nums">
                {formatTimeTo12Hour(flight.depart)}
              </p>
              <p className="text-xs font-bold text-slate-700">{flight.fromCode}</p>
              <p className="text-[11px] text-slate-500 truncate max-w-[130px]" title={flight.fromAirport}>
                {flight.from}
                {flight.fromIsNearby && ` (+${flight.fromDistanceKm} km)`}
              </p>
            </div>

            <div className="flex-1 flex flex-col items-center px-1">
              <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-slate-500 tabular-nums">
                <Clock className="h-3 w-3" />
                {flight.duration}
                {flight.distanceLabel && (
                  <span className="text-slate-400">• {flight.distanceLabel}</span>
                )}
              </span>
              <div className="my-1.5 flex w-full items-center gap-1">
                <span className="h-2 w-2 rounded-full bg-blue-600" />
                <span className="h-[2px] flex-1 rounded-full bg-gradient-to-r from-blue-500 via-slate-300 to-orange-500" />
                <span className="h-2 w-2 rounded-full bg-orange-500" />
              </div>
              <span
                className={`text-[11px] font-bold ${
                  flight.stopsCount === 0 ? 'text-emerald-600' : 'text-amber-700'
                }`}
              >
                {flight.stops}
              </span>
            </div>

            <div className="min-w-[82px] text-right">
              <p className="font-display text-2xl font-extrabold text-slate-900 tabular-nums">
                {formatTimeTo12Hour(flight.arrive)}
                {flight.dayOffset > 0 && (
                  <sup className="ml-0.5 text-[10px] font-bold text-orange-600">+{flight.dayOffset}d</sup>
                )}
              </p>
              <p className="text-xs font-bold text-slate-700">{flight.toCode}</p>
              <p className="ml-auto text-[11px] text-slate-500 truncate max-w-[130px]" title={flight.toAirport}>
                {flight.to}
                {flight.toIsNearby && ` (+${flight.toDistanceKm} km)`}
              </p>
            </div>
          </div>

          {/* Price & CTA */}
          <div className="lg:col-span-5 flex flex-wrap sm:flex-nowrap items-center justify-between gap-3 border-t lg:border-t-0 lg:border-l border-slate-100 pt-3 lg:pt-0 lg:pl-5">
            <div>
              {showStudentFare && flight.studentEligible && flight.studentPrice && (
                <p className="text-[11px] text-slate-400 line-through tabular-nums">
                  {formatPrice(flight.price, { showApprox: true })}
                </p>
              )}
              <p className="font-display text-2xl font-extrabold text-slate-900 tabular-nums leading-none">
                {formatPrice(effectivePrice, { showApprox: true })}
              </p>
              <p className="mt-1 text-[11px] text-slate-500 tabular-nums">
                {formatPrice(effectivePrice, { showApprox: true })} × {safePax} ={' '}
                <strong className="text-slate-800">{formatPrice(totalEst, { showApprox: true })}</strong>
              </p>
              <p className="mt-0.5 text-[11px] font-semibold text-amber-700">
                {flight.seatsLeft} seats left
              </p>
            </div>

            <button
              type="button"
              onClick={() => onSelect(flight)}
              className="inline-flex shrink-0 items-center gap-1.5 rounded-xl bg-gradient-to-r from-blue-600 to-indigo-600 px-5 py-2.5 text-sm font-bold text-white shadow-sm hover:from-blue-700 hover:to-indigo-700 transition-all cursor-pointer"
            >
              Select Flight
              <ArrowRight className="h-4 w-4" />
            </button>
          </div>
        </div>

        {/* Highlights Bar & Details Toggle */}
        <div className="mt-4 flex flex-wrap items-center justify-between gap-2 border-t border-slate-50 pt-3">
          <div className="flex flex-wrap items-center gap-2 text-[11px] font-semibold text-slate-600">
            <span className="inline-flex items-center gap-1 rounded-md bg-slate-100 px-2 py-1">
              <Luggage className="h-3 w-3 text-blue-600" />
              {flight.baggage}
            </span>
            {flight.freeSeatSelection && (
              <span className="inline-flex items-center gap-1 rounded-md bg-emerald-50 px-2 py-1 text-emerald-700">
                <Armchair className="h-3 w-3" /> Free seat selection
              </span>
            )}
            {flight.refundable && (
              <span className="inline-flex items-center gap-1 rounded-md bg-sky-50 px-2 py-1 text-sky-700">
                <ShieldCheck className="h-3 w-3" /> {flight.freeCancellation ? 'Free cancellation' : 'Refundable'}
              </span>
            )}
          </div>

          <button
            type="button"
            onClick={() => setExpanded((v) => !v)}
            className="inline-flex items-center gap-1 text-xs font-bold text-blue-600 hover:text-blue-700 cursor-pointer"
          >
            {expanded ? 'Hide Details' : 'View Details'}
            {expanded ? <ChevronUp className="h-3.5 w-3.5" /> : <ChevronDown className="h-3.5 w-3.5" />}
          </button>
        </div>
      </div>

      {/* Expanded Flight Details */}
      {expanded && (
        <div className="border-t border-slate-200 bg-slate-50/80 px-5 py-4 text-xs text-slate-600 animate-fade-up">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            <div>
              <p className="font-bold text-slate-900">Departure Airport</p>
              <p className="mt-0.5">{flight.fromAirport} ({flight.fromCode})</p>
              {flight.fromIsNearby && (
                <p className="mt-0.5 text-amber-700 font-medium">
                  Nearby airport (~{flight.fromDistanceKm} km from {flight.from})
                </p>
              )}
            </div>
            <div>
              <p className="font-bold text-slate-900">Arrival Airport</p>
              <p className="mt-0.5">{flight.toAirport} ({flight.toCode})</p>
              {flight.toIsNearby && (
                <p className="mt-0.5 text-amber-700 font-medium">
                  Nearby airport (~{flight.toDistanceKm} km from {flight.to})
                </p>
              )}
            </div>
            <div>
              <p className="font-bold text-slate-900">Fare &amp; Policies</p>
              <p className="mt-0.5">Baggage: {flight.baggage}</p>
              <p>Cancellation: {flight.freeCancellation ? 'Free cancellation' : flight.refundable ? 'Partial refund applicable' : 'Non-refundable fare'}</p>
              {flight.studentEligible && (
                <p className="text-violet-700 font-medium">Student fare requires valid ID verification.</p>
              )}
              {flight.visaNotice && (
                <p className="mt-1 text-indigo-700 font-medium">{flight.visaNotice}</p>
              )}
            </div>
          </div>
        </div>
      )}
    </article>
  )
}

