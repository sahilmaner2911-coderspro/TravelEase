import { useState } from 'react'
import { Link } from 'react-router-dom'
import { Heart, Plane, Building2, Compass, Trash2, ArrowRight } from 'lucide-react'
import { useWishlist } from '../context/WishlistContext'
import { usePreferences } from '../context/PreferencesContext'
import { useAuth } from '../context/AuthContext'
import { useToast } from '../components/ToastProvider'
import { EmptyState } from '../components/StateViews'

const TYPE_META = {
  flight: { label: 'Flight', icon: Plane, badge: 'bg-blue-50 text-blue-700 border-blue-200' },
  hotel: { label: 'Hotel', icon: Building2, badge: 'bg-emerald-50 text-emerald-700 border-emerald-200' },
  destination: { label: 'Destination', icon: Compass, badge: 'bg-amber-50 text-amber-800 border-amber-200' },
}

export function WishlistPage() {
  const { items, removeFromWishlist, clearWishlist } = useWishlist()
  const { formatPrice, currency } = usePreferences()
  useAuth()
  const { pushToast } = useToast()
  const [filter, setFilter] = useState('all')

  const visible = items.filter((item) => filter === 'all' || item.type === filter)

  const handleRemove = (item) => {
    removeFromWishlist(item.id)
    pushToast(`Removed ${item.title} from wishlist.`, 'info')
  }

  return (
    <div className="bg-slate-50 min-h-[80vh]">
      <div className="bg-gradient-to-br from-navy-950 via-navy-900 to-rose-950 text-white py-12">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 flex flex-wrap items-end justify-between gap-4">
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <span className="inline-flex items-center gap-1.5 rounded-full bg-white/10 border border-white/15 px-3 py-1 text-xs font-semibold text-rose-200">
                <Heart className="h-3.5 w-3.5 fill-rose-400 text-rose-400" />
                Saved Items
              </span>
            </div>
            <h1 className="mt-3 font-display text-3xl sm:text-4xl font-extrabold">
              My Wishlist ({items.length})
            </h1>
            <p className="mt-1.5 text-sm text-slate-300">
              Your saved flights, hotels, and dream destinations shown in {currency.code}.
            </p>
          </div>
          {items.length > 0 && (
            <button
              type="button"
              onClick={() => {
                clearWishlist()
                pushToast('Cleared all wishlist items.', 'info')
              }}
              className="inline-flex items-center gap-1.5 rounded-xl border border-white/20 bg-white/10 px-4 py-2 text-xs font-bold text-white hover:bg-white/20 cursor-pointer"
            >
              <Trash2 className="h-3.5 w-3.5" />
              Clear All
            </button>
          )}
        </div>
      </div>

      <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
        <div className="mb-6 flex flex-wrap gap-2">
          {[
            { id: 'all', label: `All (${items.length})` },
            { id: 'flight', label: `Flights (${items.filter((i) => i.type === 'flight').length})` },
            { id: 'hotel', label: `Hotels (${items.filter((i) => i.type === 'hotel').length})` },
            { id: 'destination', label: `Destinations (${items.filter((i) => i.type === 'destination').length})` },
          ].map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setFilter(tab.id)}
              className={`rounded-xl px-4 py-2 text-xs font-bold border transition-colors cursor-pointer ${
                filter === tab.id
                  ? 'bg-blue-600 text-white border-blue-600'
                  : 'bg-white text-slate-600 border-slate-200 hover:bg-slate-100'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        {visible.length === 0 ? (
          <EmptyState
            title="Your wishlist is empty"
            description="Tap the heart icon on any flight, hotel, or destination card to save it here for quick comparison."
            actionLabel="Explore Destinations"
            onAction={() => (window.location.assign('/explore'))}
          />
        ) : (
          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {visible.map((item) => {
              const meta = TYPE_META[item.type] || TYPE_META.destination
              const Icon = meta.icon
              return (
                <article
                  key={item.id}
                  className="flex flex-col overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-sm hover:shadow-lg transition-all"
                >
                  {item.image && (
                    <div className="relative aspect-[16/9] bg-slate-200 overflow-hidden">
                      <img src={item.image} alt={item.title} className="h-full w-full object-cover" />
                    </div>
                  )}
                  <div className="flex flex-1 flex-col p-5">
                    <div className="flex items-center justify-between gap-2">
                      <span className={`inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-[11px] font-bold ${meta.badge}`}>
                        <Icon className="h-3 w-3" />
                        {meta.label}
                      </span>
                      <button
                        type="button"
                        onClick={() => handleRemove(item)}
                        className="rounded-lg p-1.5 text-slate-400 hover:bg-rose-50 hover:text-rose-600 transition-colors cursor-pointer"
                        aria-label={`Remove ${item.title} from wishlist`}
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                    <h2 className="mt-3 font-display text-lg font-extrabold text-slate-900">
                      {item.title}
                    </h2>
                    {item.subtitle && (
                      <p className="mt-1 text-xs text-slate-500">{item.subtitle}</p>
                    )}
                    <div className="mt-auto pt-4 flex items-end justify-between border-t border-slate-100">
                      <div>
                        {item.priceInr != null && (
                          <p className="text-xl font-extrabold text-slate-900 tabular-nums">
                            {formatPrice(item.priceInr, { showApprox: true })}
                          </p>
                        )}
                      </div>
                      <Link
                        to={item.link || '/flights'}
                        className="inline-flex items-center gap-1 rounded-xl bg-blue-50 px-3.5 py-2 text-xs font-bold text-blue-700 hover:bg-blue-600 hover:text-white transition-colors"
                      >
                        View
                        <ArrowRight className="h-3.5 w-3.5" />
                      </Link>
                    </div>
                  </div>
                </article>
              )
            })}
          </div>
        )}
      </div>
    </div>
  )
}

