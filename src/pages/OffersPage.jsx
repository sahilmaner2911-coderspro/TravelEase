import { useState } from 'react'
import { Tag } from 'lucide-react'
import { DEALS_AND_COUPONS } from '../data/mockData'
import { OfferCard } from '../components/OfferCard'
import { useToast } from '../components/ToastProvider'

const MODES = ['All', 'Flights', 'Bus', 'Trains', 'Hotels', 'Combo']

export function OffersPage() {
  const [filter, setFilter] = useState('All')
  const [copiedId, setCopiedId] = useState(null)
  const { pushToast } = useToast()

  const list = DEALS_AND_COUPONS.filter((d) => filter === 'All' || d.mode === filter)

  const copyCode = async (deal) => {
    try {
      await navigator.clipboard.writeText(deal.code)
    } catch {
      // ignore clipboard errors
    }
    setCopiedId(deal.id)
    pushToast(`Copied coupon ${deal.code}.`, 'success')
    setTimeout(() => setCopiedId(null), 2000)
  }

  return (
    <div className="bg-slate-50 min-h-[80vh]">
      <div className="bg-gradient-to-br from-navy-950 via-slate-900 to-orange-950 text-white py-12">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex flex-wrap items-center gap-2">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-white/10 border border-white/15 px-3 py-1 text-xs font-semibold text-amber-200">
              <Tag className="h-3.5 w-3.5" />
              Deals &amp; Promo Codes
            </span>
          </div>
          <h1 className="mt-3 font-display text-3xl sm:text-5xl font-extrabold">
            Exclusive offers on your next trip
          </h1>
          <p className="mt-2 max-w-2xl text-sm text-slate-300">
            Copy any coupon code below and apply it during checkout to save on flights, stays, buses, and trains.
          </p>

          <div className="mt-6 flex flex-wrap gap-2">
            {MODES.map((m) => (
              <button
                key={m}
                type="button"
                onClick={() => setFilter(m)}
                className={`rounded-xl px-4 py-2 text-xs font-bold transition-colors cursor-pointer ${
                  filter === m
                    ? 'bg-white text-slate-900'
                    : 'bg-white/10 text-slate-200 border border-white/10 hover:bg-white/20'
                }`}
              >
                {m}
              </button>
            ))}
          </div>
        </div>
      </div>

      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {list.map((deal) => (
            <OfferCard
              key={deal.id}
              deal={deal}
              isCopied={copiedId === deal.id}
              onCopy={copyCode}
            />
          ))}
        </div>
      </div>
    </div>
  )
}
