import { CalendarDays } from 'lucide-react'
import { usePreferences } from '../context/PreferencesContext'

export function DatePriceStrip({ items = [], onSelectDate }) {
  const { formatPrice } = usePreferences()
  if (!items.length) return null

  const lowest = Math.min(...items.map((i) => i.price))

  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-3.5 shadow-sm">
      <div className="mb-2 flex flex-wrap items-center justify-between gap-2 px-1">
        <span className="inline-flex items-center gap-1.5 text-xs font-bold text-slate-700">
          <CalendarDays className="h-3.5 w-3.5 text-blue-600" />
          Flexible Date Prices
        </span>
        <span className="text-[10.5px] font-medium text-slate-400">
          Tap any date to compare fares
        </span>
      </div>
      <div className="flex gap-2 overflow-x-auto no-scrollbar pb-0.5">
        {items.map((item) => {
          const isCheapest = item.price === lowest
          return (
            <button
              key={item.date}
              type="button"
              onClick={() => onSelectDate(item.date)}
              className={`min-w-[112px] flex-1 rounded-xl border px-3 py-2 text-center transition-all cursor-pointer ${
                item.isSelected
                  ? 'border-blue-600 bg-blue-600 text-white shadow-md shadow-blue-600/20'
                  : 'border-slate-200 bg-slate-50/70 text-slate-800 hover:border-blue-300 hover:bg-blue-50/60'
              }`}
            >
              <p className={`text-[11px] font-semibold ${item.isSelected ? 'text-sky-100' : 'text-slate-500'}`}>
                {item.weekday}, {item.label}
              </p>
              <p
                className={`mt-0.5 text-sm font-extrabold tabular-nums ${
                  item.isSelected
                    ? 'text-white'
                    : isCheapest
                    ? 'text-emerald-600'
                    : 'text-slate-900'
                }`}
              >
                {formatPrice(item.price, { showApprox: true })}
              </p>
            </button>
          )
        })}
      </div>
    </div>
  )
}

