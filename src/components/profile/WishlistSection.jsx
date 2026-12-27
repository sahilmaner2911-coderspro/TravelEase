import { useState } from 'react'
import { Link } from 'react-router-dom'
import { Heart, Trash2, ArrowRight, Scale, X, Check } from 'lucide-react'
import { usePreferences } from '../../context/PreferencesContext'
import { EmptyState } from '../StateViews'
import { ProfileSectionHeader } from './ProfileSectionHeader'

const TABS = [
  { id: 'all', label: 'All' },
  { id: 'destination', label: 'Destinations' },
  { id: 'hotel', label: 'Hotels' },
  { id: 'flight', label: 'Flights' },
  { id: 'package', label: 'Packages' },
]

export function WishlistSection({ items, onRemove }) {
  const { formatPrice } = usePreferences()
  const [filter, setFilter] = useState('all')
  const [compareIds, setCompareIds] = useState([])
  const [showCompare, setShowCompare] = useState(false)

  const filtered = items.filter((item) => filter === 'all' || item.type === filter)
  const compareItems = items.filter((item) => compareIds.includes(item.id))

  const toggleCompare = (id) => {
    setCompareIds((prev) => {
      if (prev.includes(id)) return prev.filter((x) => x !== id)
      if (prev.length >= 3) return [...prev.slice(1), id]
      return [...prev, id]
    })
  }

  return (
    <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm space-y-5">
      <ProfileSectionHeader
        icon={Heart}
        title="My Wishlist"
        subtitle="Saved destinations, hotels, flights, and packages — select up to 3 to compare."
        actions={
          compareItems.length >= 2 && (
            <button
              type="button"
              onClick={() => setShowCompare(true)}
              className="inline-flex items-center gap-1.5 rounded-xl bg-indigo-600 px-3.5 py-2 text-xs font-bold text-white hover:bg-indigo-700 cursor-pointer"
            >
              <Scale className="h-3.5 w-3.5" /> Compare ({compareItems.length})
            </button>
          )
        }
      />

      <div className="flex flex-wrap gap-2">
        {TABS.map((t) => {
          const count = t.id === 'all' ? items.length : items.filter((i) => i.type === t.id).length
          return (
            <button
              key={t.id}
              type="button"
              onClick={() => setFilter(t.id)}
              className={`rounded-xl px-3.5 py-2 text-xs font-bold border transition-colors cursor-pointer ${
                filter === t.id
                  ? 'bg-rose-600 text-white border-rose-600'
                  : 'bg-slate-50 text-slate-600 border-slate-200 hover:bg-slate-100'
              }`}
            >
              {t.label} ({count})
            </button>
          )
        })}
      </div>

      {filtered.length === 0 ? (
        <EmptyState
          title="No saved items here"
          description="Tap the heart icon on destinations, hotels, or flights across TravelEase to save them here."
          actionLabel="Explore Destinations"
          onAction={() => (window.location.href = '/explore')}
        />
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {filtered.map((item) => {
            const isComparing = compareIds.includes(item.id)
            return (
              <div
                key={item.id}
                className={`overflow-hidden rounded-2xl border bg-white flex flex-col transition-all ${
                  isComparing ? 'border-indigo-500 ring-2 ring-indigo-500/20' : 'border-slate-200'
                }`}
              >
                {item.image && (
                  <div className="h-36 bg-slate-100 overflow-hidden">
                    <img src={item.image} alt={item.title} className="h-full w-full object-cover" />
                  </div>
                )}
                <div className="p-4 flex-1 flex flex-col">
                  <div className="flex items-center justify-between gap-2">
                    <span className="rounded-full bg-slate-100 px-2.5 py-0.5 text-[10px] font-bold uppercase text-slate-600">
                      {item.type}
                    </span>
                    <div className="flex items-center gap-1">
                      <button
                        type="button"
                        onClick={() => toggleCompare(item.id)}
                        className={`inline-flex items-center gap-1 rounded-lg px-2 py-1 text-[10.5px] font-bold cursor-pointer ${
                          isComparing
                            ? 'bg-indigo-600 text-white'
                            : 'bg-slate-100 text-slate-600 hover:bg-indigo-50 hover:text-indigo-700'
                        }`}
                      >
                        {isComparing ? <Check className="h-3 w-3" /> : <Scale className="h-3 w-3" />}
                        Compare
                      </button>
                      <button
                        type="button"
                        onClick={() => onRemove(item)}
                        aria-label={`Remove ${item.title}`}
                        className="rounded-lg p-1 text-slate-400 hover:bg-rose-50 hover:text-rose-600 cursor-pointer"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </div>
                  <h3 className="mt-2 font-display text-base font-extrabold text-slate-900">{item.title}</h3>
                  {item.subtitle && <p className="text-xs text-slate-500 mt-0.5 line-clamp-2">{item.subtitle}</p>}
                  <div className="mt-auto pt-3 flex items-center justify-between border-t border-slate-100">
                    <span className="font-display text-base font-extrabold text-slate-900 tabular-nums">
                      {item.priceInr != null ? formatPrice(item.priceInr, { showApprox: true }) : '—'}
                    </span>
                    <Link
                      to={item.link || '/flights'}
                      className="inline-flex items-center gap-1 text-xs font-bold text-blue-600 hover:underline"
                    >
                      View <ArrowRight className="h-3 w-3" />
                    </Link>
                  </div>
                </div>
              </div>
            )
          })}
        </div>
      )}

      {/* Side-by-Side Comparison Modal */}
      {showCompare && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-4 backdrop-blur-sm">
          <div className="w-full max-w-4xl max-h-[85vh] overflow-auto rounded-3xl bg-white p-6 shadow-2xl space-y-4">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <h3 className="font-display text-xl font-extrabold text-slate-900 flex items-center gap-2">
                <Scale className="h-5 w-5 text-indigo-600" /> Compare Saved Items
              </h3>
              <button
                type="button"
                onClick={() => setShowCompare(false)}
                className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 cursor-pointer"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              {compareItems.map((item) => (
                <div key={item.id} className="rounded-2xl border border-slate-200 p-4 space-y-2">
                  {item.image && (
                    <img src={item.image} alt={item.title} className="h-32 w-full rounded-xl object-cover" />
                  )}
                  <span className="inline-block rounded-full bg-indigo-50 px-2 py-0.5 text-[10px] font-bold uppercase text-indigo-700">
                    {item.type}
                  </span>
                  <h4 className="font-display text-base font-extrabold text-slate-900">{item.title}</h4>
                  <p className="text-xs text-slate-500">{item.subtitle || 'Saved travel option'}</p>
                  <div className="pt-2 border-t border-slate-100 text-xs space-y-1">
                    <div className="flex justify-between">
                      <span className="text-slate-500">Est. Price</span>
                      <span className="font-extrabold text-blue-700 tabular-nums">
                        {item.priceInr != null ? formatPrice(item.priceInr, { showApprox: true }) : 'N/A'}
                      </span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-slate-500">Saved On</span>
                      <span className="font-semibold text-slate-700">
                        {item.savedAt ? new Date(item.savedAt).toLocaleDateString() : 'Recently'}
                      </span>
                    </div>
                  </div>
                  <Link
                    to={item.link || '/flights'}
                    className="mt-2 block w-full rounded-xl bg-blue-600 py-2 text-center text-xs font-bold text-white hover:bg-blue-700"
                  >
                    Open Option
                  </Link>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

