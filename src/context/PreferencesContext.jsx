import { createContext, useCallback, useContext, useMemo, useState } from 'react'
import { COUNTRIES, DEMO_FX_RATES } from '../data/catalogData'

const STORAGE_KEY = 'travelease_preferences'
const RECENT_KEY = 'travelease_recent_cities'

export const LANGUAGES = [
  { code: 'en', name: 'English', nativeName: 'English' },
  { code: 'hi', name: 'Hindi', nativeName: 'हिन्दी' },
  { code: 'mr', name: 'Marathi', nativeName: 'मराठी' },
  { code: 'fr', name: 'French', nativeName: 'Français' },
  { code: 'es', name: 'Spanish', nativeName: 'Español' },
]

const PreferencesContext = createContext(null)

function readPrefs() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (raw) {
      const parsed = JSON.parse(raw)
      return { countryCode: 'IN', currencyCode: 'INR', languageCode: 'en', ...parsed }
    }
  } catch {
    // ignore storage errors
  }
  return { countryCode: 'IN', currencyCode: 'INR', languageCode: 'en' }
}

function readRecent() {
  try {
    const raw = localStorage.getItem(RECENT_KEY)
    if (raw) return JSON.parse(raw)
  } catch {
    // ignore
  }
  return ['Pune', 'Goa', 'Delhi', 'Mumbai']
}

export function PreferencesProvider({ children }) {
  const [prefs, setPrefs] = useState(readPrefs)
  const [recentCities, setRecentCities] = useState(readRecent)

  const country = useMemo(
    () => COUNTRIES.find((c) => c.code === prefs.countryCode) || COUNTRIES[0],
    [prefs.countryCode]
  )

  const currency = useMemo(
    () => DEMO_FX_RATES[prefs.currencyCode] || DEMO_FX_RATES.INR,
    [prefs.currencyCode]
  )

  const language = useMemo(
    () => LANGUAGES.find((l) => l.code === prefs.languageCode) || LANGUAGES[0],
    [prefs.languageCode]
  )

  const persistPrefs = (next) => {
    setPrefs(next)
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(next))
    } catch {
      // ignore
    }
  }

  const setCountry = useCallback((countryCode, syncCurrency = true) => {
    const found = COUNTRIES.find((c) => c.code === countryCode)
    if (!found) return
    persistPrefs({
      ...prefs,
      countryCode: found.code,
      currencyCode: syncCurrency && DEMO_FX_RATES[found.currency] ? found.currency : prefs.currencyCode,
    })
  }, [prefs])

  const setCurrency = useCallback((currencyCode) => {
    if (!DEMO_FX_RATES[currencyCode]) return
    persistPrefs({
      ...prefs,
      currencyCode,
    })
  }, [prefs])

  const setLanguage = useCallback((languageCode) => {
    if (!LANGUAGES.some((l) => l.code === languageCode)) return
    persistPrefs({
      ...prefs,
      languageCode,
    })
  }, [prefs])

  const addRecentCity = useCallback((cityName) => {
    const clean = (cityName || '').trim()
    if (!clean) return
    setRecentCities((prev) => {
      const next = [clean, ...prev.filter((c) => c.toLowerCase() !== clean.toLowerCase())].slice(0, 6)
      try {
        localStorage.setItem(RECENT_KEY, JSON.stringify(next))
      } catch {
        // ignore
      }
      return next
    })
  }, [])

  const convertFromINR = useCallback(
    (inrAmount) => {
      const num = Number(inrAmount) || 0
      return num * currency.rate
    },
    [currency]
  )

  const formatPrice = useCallback(
    (inrAmount, options = {}) => {
      const { showApprox = false } = options
      const converted = Math.round(convertFromINR(inrAmount))
      const formatted = converted.toLocaleString(currency.locale, {
        maximumFractionDigits: currency.decimals,
      })
      const prefix = showApprox && currency.code !== 'INR' ? '~' : ''
      return `${prefix}${currency.symbol}${formatted}`
    },
    [convertFromINR, currency]
  )

  const value = useMemo(
    () => ({
      country,
      currency,
      language,
      countries: COUNTRIES,
      currencies: Object.values(DEMO_FX_RATES),
      languages: LANGUAGES,
      recentCities,
      isDemoFx: true,
      setCountry,
      setCurrency,
      setLanguage,
      addRecentCity,
      convertFromINR,
      formatPrice,
    }),
    [country, currency, language, recentCities, setCountry, setCurrency, setLanguage, addRecentCity, convertFromINR, formatPrice]
  )

  return (
    <PreferencesContext.Provider value={value}>
      {children}
    </PreferencesContext.Provider>
  )
}

export function usePreferences() {
  const ctx = useContext(PreferencesContext)
  if (!ctx) throw new Error('usePreferences must be used inside PreferencesProvider')
  return ctx
}

