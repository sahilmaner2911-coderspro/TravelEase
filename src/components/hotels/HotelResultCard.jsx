import { useState } from 'react'
import { Star, MapPin, Navigation, ArrowRight, Eye, Heart } from 'lucide-react'
import { ROOM_TYPES, MEAL_PLANS, getHotelNightlyPrice } from '../../data/hotelsData'
import { useWishlist } from '../../context/WishlistContext'
import { useToast } from '../ToastProvider'

export function HotelResultCard({
  hotel,
  nights = 1,
  rooms = 1,
  adults = 2,
  childrenCount = 0,
  onViewDetails,
  onBook,
}) {
  const [roomType, setRoomType] = useState('standard')
  const [mealPlan, setMealPlan] = useState('room-only')
  const { isWishlisted, toggleWishlist } = useWishlist()
  const { pushToast } = useToast()

  const saved = isWishlisted(hotel.id)
  const nightly = getHotelNightlyPrice(hotel, roomType, mealPlan)
  const totalPrice = nightly * nights * rooms
  const roomObj = ROOM_TYPES.find((r) => r.id === roomType) || ROOM_TYPES[0]
  const mealObj = MEAL_PLANS.find((m) => m.id === mealPlan) || MEAL_PLANS[0]

  const handleSave = () => {
    const added = toggleWishlist({
      id: hotel.id,
      type: 'hotel',
      title: hotel.name,
      subtitle: `${hotel.area} · ${hotel.propertyType}`,
      priceInr: hotel.pricePerNight,
      image: hotel.image,
      link: `/hotels?to=${encodeURIComponent(hotel.city)}`,
    })
    pushToast(added ? `Saved ${hotel.name} to wishlist.` : `Removed ${hotel.name} from wishlist.`, 'info')
  }

  return (
    <article className="flex flex-col lg:flex-row overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm hover:border-blue-300 hover:shadow-lg transition-all">
      {/* Photo */}
      <div className="relative lg:w-64 h-52 lg:h-auto shrink-0 bg-slate-200 overflow-hidden">
        <img
          src={hotel.image}
          alt={hotel.name}
          loading="lazy"
          className="h-full w-full object-cover"
        />
        <span className="absolute top-3 left-3 rounded-full bg-slate-950/75 px-2.5 py-0.5 text-[10.5px] font-bold uppercase text-white backdrop-blur-sm">
          {hotel.propertyType}
        </span>
        <button
          type="button"
          onClick={handleSave}
          aria-label={saved ? `Remove ${hotel.name} from wishlist` : `Save ${hotel.name} to wishlist`}
          className="absolute top-3 right-3 flex h-8 w-8 items-center justify-center rounded-full bg-white/95 shadow-sm hover:scale-110 transition-transform cursor-pointer"
        >
          <Heart className={`h-4 w-4 ${saved ? 'fill-rose-500 text-rose-500' : 'text-slate-600'}`} />
        </button>
      </div>

      {/* Main Content */}
      <div className="flex-1 p-5 flex flex-col justify-between gap-4">
        <div>
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-2">
                <span className="inline-flex items-center gap-0.5">
                  {Array.from({ length: hotel.stars || 4 }).map((_, i) => (
                    <Star key={i} className="h-3.5 w-3.5 fill-amber-400 text-amber-400" />
                  ))}
                </span>
                <span className="text-[11px] font-bold text-blue-600 uppercase tracking-wider">{hotel.tag}</span>
              </div>
              <h3 className="mt-1 font-display text-xl font-extrabold text-slate-900 leading-snug">
                {hotel.name}
              </h3>
              <p className="mt-1 flex flex-wrap items-center gap-3 text-xs text-slate-500">
                <span className="inline-flex items-center gap-1">
                  <MapPin className="h-3.5 w-3.5 text-orange-500" /> {hotel.area}
                </span>
                <span className="inline-flex items-center gap-1 text-sky-700 font-semibold">
                  <Navigation className="h-3.5 w-3.5" /> {hotel.distanceLabel}
                </span>
              </p>
            </div>

            <div className="flex items-center gap-1 rounded-xl bg-emerald-50 border border-emerald-100 px-2.5 py-1 text-sm font-extrabold text-emerald-700 shrink-0">
              <Star className="h-4 w-4 fill-emerald-600 text-emerald-600" />
              {hotel.rating}
              <span className="text-[11px] font-medium text-emerald-700/80">({hotel.reviews})</span>
            </div>
          </div>

          {/* Amenities */}
          <div className="mt-3 flex flex-wrap gap-1.5">
            {hotel.amenities?.slice(0, 6).map((a) => (
              <span key={a} className="rounded-lg bg-slate-100 px-2 py-0.5 text-[11px] font-medium text-slate-600">
                {a}
              </span>
            ))}
          </div>

          {/* Inline Room Type & Meal Plan Selectors */}
          <div className="mt-4 grid grid-cols-1 sm:grid-cols-2 gap-3 rounded-xl border border-slate-100 bg-slate-50 p-3">
            <div>
              <p className="text-[10px] font-bold uppercase tracking-wider text-slate-500 mb-1.5">Room Type</p>
              <div className="flex flex-wrap gap-1.5">
                {ROOM_TYPES.map((rt) => (
                  <button
                    key={rt.id}
                    type="button"
                    onClick={() => setRoomType(rt.id)}
                    className={`rounded-lg border px-2.5 py-1 text-[11px] font-bold transition-colors cursor-pointer ${
                      roomType === rt.id
                        ? 'border-blue-600 bg-blue-600 text-white'
                        : 'border-slate-200 bg-white text-slate-700 hover:border-blue-300'
                    }`}
                  >
                    {rt.label}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <p className="text-[10px] font-bold uppercase tracking-wider text-slate-500 mb-1.5">Meal Plan</p>
              <select
                value={mealPlan}
                onChange={(e) => setMealPlan(e.target.value)}
                aria-label={`Meal plan for ${hotel.name}`}
                className="w-full rounded-lg border border-slate-200 bg-white px-2.5 py-1 text-[11px] font-bold text-slate-800 focus:border-blue-500 focus:outline-none cursor-pointer"
              >
                {MEAL_PLANS.map((mp) => (
                  <option key={mp.id} value={mp.id}>
                    {mp.label} {mp.surcharge === 0 ? '(Included)' : `(+₹${mp.surcharge}/night)`}
                  </option>
                ))}
              </select>
            </div>
          </div>
        </div>

        {/* Footer Price & Actions */}
        <div className="flex flex-wrap items-end justify-between gap-3 border-t border-slate-100 pt-3">
          <div>
            {hotel.originalPrice > hotel.pricePerNight && roomType === 'standard' && mealPlan === 'room-only' && (
              <p className="text-xs text-slate-400 line-through tabular-nums">
                ₹{hotel.originalPrice.toLocaleString('en-IN')} / night
              </p>
            )}
            <p className="text-2xl font-extrabold text-slate-900 tabular-nums leading-none">
              ₹{nightly.toLocaleString('en-IN')}
              <span className="text-xs font-medium text-slate-500"> / night</span>
            </p>
            <p className="mt-1 text-[11px] text-slate-500 tabular-nums">
              ₹{nightly.toLocaleString('en-IN')} × {nights}N × {rooms}R ={' '}
              <strong className="text-slate-800">₹{totalPrice.toLocaleString('en-IN')}</strong>
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => onViewDetails?.({ hotel, roomType, mealPlan })}
              className="inline-flex items-center gap-1.5 rounded-xl border border-slate-300 bg-white px-4 py-2.5 text-xs font-bold text-slate-700 hover:border-blue-300 hover:text-blue-700 transition-colors cursor-pointer"
            >
              <Eye className="h-3.5 w-3.5" /> View Details
            </button>
            <button
              type="button"
              onClick={() =>
                onBook?.({
                  hotel,
                  roomType,
                  mealPlan,
                  roomTypeLabel: roomObj.label,
                  mealPlanLabel: mealObj.label,
                  unitPricePerNight: nightly,
                  nights,
                  rooms,
                  adults,
                  childrenCount,
                })
              }
              className="inline-flex items-center gap-1.5 rounded-xl bg-gradient-to-r from-blue-600 to-indigo-600 px-5 py-2.5 text-sm font-bold text-white shadow-sm hover:from-blue-700 hover:to-indigo-700 transition-all cursor-pointer"
            >
              Book Now <ArrowRight className="h-4 w-4" />
            </button>
          </div>
        </div>
      </div>
    </article>
  )
}

