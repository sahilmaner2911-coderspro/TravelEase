import { Link } from 'react-router-dom'
import { Check, Copy } from 'lucide-react'
import { MEDIA } from '../assets/media'

const FALLBACK_IMAGE_BY_MODE = {
  Flights: MEDIA.goa,
  Bus: MEDIA.mumbai,
  Hotels: MEDIA.hotelHeritage,
  Trains: MEDIA.kerala,
  Combo: MEDIA.kashmir,
}

const ROUTE_BY_MODE = {
  Flights: '/flights',
  Bus: '/bus',
  Hotels: '/hotels',
  Trains: '/trains',
  Combo: '/ai-planner',
}

export function OfferCard({ deal, isCopied = false, onCopy }) {
  const imageSrc = deal.image || FALLBACK_IMAGE_BY_MODE[deal.mode] || MEDIA.goa
  const targetRoute = ROUTE_BY_MODE[deal.mode] || '/flights'

  return (
    <article className="group flex flex-col sm:flex-row gap-4 rounded-xl border border-slate-200 bg-white p-3.5 sm:p-4 shadow-sm transition-all duration-200 hover:shadow-md hover:border-slate-300">
      {/* Left Thumbnail */}
      <div className="relative h-40 w-full sm:h-36 sm:w-36 shrink-0 overflow-hidden rounded-lg bg-slate-100">
        <img
          src={imageSrc}
          alt={deal.title}
          loading="lazy"
          className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
        />
      </div>

      {/* Right Content */}
      <div className="flex flex-1 min-w-0 flex-col justify-between">
        <div>
          <div className="flex items-center justify-between gap-2">
            <span className="text-[11px] font-semibold uppercase tracking-wide text-slate-500">
              {deal.mode}
            </span>
            <span className="text-[10px] font-semibold uppercase tracking-wider text-slate-400">
              T&amp;C&apos;S APPLY
            </span>
          </div>

          <h2 className="mt-1.5 font-display text-base sm:text-lg font-extrabold leading-snug text-slate-900">
            {deal.title}
          </h2>

          <div className="my-2 h-[2px] w-10 bg-red-500" />

          <p className="text-xs sm:text-sm text-slate-600 line-clamp-1">
            {deal.subtitle}
          </p>
        </div>

        {/* Bottom Row: Code + Book Now */}
        <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
          <button
            type="button"
            onClick={() => onCopy?.(deal)}
            title="Click to copy coupon code"
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-700 hover:text-blue-600 transition-colors cursor-pointer"
          >
            {isCopied ? (
              <>
                <Check className="h-3.5 w-3.5 text-emerald-600" />
                <span className="font-bold text-emerald-700">Copied: {deal.code}</span>
              </>
            ) : (
              <>
                <span className="text-slate-500">Code:</span>
                <span className="font-mono font-bold text-slate-900 group-hover:text-blue-700">
                  {deal.code}
                </span>
                <Copy className="h-3 w-3 text-slate-400" />
              </>
            )}
          </button>

          <Link
            to={targetRoute}
            className="text-xs font-extrabold uppercase tracking-wide text-blue-600 hover:text-blue-700 hover:underline transition-colors"
          >
            BOOK NOW
          </Link>
        </div>
      </div>
    </article>
  )
}

