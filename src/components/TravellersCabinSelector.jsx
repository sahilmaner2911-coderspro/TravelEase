import { Minus, Plus, X, Armchair, Sparkles, Briefcase, Crown, Users } from 'lucide-react'

export const CABIN_CLASSES = [
  {
    id: 'Economy',
    label: 'Economy',
    icon: Armchair,
    accent: 'from-sky-500 to-blue-600',
    features: ['Affordable fares', 'Standard seating', 'Basic onboard services'],
    multiplier: 1,
  },
  {
    id: 'Premium Economy',
    label: 'Premium Economy',
    icon: Sparkles,
    accent: 'from-indigo-500 to-violet-600',
    features: ['Extra Legroom', 'Extra Baggage', 'Premium Meals'],
    multiplier: 1.45,
  },
  {
    id: 'Business Class',
    label: 'Business Class',
    icon: Briefcase,
    accent: 'from-amber-500 to-orange-600',
    features: ['Luxury Lounges', 'Cabin Comfort', 'Premium Dining'],
    multiplier: 2.6,
  },
  {
    id: 'First Class',
    label: 'First Class',
    icon: Crown,
    accent: 'from-slate-800 to-navy-950',
    features: ['Private Suites', 'Fine Dining', 'Highly Personalised Service'],
    multiplier: 4.2,
  },
]

export function TravellersCabinSelector({
  open,
  adults,
  childrenCount,
  infants,
  cabinClass,
  onChange,
  onClose,
}) {
  if (!open) return null

  const total = adults + childrenCount + infants

  const MAX_GROUP = 100

  const updatePax = (nextAdults, nextChildren, nextInfants) => {
    const safeAdults = Math.max(1, Math.min(MAX_GROUP, Math.floor(Number(nextAdults) || 1)))
    const safeChildren = Math.max(
      0,
      Math.min(MAX_GROUP - safeAdults, Math.floor(Number(nextChildren) || 0))
    )
    const safeInfants = Math.max(
      0,
      Math.min(safeAdults, Math.floor(Number(nextInfants) || 0))
    )
    onChange({
      adults: safeAdults,
      children: safeChildren,
      infants: safeInfants,
      cabinClass,
    })
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/55 backdrop-blur-sm p-3 sm:p-5"
      role="dialog"
      aria-modal="true"
      aria-label="Travellers and cabin class"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose()
      }}
    >
      <div className="flex max-h-[90vh] w-full max-w-2xl flex-col overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-2xl animate-fade-up">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-slate-100 px-6 py-4">
          <div className="flex items-center gap-2.5">
            <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-blue-50 text-blue-600">
              <Users className="h-4.5 w-4.5" />
            </span>
            <div>
              <h2 className="font-display text-lg font-extrabold text-slate-900">
                Travellers &amp; Cabin Class
              </h2>
              <p className="text-xs text-slate-500">
                Total: <strong className="text-slate-800">{total}</strong> passenger{total === 1 ? '' : 's'} · {cabinClass}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-xl p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-700 cursor-pointer"
            aria-label="Close selector"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-6 space-y-6">
          {/* Passenger Counters */}
          <div className="space-y-3">
            <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500">
              Select Passengers
            </h3>
            <div className="divide-y divide-slate-100 rounded-2xl border border-slate-200 bg-slate-50/50">
              {[
                {
                  label: 'Adults',
                  sub: '12+ years (type 1–100)',
                  value: adults,
                  min: 1,
                  max: MAX_GROUP - childrenCount,
                  dec: () => updatePax(adults - 1, childrenCount, infants),
                  inc: () => updatePax(adults + 1, childrenCount, infants),
                  set: (v) => updatePax(v, childrenCount, infants),
                },
                {
                  label: 'Children',
                  sub: '2 – 11 years',
                  value: childrenCount,
                  min: 0,
                  max: MAX_GROUP - adults,
                  dec: () => updatePax(adults, childrenCount - 1, infants),
                  inc: () => updatePax(adults, childrenCount + 1, infants),
                  set: (v) => updatePax(adults, v, infants),
                },
                {
                  label: 'Infants',
                  sub: 'Under 2 yrs (max 1 per adult)',
                  value: infants,
                  min: 0,
                  max: adults,
                  dec: () => updatePax(adults, childrenCount, infants - 1),
                  inc: () => updatePax(adults, childrenCount, infants + 1),
                  set: (v) => updatePax(adults, childrenCount, v),
                },
              ].map((row) => (
                <div key={row.label} className="flex items-center justify-between px-4 py-3.5">
                  <div>
                    <p className="text-sm font-bold text-slate-900">{row.label}</p>
                    <p className="text-xs text-slate-500">{row.sub}</p>
                  </div>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      disabled={row.value <= row.min}
                      onClick={row.dec}
                      aria-label={`Decrease ${row.label}`}
                      className="flex h-8 w-8 items-center justify-center rounded-full border border-slate-300 bg-white text-slate-700 hover:bg-blue-50 hover:border-blue-400 hover:text-blue-700 disabled:opacity-35 disabled:cursor-not-allowed cursor-pointer"
                    >
                      <Minus className="h-3.5 w-3.5" />
                    </button>
                    <input
                      type="number"
                      min={row.min}
                      max={row.max}
                      value={row.value}
                      aria-label={`${row.label} count`}
                      onChange={(e) => {
                        const raw = e.target.value
                        if (raw === '') return
                        const num = parseInt(raw, 10)
                        if (!Number.isNaN(num)) row.set(num)
                      }}
                      className="h-8 w-14 rounded-lg border border-slate-300 bg-white text-center text-sm font-extrabold text-slate-900 tabular-nums focus:border-blue-500 focus:outline-none"
                    />
                    <button
                      type="button"
                      disabled={row.value >= row.max}
                      onClick={row.inc}
                      aria-label={`Increase ${row.label}`}
                      className="flex h-8 w-8 items-center justify-center rounded-full border border-slate-300 bg-white text-slate-700 hover:bg-blue-50 hover:border-blue-400 hover:text-blue-700 disabled:opacity-35 disabled:cursor-not-allowed cursor-pointer"
                    >
                      <Plus className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* 4 Unique Cabin Class Cards */}
          <div>
            <h3 className="mb-3 text-xs font-bold uppercase tracking-wider text-slate-500">
              Choose Cabin Class
            </h3>
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              {CABIN_CLASSES.map((cls) => {
                const Icon = cls.icon
                const selected = cabinClass === cls.id
                return (
                  <button
                    key={cls.id}
                    type="button"
                    onClick={() =>
                      onChange({ adults, children: childrenCount, infants, cabinClass: cls.id })
                    }
                    className={`flex flex-col items-start rounded-2xl border-2 p-4 text-left transition-all cursor-pointer ${
                      selected
                        ? 'border-blue-600 bg-blue-50/60 shadow-md shadow-blue-600/10'
                        : 'border-slate-200 bg-white hover:border-slate-300 hover:bg-slate-50'
                    }`}
                  >
                    <div className="flex w-full items-center justify-between">
                      <span
                        className={`flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br ${cls.accent} text-white shadow-sm`}
                      >
                        <Icon className="h-5 w-5" />
                      </span>
                      <span
                        className={`h-5 w-5 rounded-full border-2 flex items-center justify-center ${
                          selected ? 'border-blue-600 bg-blue-600' : 'border-slate-300'
                        }`}
                      >
                        {selected && <span className="h-2 w-2 rounded-full bg-white" />}
                      </span>
                    </div>
                    <h4 className="mt-3 font-display text-base font-extrabold text-slate-900">
                      {cls.label}
                    </h4>
                    <ul className="mt-1.5 space-y-1 text-xs text-slate-600">
                      {cls.features.map((f) => (
                        <li key={f} className="flex items-center gap-1.5">
                          <span className="h-1 w-1 rounded-full bg-blue-500 shrink-0" />
                          {f}
                        </li>
                      ))}
                    </ul>
                  </button>
                )
              })}
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="flex items-center justify-between border-t border-slate-100 bg-slate-50 px-6 py-4">
          <div className="text-xs text-slate-600">
            <span className="font-bold text-slate-900">{total} Traveller{total === 1 ? '' : 's'}</span> · {cabinClass}
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-xl bg-blue-600 px-6 py-2.5 text-sm font-bold text-white hover:bg-blue-700 transition-colors cursor-pointer"
          >
            Done
          </button>
        </div>
      </div>
    </div>
  )
}

