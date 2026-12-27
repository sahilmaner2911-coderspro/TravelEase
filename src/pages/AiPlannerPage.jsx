import { useEffect, useState } from 'react'
import { useSearchParams, Link } from 'react-router-dom'
import {
  Sparkles,
  CalendarDays,
  Users,
  Wallet,
  Sun,
  Sunset,
  Moon,
  Loader2,
  MapPin,
  ArrowRight,
} from 'lucide-react'
import { plannerApi } from '../services/api'
import { AI_SAMPLE_ITINERARIES, POPULAR_CITIES } from '../data/mockData'
import { ErrorState } from '../components/StateViews'

const STYLES = [
  'Relaxed Beach & Culture',
  'Mountains & Cafés',
  'Heritage & Culinary',
  'Slow Nature & Wellness',
  'Budget Backpacker',
]

export function AiPlannerPage() {
  const [searchParams] = useSearchParams()
  const initialDest = searchParams.get('destination') || 'goa'

  const [from, setFrom] = useState('Pune')
  const [destination, setDestination] = useState(
    initialDest.charAt(0).toUpperCase() + initialDest.slice(1)
  )
  const [days, setDays] = useState(3)
  const [travelers, setTravelers] = useState(2)
  const [style, setStyle] = useState(STYLES[0])
  const [plan, setPlan] = useState(AI_SAMPLE_ITINERARIES[initialDest] || AI_SAMPLE_ITINERARIES.goa)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState(null)

  const generate = async (e) => {
    if (e) e.preventDefault()
    if (!destination.trim()) return
    setLoading(true)
    setError(null)
    try {
      const res = await plannerApi.generateSamplePlan({
        from: from.trim() || 'Pune',
        destination: destination.trim(),
        days,
        travelers,
        style,
      })
      setPlan(res.data)
    } catch (err) {
      setError(err.message || 'Unable to generate itinerary.')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    if (searchParams.get('destination')) {
      const key = searchParams.get('destination').toLowerCase()
      if (AI_SAMPLE_ITINERARIES[key]) {
        setPlan(AI_SAMPLE_ITINERARIES[key])
      }
    }
  }, [searchParams])

  return (
    <div className="bg-slate-50 min-h-[85vh]">
      {/* Header */}
      <div className="bg-gradient-to-br from-navy-950 via-indigo-950 to-slate-900 text-white py-12">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex flex-wrap items-center gap-2">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-indigo-500/25 border border-indigo-400/35 px-3 py-1 text-xs font-bold text-indigo-200">
              <Sparkles className="h-3.5 w-3.5 text-amber-300" />
              AI Trip Planner
            </span>
          </div>
          <h1 className="mt-3 font-display text-3xl sm:text-5xl font-extrabold">
            Design your multi-day Indian itinerary
          </h1>
          <p className="mt-2 max-w-2xl text-sm sm:text-base text-slate-300">
            Configure route, duration, group size, and pace to generate a structured itinerary with estimated budgets and day-by-day highlights.
          </p>
        </div>
      </div>

      <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
          {/* Controls Form */}
          <form
            onSubmit={generate}
            className="lg:col-span-4 rounded-3xl border border-slate-200 bg-white p-6 shadow-sm h-fit space-y-4"
          >
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <h2 className="font-display text-lg font-extrabold text-slate-900">Trip Preferences</h2>
              <span className="rounded-full bg-indigo-50 px-2.5 py-0.5 text-[11px] font-bold text-indigo-700">AI Powered</span>
            </div>

            <div>
              <label className="text-xs font-bold text-slate-700">Starting City</label>
              <input
                type="text"
                list="planner-cities"
                value={from}
                onChange={(e) => setFrom(e.target.value)}
                className="mt-1 w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm font-medium focus:border-blue-500 focus:ring-2 focus:ring-blue-500/15 focus:outline-none"
              />
            </div>

            <div>
              <label className="text-xs font-bold text-slate-700">Destination</label>
              <input
                type="text"
                list="planner-cities"
                value={destination}
                onChange={(e) => setDestination(e.target.value)}
                placeholder="Goa, Manali, Jaipur, Kerala..."
                className="mt-1 w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm font-medium focus:border-blue-500 focus:ring-2 focus:ring-blue-500/15 focus:outline-none"
              />
              <div className="mt-2 flex flex-wrap gap-1.5">
                {['Goa', 'Manali', 'Jaipur', 'Kerala'].map((d) => (
                  <button
                    key={d}
                    type="button"
                    onClick={() => setDestination(d)}
                    className="rounded-full bg-slate-100 px-2.5 py-1 text-[11px] font-semibold text-slate-700 hover:bg-blue-50 hover:text-blue-700 cursor-pointer"
                  >
                    {d}
                  </button>
                ))}
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="text-xs font-bold text-slate-700">Days (2–6)</label>
                <input
                  type="number"
                  min={2}
                  max={6}
                  value={days}
                  onChange={(e) => setDays(Number(e.target.value))}
                  className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2.5 text-sm font-bold tabular-nums focus:border-blue-500 focus:outline-none"
                />
              </div>
              <div>
                <label className="text-xs font-bold text-slate-700">Travelers</label>
                <input
                  type="number"
                  min={1}
                  max={10}
                  value={travelers}
                  onChange={(e) => setTravelers(Number(e.target.value))}
                  className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2.5 text-sm font-bold tabular-nums focus:border-blue-500 focus:outline-none"
                />
              </div>
            </div>

            <div>
              <label className="text-xs font-bold text-slate-700">Travel Vibe</label>
              <select
                value={style}
                onChange={(e) => setStyle(e.target.value)}
                className="mt-1 w-full rounded-xl border border-slate-300 bg-white px-3 py-2.5 text-sm font-medium focus:border-blue-500 focus:outline-none cursor-pointer"
              >
                {STYLES.map((s) => (
                  <option key={s} value={s}>
                    {s}
                  </option>
                ))}
              </select>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full inline-flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-indigo-600 to-blue-600 py-3 text-sm font-extrabold text-white shadow-md hover:from-indigo-700 hover:to-blue-700 disabled:opacity-60 cursor-pointer"
            >
              {loading ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  Building Your Plan...
                </>
              ) : (
                <>
                  <Sparkles className="h-4 w-4" />
                  Generate Itinerary
                </>
              )}
            </button>

            <datalist id="planner-cities">
              {POPULAR_CITIES.map((c) => (
                <option key={c} value={c} />
              ))}
            </datalist>
          </form>

          {/* Output Panel */}
          <div className="lg:col-span-8 space-y-6">
            {error ? (
              <ErrorState title="Planner request failed" message={error} onRetry={generate} />
            ) : loading ? (
              <div className="rounded-3xl border border-slate-200 bg-white p-12 text-center shadow-sm">
                <Loader2 className="mx-auto h-10 w-10 animate-spin text-indigo-600" />
                <p className="mt-4 font-display text-lg font-bold text-slate-900">
                  Building your {days}-day {destination} preview...
                </p>
                <p className="mt-1 text-sm text-slate-500">
                  Personalizing your daily schedule and estimated budget
                </p>
              </div>
            ) : (
              <>
                {/* Summary Header */}
                <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm">
                  <div className="flex flex-wrap items-start justify-between gap-4">
                    <div>
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="inline-flex items-center gap-1 text-xs font-bold text-indigo-600 uppercase tracking-wider">
                          <MapPin className="h-3.5 w-3.5" />
                          {plan.route}
                        </span>
                      </div>
                      <h2 className="mt-1.5 font-display text-2xl sm:text-3xl font-extrabold text-slate-900">
                        {plan.title}
                      </h2>
                      <div className="mt-2 flex flex-wrap gap-3 text-xs font-semibold text-slate-600">
                        <span className="inline-flex items-center gap-1">
                          <CalendarDays className="h-3.5 w-3.5 text-blue-600" />
                          {plan.days} Days
                        </span>
                        <span className="inline-flex items-center gap-1">
                          <Users className="h-3.5 w-3.5 text-blue-600" />
                          {plan.travelers} Traveler(s)
                        </span>
                        <span className="inline-flex items-center gap-1">
                          <Sparkles className="h-3.5 w-3.5 text-indigo-600" />
                          {plan.style}
                        </span>
                      </div>
                    </div>

                    <div className="rounded-2xl bg-indigo-50 border border-indigo-100 px-5 py-3 text-right">
                      <p className="text-[11px] font-bold uppercase tracking-wider text-indigo-700 flex items-center justify-end gap-1">
                        <Wallet className="h-3.5 w-3.5" />
                        Est. Budget
                      </p>
                      <p className="font-display text-3xl font-extrabold text-slate-900 tabular-nums">
                        ~₹{plan.estimatedTotal.toLocaleString('en-IN')}
                      </p>
                    </div>
                  </div>

                  <div className="mt-5 grid grid-cols-1 sm:grid-cols-3 gap-3 border-t border-slate-100 pt-4">
                    {plan.breakdown.map((b) => (
                      <div key={b.label} className="rounded-xl bg-slate-50 border border-slate-200/70 p-3">
                        <p className="text-xs text-slate-500">{b.label}</p>
                        <p className="mt-0.5 text-base font-extrabold text-slate-900 tabular-nums">
                          ₹{b.amount.toLocaleString('en-IN')}
                        </p>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Day Cards */}
                <div className="space-y-4">
                  {plan.schedule.map((d) => (
                    <article
                      key={d.day}
                      className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm"
                    >
                      <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-slate-100">
                        <div className="flex items-center gap-3">
                          <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-indigo-600 text-xs font-extrabold text-white">
                            Day {d.day}
                          </span>
                          <h3 className="font-display text-lg font-bold text-slate-900">{d.title}</h3>
                        </div>
                        <span className="rounded-full bg-amber-50 border border-amber-200 px-3 py-1 text-xs font-bold text-amber-800 tabular-nums">
                          Est. {d.estCost}
                        </span>
                      </div>

                      <div className="mt-4 grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
                        <div className="rounded-xl bg-amber-50/70 border border-amber-100 p-3">
                          <p className="font-bold text-amber-800 flex items-center gap-1 mb-1">
                            <Sun className="h-3.5 w-3.5" /> Morning
                          </p>
                          <p className="text-slate-700 leading-relaxed">{d.morning}</p>
                        </div>
                        <div className="rounded-xl bg-sky-50/70 border border-sky-100 p-3">
                          <p className="font-bold text-sky-800 flex items-center gap-1 mb-1">
                            <Sunset className="h-3.5 w-3.5" /> Afternoon
                          </p>
                          <p className="text-slate-700 leading-relaxed">{d.afternoon}</p>
                        </div>
                        <div className="rounded-xl bg-indigo-50/70 border border-indigo-100 p-3">
                          <p className="font-bold text-indigo-800 flex items-center gap-1 mb-1">
                            <Moon className="h-3.5 w-3.5" /> Evening
                          </p>
                          <p className="text-slate-700 leading-relaxed">{d.evening}</p>
                        </div>
                      </div>
                    </article>
                  ))}
                </div>

                {/* Action Banner */}
                <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl bg-slate-900 p-5 text-white">
                  <div>
                    <p className="font-bold">Ready to search fares for this route?</p>
                    <p className="text-xs text-slate-300">Jump straight into flights or buses with your cities pre-filled.</p>
                  </div>
                  <div className="flex gap-2">
                    <Link
                      to={`/flights?from=${encodeURIComponent(from)}&to=${encodeURIComponent(destination)}&passengers=${travelers}`}
                      className="inline-flex items-center gap-1.5 rounded-xl bg-orange-500 px-4 py-2 text-xs font-bold text-white hover:bg-orange-600"
                    >
                      Search Flights <ArrowRight className="h-3.5 w-3.5" />
                    </Link>
                    <Link
                      to={`/hotels?to=${encodeURIComponent(destination)}&passengers=${travelers}`}
                      className="inline-flex items-center gap-1.5 rounded-xl bg-white/10 border border-white/20 px-4 py-2 text-xs font-bold text-white hover:bg-white/20"
                    >
                      View Hotels
                    </Link>
                  </div>
                </div>
              </>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}

