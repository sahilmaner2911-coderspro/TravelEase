import { useState } from 'react'
import { Link } from 'react-router-dom'
import { Sparkles, CalendarDays, Wallet, ArrowRight, Sun, Sunset, Moon } from 'lucide-react'
import { AI_SAMPLE_ITINERARIES } from '../data/mockData'

export function TripPlannerPreview() {
  const [selectedKey, setSelectedKey] = useState('goa')
  const plan = AI_SAMPLE_ITINERARIES[selectedKey]

  return (
    <div className="overflow-hidden rounded-3xl border border-indigo-200/70 bg-gradient-to-br from-navy-950 via-slate-900 to-indigo-950 text-white shadow-2xl">
      <div className="grid grid-cols-1 lg:grid-cols-12">
        {/* Left Control Column */}
        <div className="p-6 sm:p-8 lg:col-span-5 lg:border-r lg:border-white/10 flex flex-col justify-between">
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <span className="inline-flex items-center gap-1.5 rounded-full bg-indigo-500/25 border border-indigo-400/30 px-3 py-1 text-xs font-bold text-indigo-200">
                <Sparkles className="h-3.5 w-3.5 text-amber-300" />
                AI Trip Planner Preview
              </span>
            </div>

            <h2 className="mt-4 font-display text-2xl sm:text-3xl font-extrabold leading-tight">
              Turn any route into a structured multi-day plan
            </h2>
            <p className="mt-3 text-sm leading-relaxed text-slate-300">
              Preview how TravelEase organizes flights, boutique stays, cafés, and trip budgets before you commit. Select an Indian getaway below:
            </p>

            <div className="mt-6 flex flex-wrap gap-2">
              {Object.entries(AI_SAMPLE_ITINERARIES).map(([key, item]) => (
                <button
                  key={key}
                  type="button"
                  onClick={() => setSelectedKey(key)}
                  className={`rounded-xl px-3.5 py-2 text-xs font-bold transition-all cursor-pointer ${
                    selectedKey === key
                      ? 'bg-white text-slate-900 shadow-lg'
                      : 'bg-white/10 text-slate-200 hover:bg-white/20 border border-white/10'
                  }`}
                >
                  {item.title.split(' ')[0]} · {item.days}D
                </button>
              ))}
            </div>

            <div className="mt-6 rounded-2xl border border-white/10 bg-white/5 p-4">
              <div className="flex items-center justify-between text-xs text-slate-300">
                <span className="flex items-center gap-1.5">
                  <Wallet className="h-3.5 w-3.5 text-amber-300" />
                  Estimated Total ({plan.travelers} travelers)
                </span>
                <span className="font-semibold text-indigo-200">{plan.route}</span>
              </div>
              <p className="mt-1 font-display text-3xl font-extrabold tabular-nums text-white">
                ~₹{plan.estimatedTotal.toLocaleString('en-IN')}
              </p>
              <div className="mt-3 space-y-1.5 border-t border-white/10 pt-3">
                {plan.breakdown.map((b) => (
                  <div key={b.label} className="flex items-center justify-between text-xs">
                    <span className="text-slate-300">{b.label}</span>
                    <span className="font-semibold text-slate-100 tabular-nums">
                      ₹{b.amount.toLocaleString('en-IN')}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </div>

          <div className="mt-6 flex flex-wrap items-center gap-3">
            <Link
              to={`/ai-planner?destination=${selectedKey}`}
              className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-orange-500 to-coral-500 px-5 py-3 text-sm font-bold text-white shadow-lg shadow-orange-500/25 hover:from-orange-600 hover:to-rose-600 transition-all"
            >
              Open Full AI Planner
              <ArrowRight className="h-4 w-4" />
            </Link>
            <span className="text-[11px] text-slate-400">Estimated planning budget</span>
          </div>
        </div>

        {/* Right Itinerary Timeline */}
        <div className="bg-white/5 p-6 sm:p-8 lg:col-span-7">
          <div className="flex flex-wrap items-center justify-between gap-2 pb-4 border-b border-white/10">
            <div>
              <h3 className="font-display text-xl font-bold text-white">{plan.title}</h3>
              <p className="text-xs text-slate-300 flex items-center gap-2 mt-0.5">
                <CalendarDays className="h-3.5 w-3.5 text-sky-300" />
                {plan.days} Days · {plan.style}
              </p>
            </div>
            <span className="rounded-full bg-amber-400/15 border border-amber-300/30 px-2.5 py-1 text-[11px] font-semibold text-amber-200">
              AI Suggested Plan
            </span>
          </div>

          <div className="mt-5 space-y-4">
            {plan.schedule.map((day) => (
              <div
                key={day.day}
                className="rounded-2xl border border-white/10 bg-slate-950/45 p-4 hover:border-indigo-400/40 transition-colors"
              >
                <div className="flex items-center justify-between gap-2 mb-2.5">
                  <div className="flex items-center gap-2.5">
                    <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-indigo-500 text-xs font-extrabold text-white">
                      D{day.day}
                    </span>
                    <h4 className="font-bold text-sm sm:text-base text-white">{day.title}</h4>
                  </div>
                  <span className="rounded-full bg-white/10 px-2.5 py-0.5 text-[11px] font-semibold text-amber-200 tabular-nums shrink-0">
                    Est. {day.estCost}
                  </span>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5 text-xs text-slate-300">
                  <div className="rounded-xl bg-white/5 p-2.5">
                    <span className="mb-1 inline-flex items-center gap-1 font-semibold text-amber-200">
                      <Sun className="h-3 w-3" /> Morning
                    </span>
                    <p className="leading-relaxed">{day.morning}</p>
                  </div>
                  <div className="rounded-xl bg-white/5 p-2.5">
                    <span className="mb-1 inline-flex items-center gap-1 font-semibold text-sky-200">
                      <Sunset className="h-3 w-3" /> Afternoon
                    </span>
                    <p className="leading-relaxed">{day.afternoon}</p>
                  </div>
                  <div className="rounded-xl bg-white/5 p-2.5">
                    <span className="mb-1 inline-flex items-center gap-1 font-semibold text-indigo-200">
                      <Moon className="h-3 w-3" /> Evening
                    </span>
                    <p className="leading-relaxed">{day.evening}</p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  )
}

