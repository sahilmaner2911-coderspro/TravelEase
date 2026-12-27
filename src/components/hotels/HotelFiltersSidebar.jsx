import { SlidersHorizontal, Star, RotateCcw, ArrowUpDown } from 'lucide-react'
import { HOTEL_AMENITIES, PROPERTY_TYPES } from '../../data/hotelsData'

export function HotelFiltersSidebar({ filters, onChange, onReset, maxPossiblePrice = 12000 }) {
  const toggleArray = (key, value) => {
    const current = filters[key] || []
    const next = current.includes(value)
      ? current.filter((v) => v !== value)
      : [...current, value]
    onChange({ ...filters, [key]: next })
  }

  return (
    <aside className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm space-y-5">
      <div className="flex items-center justify-between border-b border-slate-100 pb-3">
        <div className="flex items-center gap-2">
          <SlidersHorizontal className="h-4 w-4 text-blue-600" />
          <h2 className="font-display text-sm font-extrabold text-slate-900">Hotel Filters</h2>
        </div>
        <button
          type="button"
          onClick={onReset}
          className="inline-flex items-center gap-1 text-[11px] font-bold text-blue-600 hover:underline cursor-pointer"
        >
          <RotateCcw className="h-3 w-3" /> Clear All
        </button>
      </div>

      {/* Price Range */}
      <div>
        <div className="flex items-center justify-between text-xs font-bold text-slate-700">
          <span>Max Price / Night</span>
          <span className="tabular-nums text-blue-700">₹{Number(filters.maxPrice).toLocaleString('en-IN')}</span>
        </div>
        <input
          type="range"
          min={1000}
          max={Math.max(10000, maxPossiblePrice)}
          step={250}
          value={filters.maxPrice}
          onChange={(e) => onChange({ ...filters, maxPrice: Number(e.target.value) })}
          className="mt-2 w-full accent-blue-600 cursor-pointer"
        />
        <div className="flex justify-between text-[10px] text-slate-400">
          <span>₹1,000</span>
          <span>₹{Math.max(10000, maxPossiblePrice).toLocaleString('en-IN')}</span>
        </div>
      </div>

      {/* Star Rating */}
      <div className="border-t border-slate-100 pt-4">
        <p className="text-xs font-bold text-slate-700 mb-2">Star Rating</p>
        <div className="grid grid-cols-3 gap-1.5">
          {[3, 4, 5].map((star) => {
            const active = filters.stars.includes(star)
            return (
              <button
                key={star}
                type="button"
                onClick={() => toggleArray('stars', star)}
                className={`inline-flex items-center justify-center gap-1 rounded-xl border py-2 text-xs font-bold transition-colors cursor-pointer ${
                  active
                    ? 'border-amber-500 bg-amber-50 text-amber-800'
                    : 'border-slate-200 bg-slate-50 text-slate-700 hover:bg-slate-100'
                }`}
              >
                {star} <Star className={`h-3 w-3 ${active ? 'fill-amber-400 text-amber-500' : 'text-slate-400'}`} />
              </button>
            )
          })}
        </div>
      </div>

      {/* Guest Rating */}
      <div className="border-t border-slate-100 pt-4">
        <p className="text-xs font-bold text-slate-700 mb-2">Guest Rating</p>
        <div className="grid grid-cols-4 gap-1.5">
          {[
            { val: 0, label: 'Any' },
            { val: 3.5, label: '3.5+' },
            { val: 4.0, label: '4.0+' },
            { val: 4.5, label: '4.5+' },
          ].map((opt) => (
            <button
              key={opt.val}
              type="button"
              onClick={() => onChange({ ...filters, minRating: opt.val })}
              className={`rounded-xl border py-1.5 text-[11px] font-bold transition-colors cursor-pointer ${
                filters.minRating === opt.val
                  ? 'border-emerald-600 bg-emerald-50 text-emerald-700'
                  : 'border-slate-200 bg-slate-50 text-slate-700 hover:bg-slate-100'
              }`}
            >
              {opt.label}
            </button>
          ))}
        </div>
      </div>

      {/* Property Type */}
      <div className="border-t border-slate-100 pt-4">
        <p className="text-xs font-bold text-slate-700 mb-2">Property Type</p>
        <div className="space-y-1.5">
          {PROPERTY_TYPES.map((type) => (
            <label key={type} className="flex items-center gap-2 text-xs font-medium text-slate-700 cursor-pointer">
              <input
                type="checkbox"
                checked={filters.propertyTypes.includes(type)}
                onChange={() => toggleArray('propertyTypes', type)}
                className="h-3.5 w-3.5 accent-blue-600 rounded"
              />
              <span>{type}</span>
            </label>
          ))}
        </div>
      </div>

      {/* Amenities */}
      <div className="border-t border-slate-100 pt-4">
        <p className="text-xs font-bold text-slate-700 mb-2">Amenities</p>
        <div className="space-y-1.5">
          {HOTEL_AMENITIES.map((am) => (
            <label key={am} className="flex items-center gap-2 text-xs font-medium text-slate-700 cursor-pointer">
              <input
                type="checkbox"
                checked={filters.amenities.includes(am)}
                onChange={() => toggleArray('amenities', am)}
                className="h-3.5 w-3.5 accent-blue-600 rounded"
              />
              <span>{am}</span>
            </label>
          ))}
        </div>
      </div>

      {/* Sort */}
      <div className="border-t border-slate-100 pt-4">
        <label className="text-xs font-bold text-slate-700 flex items-center gap-1.5">
          <ArrowUpDown className="h-3.5 w-3.5 text-slate-500" /> Sort By
        </label>
        <select
          value={filters.sortBy}
          onChange={(e) => onChange({ ...filters, sortBy: e.target.value })}
          className="mt-1.5 w-full rounded-xl border border-slate-300 bg-slate-50 px-3 py-2 text-xs font-semibold text-slate-800 focus:border-blue-500 focus:outline-none cursor-pointer"
        >
          <option value="recommended">Recommended</option>
          <option value="price">Price: Low to High</option>
          <option value="price-desc">Price: High to Low</option>
          <option value="rating">Guest Rating</option>
        </select>
      </div>
    </aside>
  )
}

