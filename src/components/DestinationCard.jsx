import { Link } from 'react-router-dom'
import { Star, ArrowRight, CalendarDays, Heart } from 'lucide-react'
import { DemoBadge } from './DemoBadge'
import { usePreferences } from '../context/PreferencesContext'
import { useWishlist } from '../context/WishlistContext'
import { useToast } from './ToastProvider'

export function DestinationCard({ destination }) {
  const { formatPrice } = usePreferences()
  const { isWishlisted, toggleWishlist } = useWishlist()
  const { pushToast } = useToast()
  const saved = isWishlisted(`dest-${destination.id}`)
  const searchUrl = `/flights?from=${encodeURIComponent(destination.fromDefault || 'Pune')}&to=${encodeURIComponent(destination.name)}&passengers=2`

  const handleWishlist = () => {
    const added = toggleWishlist({
      id: `dest-${destination.id}`,
      type: 'destination',
      title: destination.name,
      subtitle: `${destination.state} · ${destination.duration}`,
      priceInr: destination.startingPrice,
      image: destination.image,
      link: searchUrl,
    })
    pushToast(
      added ? `Saved ${destination.name} to wishlist.` : `Removed ${destination.name} from wishlist.`,
      'info'
    )
  }

  return (
    <article className="group flex flex-col overflow-hidden rounded-3xl border border-slate-200/80 bg-white shadow-sm hover:shadow-xl hover:-translate-y-1 transition-all duration-300">
      <div className="relative aspect-[4/3] overflow-hidden bg-slate-200">
        <img
          src={destination.image}
          alt={`${destination.name}, ${destination.state}`}
          className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
          loading="lazy"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-slate-950/75 via-slate-950/15 to-transparent" />

        <div className="absolute top-3 right-3 flex items-center gap-1.5">
            <span className="inline-flex items-center gap-1 rounded-full bg-white/95 px-2.5 py-0.5 text-xs font-bold text-slate-900 shadow-sm">
              <Star className="h-3.5 w-3.5 fill-amber-400 text-amber-400" />
              {destination.rating}
            </span>
            <button
              type="button"
              onClick={handleWishlist}
              aria-label={saved ? `Remove ${destination.name} from wishlist` : `Save ${destination.name} to wishlist`}
              className="flex h-7 w-7 items-center justify-center rounded-full bg-white/95 text-slate-600 shadow-sm hover:scale-110 transition-transform cursor-pointer"
            >
              <Heart className={`h-3.5 w-3.5 ${saved ? 'fill-rose-500 text-rose-500' : 'text-slate-600'}`} />
            </button>
        </div>

        <div className="absolute bottom-3 left-4 right-4 text-white">
          <p className="text-[11px] font-semibold uppercase tracking-widest text-sky-200">
            {destination.state} · {destination.duration}
          </p>
          <h3 className="mt-0.5 font-display text-2xl font-extrabold leading-tight">
            {destination.name}
          </h3>
        </div>
      </div>

      <div className="flex flex-1 flex-col p-5">
        <p className="text-sm leading-relaxed text-slate-600">{destination.tagline}</p>

        <div className="mt-3 flex flex-wrap gap-1.5">
          {destination.highlights.slice(0, 3).map((spot) => (
            <span
              key={spot}
              className="rounded-lg bg-slate-100 px-2.5 py-1 text-[11px] font-medium text-slate-600"
            >
              {spot}
            </span>
          ))}
        </div>

        <div className="mt-auto pt-4 flex items-end justify-between border-t border-slate-100">
          <div>
            <p className="text-[11px] font-medium text-slate-500 flex items-center gap-1">
              <CalendarDays className="h-3 w-3" />
              Best: {destination.bestTime}
            </p>
            <p className="mt-0.5 text-lg font-extrabold text-slate-900 tabular-nums">
              {formatPrice(destination.startingPrice, { showApprox: true })}
              <span className="text-xs font-medium text-slate-500"> onwards</span>
            </p>
          </div>
          <Link
            to={searchUrl}
            className="inline-flex items-center gap-1.5 rounded-xl bg-blue-50 px-3.5 py-2 text-xs font-bold text-blue-700 hover:bg-blue-600 hover:text-white transition-colors"
          >
            Explore
            <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </div>
      </div>
    </article>
  )
}

