import axios from 'axios'
import {
  POPULAR_DESTINATIONS,
  DEALS_AND_COUPONS,
  FEATURED_HOTELS,
  MOCK_FLIGHTS,
  MOCK_BUSES,
  MOCK_TRAINS,
  AI_SAMPLE_ITINERARIES,
  INITIAL_DEMO_BOOKINGS,
} from '../data/mockData'
import { AIRPORT_CITIES } from '../data/catalogData'
import { AIRLINES, generateFlightsForRoute, generateCalendarPrices } from '../data/flightData'
import { getMapLocation } from '../data/mapDestinations'
import { calculateRouteDistance } from '../utils/distance'
import { generateBookingId } from '../utils/bookingId'

const EXTRA_CITY_COORDS = {
  manali: { lat: 32.2432, lng: 77.1892 },
  'kerala': { lat: 10.152, lng: 76.4019 },
  'kochi (kerala)': { lat: 10.152, lng: 76.4019 },
  kashmir: { lat: 33.9871, lng: 74.7743 },
  'srinagar (kashmir)': { lat: 33.9871, lng: 74.7743 },
  udaipur: { lat: 24.5854, lng: 73.7125 },
  goa: { lat: 15.3808, lng: 73.8314 },
  pune: { lat: 18.5822, lng: 73.9197 },
  mumbai: { lat: 19.0896, lng: 72.8656 },
  delhi: { lat: 28.5562, lng: 77.1 },
}

export function lookupCityCoords(name) {
  const q = (name || '').trim().toLowerCase()
  if (!q) return null
  if (EXTRA_CITY_COORDS[q]) return EXTRA_CITY_COORDS[q]
  const found = getMapLocation(name)
  if (found && found.lat != null && found.lng != null) {
    return { lat: found.lat, lng: found.lng }
  }
  return null
}

/**
 * Spring Boot backend base URL.
 * Override anytime with VITE_API_BASE_URL in .env
 */
export const API_BASE_URL =
  import.meta.env.VITE_API_BASE_URL || 'http://localhost:8080/api/v1'

/**
 * Keep fallback enabled so the demo frontend runs cleanly
 * even when the Spring Boot backend is not running locally.
 */
export const USE_MOCK_FALLBACK = true

const apiClient = axios.create({
  baseURL: API_BASE_URL,
  timeout: 6000,
  headers: {
    'Content-Type': 'application/json',
    Accept: 'application/json',
  },
})

apiClient.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('travelease_token')
    if (token) {
      config.headers.Authorization = `Bearer ${token}`
    }
    try {
      const rawUser = localStorage.getItem('travelease_user')
      const parsedUser = rawUser ? JSON.parse(rawUser) : null
      if (parsedUser?.id) {
        config.headers['X-User-Id'] = parsedUser.id
      }
    } catch {
      // ignore invalid stored user
    }
    return config
  },
  (error) => Promise.reject(error)
)

apiClient.interceptors.response.use(
  (response) => response,
  (error) => {
    const normalized = {
      status: error.response?.status ?? 0,
      message:
        error.response?.data?.message ||
        error.response?.data?.error ||
        error.message ||
        'Unable to reach server.',
      isNetworkError: !error.response,
      original: error,
    }
    return Promise.reject(normalized)
  }
)

const delay = (ms = 450) => new Promise((resolve) => setTimeout(resolve, ms))

async function withMockFallback(requestFn, mockFn, options = {}) {
  const { simulateDelay = 450 } = options
  try {
    const response = await requestFn()
    return { data: response.data, source: 'api' }
  } catch (error) {
    if (USE_MOCK_FALLBACK && (error.isNetworkError || error.status >= 500 || error.status === 404)) {
      await delay(simulateDelay)
      return { data: await mockFn(), source: 'mock' }
    }
    throw error
  }
}

function filterByRoute(items, from, to, mode = 'flights') {
  const qFrom = (from || '').trim().toLowerCase()
  const qTo = (to || '').trim().toLowerCase()

  const attachDistance = (item, isDynamic = false) => {
    const fCoords = lookupCityCoords(item.from)
    const tCoords = lookupCityCoords(item.to)
    const isExpress = /shatabdi|vande|superfast|rajdhani|express/i.test(
      `${item.provider || ''} ${item.badge || ''}`
    )
    const dist = calculateRouteDistance(fCoords, tCoords, mode, { isExpress })
    if (!dist) return item
    return {
      ...item,
      distanceKm: dist.distanceKm,
      distanceLabel: dist.distanceLabel,
      // Override duration dynamically when route was generated or duration missing
      duration: isDynamic || !item.duration ? dist.durationLabel : item.duration,
      durationMins: isDynamic || !item.duration ? dist.durationMins : item.durationMins,
    }
  }

  const ensureDayAndNight = (list) => {
    if (mode !== 'trains' && mode !== 'bus') return list
    const hasDay = list.some((i) => {
      const h = Number(String(i.depart || '09:00').split(':')[0])
      return h >= 6 && h < 18
    })
    const hasNight = list.some((i) => {
      const h = Number(String(i.depart || '09:00').split(':')[0])
      return h < 6 || h >= 18
    })
    const extra = [...list]
    if (!hasDay && list[0]) {
      extra.push(
        attachDistance(
          {
            ...list[0],
            id: `${list[0].id}-day-sample`,
            depart: '09:15',
            arrive: '15:45',
            stops: 'Day Service',
            badge: 'Day Departure',
            isGeneratedSample: true,
          },
          true
        )
      )
    }
    if (!hasNight && list[0]) {
      extra.push(
        attachDistance(
          {
            ...list[0],
            id: `${list[0].id}-night-sample`,
            depart: '21:45',
            arrive: '06:30',
            stops: 'Overnight',
            badge: 'Night Service',
            isGeneratedSample: true,
          },
          true
        )
      )
    }
    return extra
  }

  if (!qFrom && !qTo) return ensureDayAndNight(items.map((i) => attachDistance(i, false)))

  const exact = items.filter((item) => {
    const fromMatch = !qFrom || item.from.toLowerCase().includes(qFrom)
    const toMatch = !qTo || item.to.toLowerCase().includes(qTo)
    return fromMatch && toMatch
  })

  if (exact.length > 0) return ensureDayAndNight(exact.map((i) => attachDistance(i, false)))

  // If user searches a custom Indian route not in the tiny sample array,
  // dynamically adapt the sample entries so the demo feels responsive
  // while still labeling them clearly as demo/sample data.
  if (qTo === 'empty' || qFrom === 'empty') {
    return []
  }

  return ensureDayAndNight(
    items.slice(0, 3).map((item, idx) =>
      attachDistance(
        {
          ...item,
          id: `${item.id}-dyn-${idx}`,
          from: from || item.from,
          fromCode: (from || item.from).slice(0, 3).toUpperCase(),
          to: to || item.to,
          toCode: (to || item.to).slice(0, 3).toUpperCase(),
          price: item.price + idx * 350,
          isGeneratedSample: true,
        },
        true
      )
    )
  )
}

export const destinationsApi = {
  getPopular: () =>
    withMockFallback(
      () => apiClient.get('/destinations/popular'),
      () => POPULAR_DESTINATIONS,
      { simulateDelay: 250 }
    ),
  getDeals: () =>
    withMockFallback(
      () => apiClient.get('/offers'),
      () => DEALS_AND_COUPONS,
      { simulateDelay: 250 }
    ),
  getFeaturedHotels: () =>
    withMockFallback(
      () => apiClient.get('/hotels/featured'),
      () => FEATURED_HOTELS,
      { simulateDelay: 250 }
    ),
}

export const searchApi = {
  search: async ({ mode = 'flights', from = '', to = '', date = '', passengers = 1, simulate = 'normal' }) => {
    if (simulate === 'error') {
      await delay(500)
      throw {
        status: 503,
        message: 'Simulated backend error: unable to fetch live inventory from Spring Boot API.',
        isSimulated: true,
      }
    }

    if (simulate === 'empty') {
      await delay(450)
      return { data: [], source: 'mock' }
    }

    const endpointMap = {
      flights: '/search/flights',
      bus: '/search/buses',
      trains: '/search/trains',
      hotels: '/search/hotels',
    }

    return withMockFallback(
      () =>
        apiClient.get(endpointMap[mode] || '/search/flights', {
          params: { from, to, date, passengers },
        }),
      () => {
        if (mode === 'bus') return filterByRoute(MOCK_BUSES, from, to, 'bus')
        if (mode === 'trains') return filterByRoute(MOCK_TRAINS, from, to, 'trains')
        if (mode === 'hotels') {
          const query = (to || from || '').trim().toLowerCase()
          if (!query) return FEATURED_HOTELS
          const matched = FEATURED_HOTELS.filter(
            (h) =>
              h.city.toLowerCase().includes(query) ||
              h.name.toLowerCase().includes(query) ||
              h.area.toLowerCase().includes(query)
          )
          if (matched.length > 0) return matched
          return FEATURED_HOTELS.slice(0, 3).map((h, i) => ({
            ...h,
            id: `${h.id}-dyn-${i}`,
            city: to || from || h.city,
            area: `Central District, ${to || from || h.city}`,
            isGeneratedSample: true,
          }))
        }
        return filterByRoute(MOCK_FLIGHTS, from, to)
      },
      { simulateDelay: 550 }
    )
  },
}

export const plannerApi = {
  generateSamplePlan: async ({ destination = 'goa', days = 3, travelers = 2, style = 'Relaxed Beach & Culture', from = 'Pune' }) => {
    return withMockFallback(
      () =>
        apiClient.post('/ai-planner/generate', {
          destination,
          days,
          travelers,
          style,
          from,
        }),
      () => {
        const key = (destination || 'goa').toLowerCase()
        const base =
          AI_SAMPLE_ITINERARIES[key] ||
          AI_SAMPLE_ITINERARIES.goa
        const dayCount = Math.max(2, Math.min(6, Number(days) || base.days))
        const paxCount = Math.max(1, Number(travelers) || 2)
        const scale = (paxCount / 2) * (dayCount / base.schedule.length)
        const schedule = Array.from({ length: dayCount }, (_, i) => {
          const template = base.schedule[i % base.schedule.length]
          return {
            ...template,
            day: i + 1,
            title:
              i < base.schedule.length
                ? template.title
                : `Bonus Exploration Day ${i + 1}`,
          }
        })

        return {
          title:
            AI_SAMPLE_ITINERARIES[key]
              ? base.title
              : `${destination} Curated Escape`,
          route: `${from || 'Pune'} → ${destination.charAt(0).toUpperCase() + destination.slice(1)}`,
          days: dayCount,
          travelers: paxCount,
          style: style || base.style,
          estimatedTotal: Math.round(base.estimatedTotal * scale / 100) * 100,
          breakdown: base.breakdown.map((item) => ({
            ...item,
            amount: Math.round(item.amount * scale / 100) * 100,
          })),
          schedule,
          isIllustrative: true,
        }
      },
      { simulateDelay: 600 }
    )
  },
}

export const bookingsApi = {
  list: () =>
    withMockFallback(
      () => apiClient.get('/bookings'),
      () => {
        const stored = localStorage.getItem('travelease_demo_bookings')
        if (stored) {
          try {
            return JSON.parse(stored)
          } catch {
            // ignore corrupted storage
          }
        }
        return INITIAL_DEMO_BOOKINGS
      },
      { simulateDelay: 300 }
    ),
  create: (bookingPayload) =>
    withMockFallback(
      () => apiClient.post('/bookings', bookingPayload),
      () => {
        const generatedId = bookingPayload.id || generateBookingId(bookingPayload.type)
        return {
          ...bookingPayload,
          id: generatedId,
          refCode: generatedId.split('-').pop(),
          status: 'Confirmed',
          isSample: true,
          createdAt: new Date().toISOString(),
        }
      },
      { simulateDelay: 500 }
    ),
  cancel: (bookingId) =>
    withMockFallback(
      () => apiClient.delete(`/bookings/${bookingId}`),
      () => ({ id: bookingId, status: 'Cancelled' }),
      { simulateDelay: 350 }
    ),
}

export const authApi = {
  login: async ({ email, password, forceError = false }) => {
    if (forceError) {
      await delay(550)
      throw {
        status: 401,
        message: 'Invalid email or password (simulated demo error). Try removing the error toggle.',
      }
    }
    return withMockFallback(
      () => apiClient.post('/auth/login', { email, password }),
      () => ({
        token: 'demo-jwt-travelease-placeholder',
        user: {
          id: 'usr-demo-1',
          name: email.split('@')[0].replace(/[._-]/g, ' ').replace(/\b\w/g, (c) => c.toUpperCase()),
          email,
          tier: 'Demo Explorer',
        },
      }),
      { simulateDelay: 650 }
    )
  },
  register: async ({ fullName, email, phone, password, forceError = false }) => {
    if (forceError) {
      await delay(550)
      throw {
        status: 409,
        message: 'An account with this email already exists (simulated demo error).',
      }
    }
    return withMockFallback(
      () => apiClient.post('/auth/register', { fullName, email, phone, password }),
      () => ({
        token: 'demo-jwt-travelease-new',
        user: {
          id: `usr-demo-${Date.now()}`,
          name: fullName,
          email,
          phone,
          tier: 'Demo Explorer',
        },
      }),
      { simulateDelay: 700 }
    )
  },
}

export const flightsApi = {
  search: async ({ from = 'Pune', to = 'Goa', date = '', cabinClass = 'Economy', passengers = 1, simulate = 'normal' }) => {
    if (simulate === 'error') {
      await delay(450)
      throw {
        status: 503,
        message: 'Simulated backend error: unable to reach Spring Boot flight search API.',
        isSimulated: true,
      }
    }
    if (simulate === 'empty') {
      await delay(350)
      return { data: [], source: 'mock' }
    }
    return withMockFallback(
      () =>
        apiClient.get('/flights/search', {
          params: { from, to, date, cabinClass, passengers },
        }),
      () => generateFlightsForRoute({ from, to, date, cabinClass }),
      { simulateDelay: 420 }
    )
  },
  getAirlines: () =>
    withMockFallback(
      () => apiClient.get('/flights/airlines'),
      () => AIRLINES,
      { simulateDelay: 150 }
    ),
  getAirports: () =>
    withMockFallback(
      () => apiClient.get('/flights/airports'),
      () => AIRPORT_CITIES,
      { simulateDelay: 150 }
    ),
  getCalendarPrices: ({ from = 'Pune', to = 'Goa', date = '', cabinClass = 'Economy' }) =>
    withMockFallback(
      () =>
        apiClient.get('/flights/calendar-prices', {
          params: { from, to, date, cabinClass },
        }),
      () => generateCalendarPrices({ from, to, centerDate: date, cabinClass }),
      { simulateDelay: 180 }
    ),
}

export const wishlistApi = {
  list: () =>
    withMockFallback(
      () => apiClient.get('/wishlist'),
      () => [],
      { simulateDelay: 150 }
    ),
  add: (payload) =>
    withMockFallback(
      () => apiClient.post('/wishlist', payload),
      () => payload,
      { simulateDelay: 150 }
    ),
  remove: (id) =>
    withMockFallback(
      () => apiClient.delete(`/wishlist/${id}`),
      () => ({ removed: id }),
      { simulateDelay: 150 }
    ),
}

export const myraAiApi = {
  ask: async ({ query, flights = [], from = 'Pune', to = 'Goa' }) => {
    return withMockFallback(
      () =>
        apiClient.post('/ai/travel-assistant', {
          query,
          from,
          to,
          flights: flights.slice(0, 20),
        }),
      () => {
        const q = (query || '').toLowerCase()
        let matches = [...flights]
        const appliedFilters = {}
        const reasons = []

        if (q.includes('non-stop') || q.includes('nonstop') || q.includes('direct')) {
          matches = matches.filter((f) => f.stopsCount === 0)
          appliedFilters.stops = [0]
          reasons.push('filtered to non-stop flights')
        }
        if (q.includes('morning')) {
          matches = matches.filter((f) => f.departureBucket === 'Morning' || f.departureBucket === 'Early Morning')
          appliedFilters.departureTimes = ['Early Morning', 'Morning']
          reasons.push('matched morning departures')
        }
        if (q.includes('baggage') || q.includes('extra bag')) {
          matches = matches.filter((f) => f.extraBaggage || f.checkInIncluded)
          appliedFilters.checkInBaggage = true
          if (q.includes('extra')) appliedFilters.extraBaggageOnly = true
          reasons.push('prioritized generous baggage allowance')
        }
        if (q.includes('student')) {
          matches = matches.filter((f) => f.studentEligible)
          appliedFilters.studentFaresOnly = true
          reasons.push('enabled discounted student fares (ID required)')
        }
        if (q.includes('cancel') || q.includes('flexible') || q.includes('refund')) {
          matches = matches.filter((f) => f.freeCancellation || f.refundable)
          appliedFilters.freeCancellationOnly = q.includes('cancel')
          appliedFilters.refundableOnly = true
          reasons.push('selected flexible/refundable options')
        }
        const priceMatch = q.match(/under\s*₹?\s*(\d[\d,]*)/i)
        if (priceMatch) {
          const cap = Number(priceMatch[1].replace(/,/g, ''))
          if (cap > 0) {
            matches = matches.filter((f) => f.price <= cap)
            appliedFilters.maxPrice = cap
            reasons.push(`capped fare under ₹${cap.toLocaleString('en-IN')}`)
          }
        }
        if (q.includes('cheap') || q.includes('lowest') || q.includes('best price')) {
          matches.sort((a, b) => a.price - b.price)
          appliedFilters.sortBy = 'price'
          reasons.push('sorted by lowest demo fare')
        } else if (q.includes('fast') || q.includes('short')) {
          matches.sort((a, b) => a.durationMins - b.durationMins)
          appliedFilters.sortBy = 'duration'
          reasons.push('sorted by shortest duration')
        } else {
          matches.sort((a, b) => b.recommendedScore - a.recommendedScore)
        }

        const top = matches.slice(0, 3)
        return {
          mode: 'demo',
          summary:
            top.length > 0
              ? `Demo Myra.AI found ${matches.length} matching flight${matches.length === 1 ? '' : 's'} for ${from} → ${to}${reasons.length ? ` (${reasons.join(', ')})` : ''}. Real Gemini AI runs via Spring Boot when GEMINI_API_KEY is configured.`
              : `No flights matched that exact criteria on ${from} → ${to}. Try loosening the price cap or clearing filters.`,
          appliedFilters,
          recommendations: top.map((f) => ({
            flight: f,
            reason:
              q.includes('student') && f.studentEligible
                ? `Eligible for demo student discount (~₹${f.studentPrice?.toLocaleString('en-IN')}).`
                : q.includes('baggage') && f.extraBaggage
                ? `Includes ${f.baggage}.`
                : f.stopsCount === 0
                ? `Fast ${f.duration} non-stop departure at ${f.depart} with ${f.baggage}.`
                : `Balanced fare (${f.stops}, ${f.duration}) with ${f.provider}.`,
          })),
        }
      },
      { simulateDelay: 500 }
    )
  },
}

function readUserStore(key, fallback) {
  try {
    const raw = localStorage.getItem(key)
    return raw ? JSON.parse(raw) : fallback
  } catch {
    return fallback
  }
}

function writeUserStore(key, value) {
  try {
    localStorage.setItem(key, JSON.stringify(value))
  } catch {
    // ignore storage quota errors
  }
}

function defaultProfile(user) {
  return {
    userId: user?.id || 'guest',
    fullName: user?.name || 'Guest Traveler',
    displayName: user?.name?.split(' ')[0] || 'Guest',
    email: user?.email || '',
    phone: user?.phone || '',
    dateOfBirth: '',
    gender: 'Prefer not to say',
    bio: '',
    avatarUrl: '',
    addressLine: '',
    city: 'Pune',
    state: 'Maharashtra',
    country: 'India',
    postalCode: '',
    emergencyContactName: '',
    emergencyContactPhone: '',
    emailVerified: Boolean(user?.email),
    phoneVerified: Boolean(user?.phone),
    twoFactorEnabled: false,
    rewardPoints: user?.id ? 2450 : 0,
    membershipTier: user?.id ? 'Silver Explorer' : 'Guest',
  }
}

function defaultTravelPrefs(userId) {
  return {
    userId: userId || 'guest',
    countryCode: 'IN',
    currencyCode: 'INR',
    languageCode: 'en',
    preferredAirlines: ['6E', 'AI'],
    cabinClass: 'Economy',
    seatPreference: 'Window',
    mealPreference: 'Vegetarian',
    hotelCategory: '4-Star',
    budgetTier: 'Moderate',
  }
}

function defaultNotifications(userId) {
  if (!userId) return []
  return [
    {
      id: `notif-${userId}-1`,
      category: 'Bookings',
      title: 'Welcome to your TravelEase Dashboard',
      message: 'Manage bookings, saved travellers, travel documents, and preferences all in one place.',
      read: false,
      createdAt: new Date(Date.now() - 1000 * 60 * 35).toISOString(),
    },
    {
      id: `notif-${userId}-2`,
      category: 'Offers',
      title: 'Coupon unlocked: TEFIRST',
      message: 'Use code TEFIRST on eligible domestic routes to preview savings of up to ₹1,200.',
      read: false,
      createdAt: new Date(Date.now() - 1000 * 60 * 60 * 5).toISOString(),
    },
    {
      id: `notif-${userId}-3`,
      category: 'Price Alerts',
      title: 'Pune → Goa fares dipped this week',
      message: 'Sample starting fares on morning non-stop departures are lower for departures 14+ days out.',
      read: true,
      createdAt: new Date(Date.now() - 1000 * 60 * 60 * 24).toISOString(),
    },
    {
      id: `notif-${userId}-4`,
      category: 'Security',
      title: 'Protect your account with 2FA',
      message: 'Visit Login & Security to review active sessions and enable two-factor verification.',
      read: true,
      createdAt: new Date(Date.now() - 1000 * 60 * 60 * 48).toISOString(),
    },
  ]
}

export const profileApi = {
  getProfile: (user) => {
    const uid = user?.id || 'guest'
    return withMockFallback(
      () => apiClient.get(`/profile/${uid}`),
      () => readUserStore(`te_profile_${uid}`, defaultProfile(user)),
      { simulateDelay: 180 }
    )
  },
  updateProfile: (user, payload) => {
    const uid = user?.id || 'guest'
    const merged = { ...defaultProfile(user), ...payload, userId: uid, updatedAt: new Date().toISOString() }
    return withMockFallback(
      () => apiClient.put(`/profile/${uid}`, merged),
      () => {
        writeUserStore(`te_profile_${uid}`, merged)
        return merged
      },
      { simulateDelay: 300 }
    )
  },
  getPreferences: (userId) => {
    const uid = userId || 'guest'
    return withMockFallback(
      () => apiClient.get(`/profile/${uid}/preferences`),
      () => readUserStore(`te_travel_prefs_${uid}`, defaultTravelPrefs(uid)),
      { simulateDelay: 150 }
    )
  },
  updatePreferences: (userId, payload) => {
    const uid = userId || 'guest'
    const merged = {
      ...defaultTravelPrefs(uid),
      ...payload,
      userId: uid,
      preferredAirlinesCsv: Array.isArray(payload.preferredAirlines)
        ? payload.preferredAirlines.join(',')
        : payload.preferredAirlinesCsv || '',
      updatedAt: new Date().toISOString(),
    }
    return withMockFallback(
      () => apiClient.put(`/profile/${uid}/preferences`, merged),
      () => {
        writeUserStore(`te_travel_prefs_${uid}`, merged)
        return merged
      },
      { simulateDelay: 250 }
    )
  },
  getTravellers: (userId) => {
    const uid = userId || 'guest'
    return withMockFallback(
      () => apiClient.get(`/profile/${uid}/travellers`),
      () => readUserStore(`te_travellers_${uid}`, []),
      { simulateDelay: 150 }
    )
  },
  addTraveller: (userId, payload) => {
    const uid = userId || 'guest'
    const record = {
      ...payload,
      id: `trv-${Date.now()}`,
      userId: uid,
      createdAt: new Date().toISOString(),
    }
    return withMockFallback(
      () => apiClient.post(`/profile/${uid}/travellers`, record),
      () => {
        const list = readUserStore(`te_travellers_${uid}`, [])
        const next = [record, ...list]
        writeUserStore(`te_travellers_${uid}`, next)
        return record
      },
      { simulateDelay: 250 }
    )
  },
  updateTraveller: (userId, id, payload) => {
    const uid = userId || 'guest'
    return withMockFallback(
      () => apiClient.put(`/profile/${uid}/travellers/${id}`, payload),
      () => {
        const list = readUserStore(`te_travellers_${uid}`, [])
        const updated = { ...payload, id, userId: uid }
        const next = list.map((t) => (t.id === id ? updated : t))
        writeUserStore(`te_travellers_${uid}`, next)
        return updated
      },
      { simulateDelay: 250 }
    )
  },
  deleteTraveller: (userId, id) => {
    const uid = userId || 'guest'
    return withMockFallback(
      () => apiClient.delete(`/profile/${uid}/travellers/${id}`),
      () => {
        const list = readUserStore(`te_travellers_${uid}`, [])
        writeUserStore(`te_travellers_${uid}`, list.filter((t) => t.id !== id))
        return { removed: id }
      },
      { simulateDelay: 200 }
    )
  },
  getDocuments: (userId) => {
    const uid = userId || 'guest'
    return withMockFallback(
      () => apiClient.get(`/profile/${uid}/documents`),
      () => readUserStore(`te_documents_${uid}`, []),
      { simulateDelay: 150 }
    )
  },
  addDocument: (userId, payload) => {
    const uid = userId || 'guest'
    const record = {
      ...payload,
      id: `doc-${Date.now()}`,
      userId: uid,
      verified: false,
      createdAt: new Date().toISOString(),
    }
    return withMockFallback(
      () => apiClient.post(`/profile/${uid}/documents`, record),
      () => {
        const list = readUserStore(`te_documents_${uid}`, [])
        writeUserStore(`te_documents_${uid}`, [record, ...list])
        return record
      },
      { simulateDelay: 250 }
    )
  },
  deleteDocument: (userId, id) => {
    const uid = userId || 'guest'
    return withMockFallback(
      () => apiClient.delete(`/profile/${uid}/documents/${id}`),
      () => {
        const list = readUserStore(`te_documents_${uid}`, [])
        writeUserStore(`te_documents_${uid}`, list.filter((d) => d.id !== id))
        return { removed: id }
      },
      { simulateDelay: 200 }
    )
  },
  getNotifications: (userId) => {
    const uid = userId || 'guest'
    return withMockFallback(
      () => apiClient.get(`/profile/${uid}/notifications`),
      () => {
        const key = `te_notifications_${uid}`
        const existing = readUserStore(key, null)
        if (existing) return existing
        const seeded = defaultNotifications(userId)
        if (userId) writeUserStore(key, seeded)
        return seeded
      },
      { simulateDelay: 150 }
    )
  },
  saveNotificationsLocal: (userId, next) => {
    writeUserStore(`te_notifications_${userId || 'guest'}`, next)
  },
  markNotificationRead: (userId, id) => {
    const uid = userId || 'guest'
    return withMockFallback(
      () => apiClient.put(`/profile/${uid}/notifications/${id}/read`),
      () => {
        const list = readUserStore(`te_notifications_${uid}`, [])
        const next = list.map((n) => (n.id === id ? { ...n, read: true } : n))
        writeUserStore(`te_notifications_${uid}`, next)
        return { id, read: true }
      },
      { simulateDelay: 120 }
    )
  },
  getSupportTickets: (userId) => {
    const uid = userId || 'guest'
    return withMockFallback(
      () => apiClient.get(`/profile/${uid}/support-tickets`),
      () => readUserStore(`te_support_${uid}`, []),
      { simulateDelay: 150 }
    )
  },
  createSupportTicket: (userId, payload) => {
    const uid = userId || 'guest'
    const record = {
      ...payload,
      id: `SUP-${Math.floor(1000 + Math.random() * 8999)}`,
      userId: uid,
      status: 'Open',
      createdAt: new Date().toISOString(),
    }
    return withMockFallback(
      () => apiClient.post(`/profile/${uid}/support-tickets`, record),
      () => {
        const list = readUserStore(`te_support_${uid}`, [])
        writeUserStore(`te_support_${uid}`, [record, ...list])
        return record
      },
      { simulateDelay: 300 }
    )
  },
}

export const tripChatbotApi = {
  plan: (message = '') =>
    withMockFallback(
      () => apiClient.post('/ai/trip-chatbot', { message }),
      () => {
        const raw = String(message || '').trim()
        const q = raw.toLowerCase()

        // Extract origin / destination
        const knownDests = [
          { key: 'goa', name: 'Goa', defaultMode: 'flights', fromDefault: 'Pune', stayPerNight: 2400, transitPerPax: 2600, highlights: ['North Goa beaches & Aguada Fort', 'Fontainhas Latin Quarter & café hopping', 'Palolem sunset & coastal seafood dinner', 'Spice plantation & river cruise'] },
          { key: 'manali', name: 'Manali', defaultMode: 'bus', fromDefault: 'Pune', stayPerNight: 2200, transitPerPax: 2800, highlights: ['Mall Road, Hadimba Temple & Old Manali cafés', 'Solang Valley adventure & snow views', 'Atal Tunnel drive & Sissu waterfalls', 'Vashisht hot springs & riverside walk'] },
          { key: 'mumbai', name: 'Lonavala', defaultMode: 'bus', fromDefault: 'Mumbai', stayPerNight: 2600, transitPerPax: 700, highlights: ['Bhushi Dam, Tiger Point & valley viewpoints', 'Karla Caves, wax museum & local chikki stalls', 'Pawna Lake sunrise picnic & fort walk'] },
          { key: 'lonavala', name: 'Lonavala', defaultMode: 'bus', fromDefault: 'Mumbai', stayPerNight: 2600, transitPerPax: 700, highlights: ['Bhushi Dam & Tiger Point scenic drive', 'Karla Caves & local café lunch', 'Pawna Lake morning outing'] },
          { key: 'dubai', name: 'Dubai', defaultMode: 'flights', fromDefault: 'Mumbai', stayPerNight: 6500, transitPerPax: 12500, highlights: ['Burj Khalifa, Dubai Mall & Fountain Show', 'Desert Safari with dune bashing & BBQ dinner', 'Old Dubai Creek abra ride & Gold Souk', 'Dubai Marina walk & Palm Jumeirah'] },
          { key: 'jaipur', name: 'Jaipur', defaultMode: 'trains', fromDefault: 'Delhi', stayPerNight: 2500, transitPerPax: 1400, highlights: ['Hawa Mahal, City Palace & Jantar Mantar', 'Amber Fort, Jal Mahal & Johari Bazaar', 'Nahargarh sunset & Rajasthani thali dinner'] },
          { key: 'kerala', name: 'Kerala', defaultMode: 'flights', fromDefault: 'Bengaluru', stayPerNight: 3200, transitPerPax: 3800, highlights: ['Fort Kochi heritage walk & Chinese fishing nets', 'Munnar tea estates & viewpoints', 'Alleppey backwater houseboat cruise'] },
          { key: 'kashmir', name: 'Kashmir', defaultMode: 'flights', fromDefault: 'Delhi', stayPerNight: 3800, transitPerPax: 5200, highlights: ['Dal Lake shikara ride & Mughal Gardens', 'Gulmarg gondola & alpine meadows', 'Pahalgam Betaab Valley & river stroll'] },
          { key: 'singapore', name: 'Singapore', defaultMode: 'flights', fromDefault: 'Pune', stayPerNight: 7200, transitPerPax: 14500, highlights: ['Marina Bay Sands, Merlion & Gardens by the Bay', 'Sentosa Island & Universal Studios', 'Chinatown, Little India & Clarke Quay night walk'] },
          { key: 'bangkok', name: 'Bangkok', defaultMode: 'flights', fromDefault: 'Mumbai', stayPerNight: 3400, transitPerPax: 10500, highlights: ['Grand Palace, Wat Arun & river cruise', 'Chatuchak Market & street food tour', 'Siam shopping & rooftop evening view'] },
          { key: 'bali', name: 'Bali', defaultMode: 'flights', fromDefault: 'Delhi', stayPerNight: 4200, transitPerPax: 14800, highlights: ['Ubud rice terraces & sacred monkey forest', 'Uluwatu cliff temple & Kecak sunset dance', 'Seminyak beach club & café hopping'] },
          { key: 'paris', name: 'Paris', defaultMode: 'flights', fromDefault: 'Delhi', stayPerNight: 9500, transitPerPax: 38000, highlights: ['Eiffel Tower, Seine cruise & Trocadéro', 'Louvre Museum & Tuileries Garden stroll', 'Montmartre cafés & Sacré-Cœur'] },
          { key: 'delhi', name: 'Delhi', defaultMode: 'flights', fromDefault: 'Pune', stayPerNight: 2700, transitPerPax: 3900, highlights: ['India Gate, Connaught Place & Humayun’s Tomb', 'Old Delhi Chandni Chowk & Red Fort', 'Qutub Minar & Hauz Khas evening cafés'] },
        ]

        let matched = knownDests.find((d) => q.includes(d.key))
        // Handle "near Mumbai" explicitly as family weekend Lonavala/Alibaug escape
        if (q.includes('near mumbai') || q.includes('family trip near mumbai')) {
          matched = knownDests.find((d) => d.key === 'lonavala')
        }
        // Fallback: try extracting custom destination after "to <City>"
        const toMatch = raw.match(/\bto\s+([A-Za-z][A-Za-z\s]{1,20}?)(?:\s+(?:trip|under|for|in|itinerary|budget|flight|flights|train|trains|bus|buses|hotel|hotels)\b|$)/i)
        const customDestName = toMatch ? toMatch[1].trim() : null

        const fromMatch = raw.match(/\bfrom\s+([A-Za-z][A-Za-z\s]{1,18}?)(?:\s+to\b|\s+under\b|$)/i)
        const pairMatch = raw.match(/^([A-Za-z]+)\s+to\s+([A-Za-z]+)/i)

        const destination = matched?.name || (customDestName ? customDestName.replace(/\b\w/g, (c) => c.toUpperCase()) : 'Goa')
        const from = fromMatch
          ? fromMatch[1].trim().replace(/\b\w/g, (c) => c.toUpperCase())
          : pairMatch && !/^(trip|flight|flights|train|trains|bus|buses|plan|best|budget|go)$/i.test(pairMatch[1])
          ? pairMatch[1].trim().replace(/\b\w/g, (c) => c.toUpperCase())
          : matched?.fromDefault || 'Pune'

        // Days
        const dayMatch = q.match(/(\d+)\s*-?\s*day/)
        const days = dayMatch
          ? Math.max(1, Math.min(10, Number(dayMatch[1])))
          : q.includes('weekend')
          ? 2
          : 3

        // Passengers
        const paxMatch = q.match(/(\d+)\s*(?:people|pax|persons|travellers|travelers|guests|friends|adults)/)
        const passengers = paxMatch
          ? Math.max(1, Math.min(20, Number(paxMatch[1])))
          : q.includes('family')
          ? 4
          : q.includes('solo')
          ? 1
          : 2

        // Mode preference
        let mode = matched?.defaultMode || 'flights'
        if (q.includes('train') || q.includes('rail')) mode = 'trains'
        else if (q.includes('bus') || q.includes('coach')) mode = 'bus'
        else if (q.includes('flight') || q.includes('fly')) mode = 'flights'
        else if (q.includes('hotel') || q.includes('stay') || q.includes('resort')) mode = 'hotels'

        // Budget parsing (supports "15,000", "15k", "₹15000")
        let requestedBudget = null
        const kMatch = q.match(/(?:under|budget|within|below|₹|rs\.?)\s*₹?\s*(\d+(?:\.\d+)?)\s*k\b/)
        const numMatch = q.match(/(?:under|budget|within|below|₹|rs\.?)\s*₹?\s*(\d[\d,]{3,})/)
        if (kMatch) requestedBudget = Math.round(Number(kMatch[1]) * 1000)
        else if (numMatch) requestedBudget = Number(numMatch[1].replace(/,/g, ''))

        const baseTransit = (matched?.transitPerPax || 3200) * passengers
        const baseHotel = (matched?.stayPerNight || 2800) * Math.max(1, days - 1) * Math.max(1, Math.ceil(passengers / 2))
        const baseFood = 950 * days * passengers
        let estTotal = baseTransit + baseHotel + baseFood

        // Scale nicely if user asked for a specific budget cap
        const ratio = requestedBudget && requestedBudget > 0 ? Math.min(1, requestedBudget / estTotal) : 1
        const transportCost = Math.round((baseTransit * ratio) / 100) * 100
        const hotelCost = Math.round((baseHotel * ratio) / 100) * 100
        const foodCost = Math.round((baseFood * ratio) / 100) * 100
        estTotal = transportCost + hotelCost + foodCost

        const pool = matched?.highlights || [
          `Arrival in ${destination}, check-in & local neighbourhood stroll`,
          `Top landmarks, cultural spots & local dining in ${destination}`,
          `Relaxed morning outing, souvenir shopping & sunset viewpoint`,
          `Optional day-trip excursion & departure`,
        ]

        const itinerary = Array.from({ length: Math.min(days, 5) }, (_, idx) => ({
          day: idx + 1,
          plan: pool[idx % pool.length],
        }))

        const modeLabel =
          mode === 'trains' ? 'Train' : mode === 'bus' ? 'Bus' : mode === 'hotels' ? 'Hotel' : 'Flight'

        const routeUrl =
          mode === 'hotels'
            ? `/hotels?to=${encodeURIComponent(destination)}&passengers=${passengers}`
            : `/${mode}?from=${encodeURIComponent(from)}&to=${encodeURIComponent(destination)}&passengers=${passengers}`

        return {
          mode: 'local',
          summary: `Here's a ${days}-day ${destination} plan from ${from} for ${passengers} traveller${passengers === 1 ? '' : 's'}${requestedBudget ? ` tailored around ₹${requestedBudget.toLocaleString('en-IN')}` : ''}.`,
          from,
          destination,
          days,
          passengers,
          suggestedMode: mode,
          suggestedModeLabel: modeLabel,
          budget: {
            transport: transportCost,
            hotel: hotelCost,
            foodAndActivities: foodCost,
            total: estTotal,
          },
          itinerary,
          actionUrl: routeUrl,
          hotelsUrl: `/hotels?to=${encodeURIComponent(destination)}&passengers=${passengers}`,
        }
      },
      { simulateDelay: 420 }
    ),
}

export default apiClient

