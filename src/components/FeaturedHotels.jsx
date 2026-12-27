import { Star, MapPin, ArrowRight, Heart } from 'lucide-react'
import { DemoBadge } from './DemoBadge'
import { usePreferences } from '../context/PreferencesContext'
import { useWishlist } from '../context/WishlistContext'
import { useToast } from './ToastProvider'

export function FeaturedHotels({ hotels = [], onSelectHotel }) {
  const { formatPrice } = usePreferences()
  const { isWishlisted, toggleWishlist } = useWishlist()
  const { pushToast } = useToast()

  const handleSave = (hotel) => {
    const added = toggleWishlist({
      id: `hotel-${hotel.id}`,
      type: 'hotel',
      title: hotel.name,
      subtitle: hotel.area,
      priceInr: hotel.pricePerNight,
      image: hotel.image,
      link: `/hotels?to=${encodeURIComponent(hotel.city)}`,
    })
    pushToast(
      added ? `Saved ${hotel.name} to wishlist.` : `Removed ${hotel.name} from wishlist.`,
      'info'
    )
  }

  return (
    <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
      {hotels.map((hotel) => {
        const saved = isWishlisted(`hotel-${hotel.id}`)
        return (
        <article
          key={hotel.id}
          className="group flex flex-col overflow-hidden rounded-3xl border border-slate-200/80 bg-white shadow-sm hover:shadow-xl hover:-translate-y-1 transition-all duration-300"
        >
          <div className="relative aspect-[4/3] overflow-hidden bg-slate-200">
            <img
              src={hotel.image}
              alt={hotel.name}
              className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
              loading="lazy"
            />
            <div className="absolute top-3 left-3 flex flex-col gap-1.5 items-start">
              <span className="rounded-full bg-blue-600 px-2.5 py-0.5 text-[11px] font-bold text-white shadow-sm">
                {hotel.tag}
              </span>
            </div>
            <button
              type="button"
              onClick={() => handleSave(hotel)}
              aria-label={saved ? `Remove ${hotel.name} from wishlist` : `Save ${hotel.name} to wishlist`}
              className="absolute top-3 right-3 flex h-8 w-8 items-center justify-center rounded-full bg-white/95 shadow-sm hover:scale-110 transition-transform cursor-pointer"
            >
              <Heart className={`h-4 w-4 ${saved ? 'fill-rose-500 text-rose-500' : 'text-slate-600'}`} />
            </button>
          </div>

          <div className="flex flex-1 flex-col p-4">
            <div className="flex items-start justify-between gap-2">
              <div>
                <h3 className="font-display text-base font-bold text-slate-900 leading-snug">
                  {hotel.name}
                </h3>
                <p className="mt-1 flex items-center gap-1 text-xs text-slate-500">
                  <MapPin className="h-3 w-3 shrink-0 text-slate-400" />
                  <span className="truncate">{hotel.area}</span>
                </p>
              </div>
              <span className="inline-flex items-center gap-1 rounded-lg bg-emerald-50 px-2 py-1 text-xs font-bold text-emerald-700 shrink-0">
                <Star className="h-3 w-3 fill-emerald-600 text-emerald-600" />
                {hotel.rating}
              </span>
            </div>

            <div className="mt-3 flex flex-wrap gap-1.5">
              {hotel.amenities.slice(0, 3).map((amenity) => (
                <span
                  key={amenity}
                  className="rounded-md bg-slate-100 px-2 py-0.5 text-[10px] font-semibold text-slate-600"
                >
                  {amenity}
                </span>
              ))}
            </div>

            <div className="mt-auto pt-4 flex items-end justify-between border-t border-slate-100">
              <div>
                <p className="text-[11px] text-slate-400 line-through tabular-nums">
                  {formatPrice(hotel.originalPrice, { showApprox: true })}
                </p>
                <p className="text-lg font-extrabold text-slate-900 tabular-nums leading-none">
                  {formatPrice(hotel.pricePerNight, { showApprox: true })}
                  <span className="text-[11px] font-medium text-slate-500"> /night</span>
                </p>
              </div>
              <button
                type="button"
                onClick={() => onSelectHotel?.(hotel)}
                className="inline-flex items-center gap-1 rounded-xl bg-slate-900 px-3 py-2 text-xs font-bold text-white hover:bg-blue-600 transition-colors cursor-pointer"
              >
                Book Now
                <ArrowRight className="h-3 w-3" />
              </button>
            </div>
          </div>
        </article>
        )
      })}
    </div>
  )
}

