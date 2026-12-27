import { useState } from 'react'
import { Globe, Coins, Languages, Search, Check } from 'lucide-react'
import { usePreferences } from '../../context/PreferencesContext'
import { ProfileSectionHeader } from './ProfileSectionHeader'

export function RegionalSettingsSection({ onSyncPreferences, pushToast }) {
  const {
    country,
    currency,
    language,
    countries,
    currencies,
    languages,
    isDemoFx,
    setCountry,
    setCurrency,
    setLanguage,
  } = usePreferences()
  const [countryQuery, setCountryQuery] = useState('')

  const filteredCountries = countries.filter((c) => {
    const q = countryQuery.trim().toLowerCase()
    if (!q) return true
    return c.name.toLowerCase().includes(q) || c.code.toLowerCase().includes(q) || c.currency.toLowerCase().includes(q)
  })

  return (
    <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm space-y-6">
      <ProfileSectionHeader
        icon={Globe}
        title="Country, Currency & Language"
        subtitle="Changes sync immediately with the header selectors and prices across TravelEase."
      />

      {/* Country Picker */}
      <div>
        <div className="flex flex-wrap items-center justify-between gap-2 mb-2">
          <span className="flex items-center gap-1.5 text-xs font-bold text-slate-700">
            <Globe className="h-4 w-4 text-blue-600" /> Country / Region ({country.flag} {country.name})
          </span>
          <div className="relative w-full sm:w-56">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-slate-400" />
            <input
              type="text"
              value={countryQuery}
              onChange={(e) => setCountryQuery(e.target.value)}
              placeholder="Search country..."
              className="w-full rounded-xl border border-slate-200 bg-slate-50 pl-8 pr-3 py-1.5 text-xs focus:border-blue-500 focus:bg-white focus:outline-none"
            />
          </div>
        </div>
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-2 max-h-56 overflow-y-auto pr-1">
          {filteredCountries.map((c) => {
            const active = c.code === country.code
            return (
              <button
                key={c.code}
                type="button"
                onClick={() => {
                  setCountry(c.code, true)
                  onSyncPreferences?.({ countryCode: c.code, currencyCode: c.currency })
                  pushToast?.(`Region updated to ${c.flag} ${c.name} (${c.currency})`, 'success')
                }}
                className={`flex items-center justify-between rounded-xl border px-3 py-2 text-xs font-semibold transition-all cursor-pointer ${
                  active ? 'border-blue-600 bg-blue-50 text-blue-700' : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
                }`}
              >
                <span className="flex items-center gap-1.5 truncate">
                  <span>{c.flag}</span>
                  <span className="truncate">{c.name}</span>
                </span>
                {active && <Check className="h-3.5 w-3.5 shrink-0 text-blue-600" />}
              </button>
            )
          })}
        </div>
      </div>

      {/* Currency */}
      <div className="border-t border-slate-100 pt-5">
        <span className="flex items-center gap-1.5 text-xs font-bold text-slate-700 mb-2">
          <Coins className="h-4 w-4 text-emerald-600" /> Display Currency
        </span>
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
          {currencies.map((cur) => {
            const active = cur.code === currency.code
            return (
              <button
                key={cur.code}
                type="button"
                onClick={() => {
                  setCurrency(cur.code)
                  onSyncPreferences?.({ currencyCode: cur.code })
                  pushToast?.(`Display currency changed to ${cur.code}.`, 'success')
                }}
                className={`rounded-xl border px-3 py-2.5 text-left transition-all cursor-pointer ${
                  active ? 'border-emerald-600 bg-emerald-50 text-emerald-900' : 'border-slate-200 bg-white hover:bg-slate-50'
                }`}
              >
                <p className="font-mono text-xs font-extrabold">{cur.code} · {cur.symbol.trim()}</p>
                <p className="text-[11px] text-slate-500 truncate">{cur.name}</p>
              </button>
            )
          })}
        </div>
      </div>

      {/* Language */}
      <div className="border-t border-slate-100 pt-5">
        <span className="flex items-center gap-1.5 text-xs font-bold text-slate-700 mb-2">
          <Languages className="h-4 w-4 text-indigo-600" /> Preferred Language
        </span>
        <div className="grid grid-cols-2 sm:grid-cols-5 gap-2.5">
          {languages.map((lang) => {
            const active = lang.code === language.code
            return (
              <button
                key={lang.code}
                type="button"
                onClick={() => {
                  setLanguage(lang.code)
                  onSyncPreferences?.({ languageCode: lang.code })
                  pushToast?.(`Language preference saved: ${lang.name}.`, 'success')
                }}
                className={`rounded-xl border px-3 py-2.5 text-center transition-all cursor-pointer ${
                  active ? 'border-indigo-600 bg-indigo-50 text-indigo-800' : 'border-slate-200 bg-white hover:bg-slate-50'
                }`}
              >
                <p className="text-sm font-bold">{lang.nativeName}</p>
                <p className="text-[10.5px] text-slate-500">{lang.name}</p>
              </button>
            )
          })}
        </div>
      </div>
    </div>
  )
}

