import { useState } from 'react'
import {
  X,
  Star,
  MapPin,
  Clock,
  ShieldCheck,
  Navigation,
  ArrowRight,
  Check,
} from 'lucide-react'
import { ROOM_TYPES, MEAL_PLANS, getHotelNightlyPrice } from '../../data/hotelsData'
import { formatTimeTo12Hour } from '../../utils/formatTime'

export function HotelDetailsModal({
  hotel,
  nights = 1,
  rooms = 1,
  adults = 2,
  childrenCount = 0,
  initialRoomType = 'standard',
  initialMealPlan = 'room-only',
  onBook,
  onClose,
}) {
  const [activePhoto, setActivePhoto] = useState(0)
  const [roomType, setRoomType] = useState(initialRoomType)
  const [mealPlan, setMealPlan] = useState(initialMealPlan)

  if (!hotel) return null

  const gallery = Array.isArray(hotel.gallery) && hotel.gallery.length ? hotel.gallery : [hotel.image]
  const nightly = getHotelNightlyPrice(hotel, roomType, mealPlan)
  const totalPrice = nightly * nights * rooms
  const selectedRoomObj = ROOM_TYPES.find((r) => r.id === roomType) || ROOM_TYPES[0]
  const selectedMealObj = MEAL_PLANS.find((m) => m.id === mealPlan) || MEAL_PLANS[0]

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/65 backdrop-blur-sm p-4"
      role="dialog"
      aria-modal="true"
      aria-label={`${hotel.name} details`}
    >
      <div className="w-full max-w-4xl max-h-[92vh] overflow-y-auto rounded-3xl bg-white shadow-2xl border border-slate-200 animate-fade-up">
        {/* Header */}
        <div className="sticky top-0 z-10 flex items-center justify-between border-b border-slate-100 bg-white/95 backdrop-blur-sm px-6 py-4">
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2">
              <span className="rounded-full bg-blue-50 px-2.5 py-0.5 text-[10.5px] font-extrabold uppercase text-blue-700">
                {hotel.propertyType}
              </span>
              <span className="inline-flex items-center gap-0.5 text-amber-500">
                {Array.from({ length: hotel.stars || 4 }).map((_, i) => (
                  <Star key={i} className="h-3.5 w-3.5 fill-amber-400" />
                ))}
              </span>
              <span className="rounded-full bg-emerald-50 px-2 py-0.5 text-xs font-bold text-emerald-700">
                {hotel.rating} ({hotel.reviews} reviews)
              </span>
            </div>
            <h2 className="mt-1 font-display text-xl sm:text-2xl font-extrabold text-slate-900 truncate">
              {hotel.name}
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-xl p-2 text-slate-400 hover:bg-slate-100 hover:text-slate-700 cursor-pointer"
            aria-label="Close hotel details"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="p-6 space-y-6">
          {/* Photo Gallery */}
          <div className="space-y-2.5">
            <div className="aspect-[16/8] w-full overflow-hidden rounded-2xl bg-slate-100">
              <img
                src={gallery[activePhoto]}
                alt={`${hotel.name} view ${activePhoto + 1}`}
                className="h-full w-full object-cover"
              />
            </div>
            <div className="grid grid-cols-4 gap-2.5">
              {gallery.map((src, idx) => (
                <button
                  key={idx}
                  type="button"
                  onClick={() => setActivePhoto(idx)}
                  className={`aspect-[16/10] overflow-hidden rounded-xl border-2 transition-all cursor-pointer ${
                    activePhoto === idx ? 'border-blue-600 ring-2 ring-blue-600/20' : 'border-transparent opacity-75 hover:opacity-100'
                  }`}
                >
                  <img src={src} alt="" className="h-full w-full object-cover" />
                </button>
              ))}
            </div>
          </div>

          {/* Key Stay Info */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
            <div className="rounded-2xl border border-slate-200 bg-slate-50 p-3.5">
              <p className="font-bold text-slate-500 flex items-center gap-1.5">
                <MapPin className="h-3.5 w-3.5 text-orange-500" /> Address
              </p>
              <p className="mt-1 font-semibold text-slate-900">{hotel.address}</p>
            </div>
            <div className="rounded-2xl border border-slate-200 bg-slate-50 p-3.5">
              <p className="font-bold text-slate-500 flex items-center gap-1.5">
                <Navigation className="h-3.5 w-3.5 text-blue-600" /> Distance
              </p>
              <p className="mt-1 font-semibold text-slate-900">{hotel.distanceLabel}</p>
              <p className="text-[11px] text-slate-500 mt-0.5">Calculated via Haversine distance</p>
            </div>
            <div className="rounded-2xl border border-slate-200 bg-slate-50 p-3.5">
              <p className="font-bold text-slate-500 flex items-center gap-1.5">
                <Clock className="h-3.5 w-3.5 text-emerald-600" /> Check-in / Check-out
              </p>
              <p className="mt-1 font-semibold text-slate-900">
                {formatTimeTo12Hour(hotel.checkInTime || '12:00 PM')} / {formatTimeTo12Hour(hotel.checkOutTime || '11:00 AM')}
              </p>
            </div>
          </div>

          {/* Cancellation & Amenities */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="rounded-2xl border border-emerald-200 bg-emerald-50/60 p-4">
              <p className="flex items-center gap-1.5 text-xs font-extrabold text-emerald-900">
                <ShieldCheck className="h-4 w-4 text-emerald-600" /> Cancellation Policy
              </p>
              <p className="mt-1 text-xs text-emerald-800">{hotel.cancellationPolicy}</p>
            </div>
            <div className="rounded-2xl border border-slate-200 p-4">
              <p className="text-xs font-extrabold text-slate-900 mb-2">Included Amenities</p>
              <div className="flex flex-wrap gap-1.5">
                {hotel.amenities?.map((am) => (
                  <span key={am} className="inline-flex items-center gap-1 rounded-lg bg-slate-100 px-2.5 py-1 text-[11px] font-semibold text-slate-700">
                    <Check className="h-3 w-3 text-emerald-600" /> {am}
                  </span>
                ))}
              </div>
            </div>
          </div>

          {/* Room Type & Meal Plan Selectors */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <p className="text-xs font-extrabold text-slate-900 mb-2">Select Room Type</p>
              <div className="space-y-2">
                {ROOM_TYPES.map((rt) => (
                  <button
                    key={rt.id}
                    type="button"
                    onClick={() => setRoomType(rt.id)}
                    className={`flex w-full items-center justify-between rounded-xl border-2 px-3.5 py-2.5 text-left transition-all cursor-pointer ${
                      roomType === rt.id ? 'border-blue-600 bg-blue-50' : 'border-slate-200 hover:border-blue-300'
                    }`}
                  >
                    <div>
                      <p className="text-xs font-extrabold text-slate-900">{rt.label}</p>
                      <p className="text-[11px] text-slate-500">{rt.desc}</p>
                    </div>
                    <span className="text-xs font-bold text-blue-700 tabular-nums">
                      {rt.surcharge === 0 ? 'Included' : `+₹${rt.surcharge.toLocaleString('en-IN')}`}
                    </span>
                  </button>
                ))}
              </div>
            </div>

            <div>
              <p className="text-xs font-extrabold text-slate-900 mb-2">Select Meal Plan</p>
              <div className="space-y-2">
                {MEAL_PLANS.map((mp) => (
                  <button
                    key={mp.id}
                    type="button"
                    onClick={() => setMealPlan(mp.id)}
                    className={`flex w-full items-center justify-between rounded-xl border-2 px-3.5 py-2.5 text-left transition-all cursor-pointer ${
                      mealPlan === mp.id ? 'border-emerald-600 bg-emerald-50' : 'border-slate-200 hover:border-emerald-300'
                    }`}
                  >
                    <div>
                      <p className="text-xs font-extrabold text-slate-900">{mp.label}</p>
                      <p className="text-[11px] text-slate-500">{mp.desc}</p>
                    </div>
                    <span className="text-xs font-bold text-emerald-700 tabular-nums">
                      {mp.surcharge === 0 ? 'Included' : `+₹${mp.surcharge.toLocaleString('en-IN')}`}
                    </span>
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Sticky-like Total & Book CTA */}
          <div className="flex flex-wrap items-center justify-between gap-4 rounded-2xl bg-slate-900 p-5 text-white">
            <div>
              <p className="text-[11px] text-slate-300">
                {selectedRoomObj.label} · {selectedMealObj.label} · {adults} adult(s){childrenCount ? `, ${childrenCount} child(ren)` : ''}
              </p>
              <p className="mt-1 font-display text-2xl font-extrabold tabular-nums">
                ₹{totalPrice.toLocaleString('en-IN')}
                <span className="ml-2 text-xs font-medium text-slate-300">
                  (₹{nightly.toLocaleString('en-IN')}/night × {nights}N × {rooms}R)
                </span>
              </p>
            </div>
            <button
              type="button"
              onClick={() =>
                onBook?.({
                  hotel,
                  roomType,
                  mealPlan,
                  roomTypeLabel: selectedRoomObj.label,
                  mealPlanLabel: selectedMealObj.label,
                  unitPricePerNight: nightly,
                  nights,
                  rooms,
                  adults,
                  childrenCount,
                })
              }
              className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-orange-500 to-coral-500 px-6 py-3 text-sm font-extrabold text-white shadow-lg hover:from-orange-600 hover:to-rose-600 cursor-pointer"
            >
              Book Now <ArrowRight className="h-4 w-4" />
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}

