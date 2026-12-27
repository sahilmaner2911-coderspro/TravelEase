import { useEffect, useState } from 'react'
import { SlidersHorizontal, Plane, Save, Loader2, Check } from 'lucide-react'
import { AIRLINES } from '../../data/flightData'
import { ProfileSectionHeader } from './ProfileSectionHeader'

const CABIN_OPTIONS = ['Economy', 'Premium Economy', 'Business Class', 'First Class']
const SEAT_OPTIONS = ['Window', 'Aisle', 'Middle', 'Extra Legroom']
const MEAL_OPTIONS = ['Vegetarian', 'Non-Vegetarian', 'Vegan', 'Jain', 'Halal', 'Gluten-Free', 'No Preference']
const HOTEL_OPTIONS = ['Budget (2-Star)', '3-Star', '4-Star', '5-Star', 'Boutique Resort']
const BUDGET_OPTIONS = ['Budget', 'Moderate', 'Premium', 'Luxury']

export function TravelPreferencesSection({ preferences, dataSource, onSave }) {
  const [form, setForm] = useState(preferences || {})
  const [saving, setSaving] = useState(false)

  useEffect(() => {
    setForm(preferences || {})
  }, [preferences])

  const selectedAirlines = Array.isArray(form.preferredAirlines)
    ? form.preferredAirlines
    : String(form.preferredAirlinesCsv || '')
        .split(',')
        .map((s) => s.trim())
        .filter(Boolean)

  const toggleAirline = (code) => {
    const next = selectedAirlines.includes(code)
      ? selectedAirlines.filter((c) => c !== code)
      : [...selectedAirlines, code]
    setForm((prev) => ({ ...prev, preferredAirlines: next }))
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    setSaving(true)
    try {
      await onSave({ ...form, preferredAirlines: selectedAirlines })
    } finally {
      setSaving(false)
    }
  }

  return (
    <form onSubmit={handleSubmit} className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm space-y-6">
      <ProfileSectionHeader
        icon={SlidersHorizontal}
        title="Travel Preferences"
        subtitle="Personalize defaults for airlines, cabins, seats, meals, and stays."
        dataSource={dataSource}
      />

      {/* Cabin Class */}
      <div>
        <p className="text-xs font-bold text-slate-700 mb-2">Preferred Cabin Class</p>
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
          {CABIN_OPTIONS.map((cabin) => (
            <button
              key={cabin}
              type="button"
              onClick={() => setForm((f) => ({ ...f, cabinClass: cabin }))}
              className={`rounded-xl border px-3 py-2.5 text-xs font-bold transition-all cursor-pointer ${
                form.cabinClass === cabin
                  ? 'border-blue-600 bg-blue-50 text-blue-700 shadow-sm'
                  : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
              }`}
            >
              {cabin}
            </button>
          ))}
        </div>
      </div>

      {/* Seat / Meal / Hotel / Budget */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <label className="block">
          <span className="text-xs font-bold text-slate-700">Seat Preference</span>
          <select
            value={form.seatPreference || 'Window'}
            onChange={(e) => setForm((f) => ({ ...f, seatPreference: e.target.value }))}
            className="mt-1 w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm font-medium focus:border-blue-500 focus:outline-none"
          >
            {SEAT_OPTIONS.map((o) => <option key={o}>{o}</option>)}
          </select>
        </label>
        <label className="block">
          <span className="text-xs font-bold text-slate-700">Meal Preference</span>
          <select
            value={form.mealPreference || 'Vegetarian'}
            onChange={(e) => setForm((f) => ({ ...f, mealPreference: e.target.value }))}
            className="mt-1 w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm font-medium focus:border-blue-500 focus:outline-none"
          >
            {MEAL_OPTIONS.map((o) => <option key={o}>{o}</option>)}
          </select>
        </label>
        <label className="block">
          <span className="text-xs font-bold text-slate-700">Hotel Category</span>
          <select
            value={form.hotelCategory || '4-Star'}
            onChange={(e) => setForm((f) => ({ ...f, hotelCategory: e.target.value }))}
            className="mt-1 w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm font-medium focus:border-blue-500 focus:outline-none"
          >
            {HOTEL_OPTIONS.map((o) => <option key={o}>{o}</option>)}
          </select>
        </label>
        <label className="block">
          <span className="text-xs font-bold text-slate-700">Typical Trip Budget Tier</span>
          <select
            value={form.budgetTier || 'Moderate'}
            onChange={(e) => setForm((f) => ({ ...f, budgetTier: e.target.value }))}
            className="mt-1 w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm font-medium focus:border-blue-500 focus:outline-none"
          >
            {BUDGET_OPTIONS.map((o) => <option key={o}>{o}</option>)}
          </select>
        </label>
      </div>

      {/* Preferred Airlines */}
      <div>
        <p className="flex items-center gap-1.5 text-xs font-bold text-slate-700 mb-2">
          <Plane className="h-3.5 w-3.5 text-blue-600" /> Preferred Airlines ({selectedAirlines.length} selected)
        </p>
        <div className="flex flex-wrap gap-2">
          {AIRLINES.map((airline) => {
            const active = selectedAirlines.includes(airline.code)
            return (
              <button
                key={airline.code}
                type="button"
                onClick={() => toggleAirline(airline.code)}
                className={`inline-flex items-center gap-1.5 rounded-xl border px-3 py-1.5 text-xs font-semibold transition-all cursor-pointer ${
                  active
                    ? 'border-blue-600 bg-blue-600 text-white'
                    : 'border-slate-200 bg-slate-50 text-slate-700 hover:bg-slate-100'
                }`}
              >
                {active && <Check className="h-3 w-3" />}
                <span>{airline.name}</span>
                <span className={`font-mono text-[10px] ${active ? 'text-blue-100' : 'text-slate-400'}`}>
                  {airline.code}
                </span>
              </button>
            )
          })}
        </div>
      </div>

      <div className="flex justify-end border-t border-slate-100 pt-4">
        <button
          type="submit"
          disabled={saving}
          className="inline-flex items-center gap-2 rounded-xl bg-blue-600 px-6 py-2.5 text-sm font-bold text-white hover:bg-blue-700 disabled:opacity-60 cursor-pointer"
        >
          {saving ? <Loader2 className="h-4 w-4 animate-spin" /> : <Save className="h-4 w-4" />}
          {saving ? 'Saving...' : 'Save Travel Preferences'}
        </button>
      </div>
    </form>
  )
}

