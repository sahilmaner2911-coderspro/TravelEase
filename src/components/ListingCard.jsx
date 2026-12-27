import { Plane, Bus, TrainFront, Star, Clock, MapPin, ArrowRight, Sun, Moon } from 'lucide-react'
import { DemoBadge } from './DemoBadge'
import { getTravelPeriod } from '../utils/travelPeriod'
import { formatTimeTo12Hour } from '../utils/formatTime'

const MODE_ICON = {
  flights: Plane,
  bus: Bus,
  trains: TrainFront,
}

export function ListingCard({ item, mode, passengers = 1, onSelect }) {
  if (mode === 'hotels') {
    const total = item.pricePerNight * Math.max(1, Math.ceil(passengers / 2))
    return (
      <article className="flex flex-col sm:flex-row overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm hover:shadow-lg transition-all">
        <div className="relative sm:w-64 aspect-[4/3] sm:aspect-auto shrink-0 bg-slate-200">
          <img src={item.image} alt={item.name} className="h-full w-full object-cover" />
        </div>
        <div className="flex flex-1 flex-col justify-between p-5">
          <div>
            <div className="flex items-start justify-between gap-3">
              <div>
                <span className="text-[11px] font-bold uppercase tracking-wider text-blue-600">
                  {item.tag}
                </span>
                <h3 className="font-display text-xl font-bold text-slate-900">{item.name}</h3>
                <p className="mt-1 flex items-center gap-1 text-xs text-slate-500">
                  <MapPin className="h-3.5 w-3.5" />
                  {item.area}
                </p>
              </div>
              <div className="flex items-center gap-1 rounded-xl bg-emerald-50 px-2.5 py-1 text-sm font-bold text-emerald-700 shrink-0">
                <Star className="h-4 w-4 fill-emerald-600 text-emerald-600" />
                {item.rating}
                <span className="text-[11px] font-medium text-emerald-700/80">({item.reviews})</span>
              </div>
            </div>

            <div className="mt-3 flex flex-wrap gap-1.5">
              {item.amenities.map((a) => (
                <span
                  key={a}
                  className="rounded-lg bg-slate-100 px-2.5 py-1 text-xs font-medium text-slate-600"
                >
                  {a}
                </span>
              ))}
            </div>
          </div>

          <div className="mt-5 flex flex-wrap items-end justify-between gap-3 border-t border-slate-100 pt-4">
            <div>
              <p className="text-xs text-slate-400 line-through tabular-nums">
                ₹{item.originalPrice.toLocaleString('en-IN')} / night
              </p>
              <p className="text-2xl font-extrabold text-slate-900 tabular-nums leading-none">
                ₹{item.pricePerNight.toLocaleString('en-IN')}
                <span className="text-xs font-medium text-slate-500"> / night</span>
              </p>
              <p className="mt-1 text-[11px] text-slate-500">
                Est. ₹{total.toLocaleString('en-IN')} for {passengers} guest{passengers > 1 ? 's' : ''}
              </p>
            </div>
            <button
              type="button"
              onClick={() => onSelect(item)}
              className="inline-flex items-center gap-2 rounded-xl bg-blue-600 px-5 py-2.5 text-sm font-bold text-white shadow-sm hover:bg-blue-700 transition-colors cursor-pointer"
            >
              Select Stay
              <ArrowRight className="h-4 w-4" />
            </button>
          </div>
        </div>
      </article>
    )
  }

  const Icon = MODE_ICON[mode] || Plane
  const safePax = Math.max(1, Number(passengers) || 1)
  const totalFare = item.price * safePax
  const period = getTravelPeriod(item.depart)

  return (
    <article className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm hover:shadow-lg hover:border-blue-200 transition-all">
      <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-slate-100">
        <div className="flex items-center gap-2.5">
          <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-blue-50 text-blue-600">
            <Icon className="h-4.5 w-4.5" />
          </span>
          <div>
            <h3 className="text-sm font-bold text-slate-900">{item.provider}</h3>
            <p className="text-xs text-slate-500">
              {item.code} · {item.cabin}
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
          {item.badge && (
            <span className="rounded-full bg-emerald-50 border border-emerald-200 px-2.5 py-0.5 text-[11px] font-bold text-emerald-700">
              {item.badge}
            </span>
          )}
        </div>
      </div>

      <div className="mt-4 grid grid-cols-1 gap-4 md:grid-cols-12 md:items-center">
        {/* Schedule */}
        <div className="md:col-span-7 flex items-center justify-between gap-4">
          <div className="min-w-[80px]">
            <p className="font-display text-2xl font-extrabold text-slate-900 tabular-nums">
              {formatTimeTo12Hour(item.depart)}
            </p>
            <p className="text-xs font-semibold text-slate-600">{item.from}</p>
            <p className="text-[11px] text-slate-400 truncate max-w-[110px]">{item.fromCode}</p>
          </div>

          <div className="flex-1 flex flex-col items-center px-2">
            <span className="text-[11px] font-semibold text-slate-500 flex items-center gap-1 tabular-nums">
              <Clock className="h-3 w-3" />
              {item.duration}
              {item.distanceLabel && (
                <span className="text-slate-400">• {item.distanceLabel}</span>
              )}
            </span>
            <div className="my-1.5 flex w-full items-center gap-1">
              <span className="h-2 w-2 rounded-full bg-blue-600" />
              <span className="h-[2px] flex-1 bg-gradient-to-r from-blue-500 via-slate-300 to-orange-500 rounded-full" />
              <span className="h-2 w-2 rounded-full bg-orange-500" />
            </div>
            <span className="text-[11px] font-medium text-slate-500">{item.stops}</span>
          </div>

          <div className="min-w-[80px] text-right">
            <p className="font-display text-2xl font-extrabold text-slate-900 tabular-nums">
              {formatTimeTo12Hour(item.arrive)}
            </p>
            <p className="text-xs font-semibold text-slate-600">{item.to}</p>
            <p className="text-[11px] text-slate-400 truncate max-w-[110px] ml-auto">{item.toCode}</p>
          </div>
        </div>

        {/* Price & Action */}
        <div className="md:col-span-5 flex flex-row md:flex-col lg:flex-row items-center md:items-end lg:items-center justify-between gap-3 border-t md:border-t-0 md:border-l border-slate-100 pt-3 md:pt-0 md:pl-5">
          <div>
            <p className="text-2xl font-extrabold text-slate-900 tabular-nums">
              ₹{item.price.toLocaleString('en-IN')}
            </p>
            <p className="text-[11px] text-slate-500 tabular-nums">
              ₹{item.price.toLocaleString('en-IN')} × {safePax} ={' '}
              <strong className="text-slate-800">₹{totalFare.toLocaleString('en-IN')}</strong>
            </p>
            <p className="text-[11px] font-semibold text-amber-700 mt-0.5">
              {item.seatsLeft} seats left
            </p>
          </div>
          <button
            type="button"
            onClick={() => onSelect(item)}
            className="inline-flex items-center gap-1.5 rounded-xl bg-gradient-to-r from-blue-600 to-indigo-600 px-5 py-2.5 text-sm font-bold text-white shadow-sm hover:from-blue-700 hover:to-indigo-700 transition-all cursor-pointer shrink-0"
          >
            Book Now
            <ArrowRight className="h-4 w-4" />
          </button>
        </div>
      </div>

      {/* Amenities */}
      <div className="mt-3 flex flex-wrap gap-1.5 pt-3 border-t border-slate-50">
        {item.amenities?.map((am) => (
          <span
            key={am}
            className="rounded-md bg-slate-100 px-2 py-0.5 text-[11px] font-medium text-slate-600"
          >
            {am}
          </span>
        ))}
      </div>
    </article>
  )
}

