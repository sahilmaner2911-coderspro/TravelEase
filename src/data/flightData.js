import { AIRPORT_CITIES, findCityEntry } from './catalogData'
import worldCountries from './worldCountries.json'
import indianAirports from './indianAirports.json'
import { CABIN_CLASSES } from '../components/TravellersCabinSelector'
import {
  calculateDistanceKm,
  formatDistanceKm,
  estimateFlightDurationMins,
} from '../utils/distance'

/**
 * Modular catalog of all 15 supported demo airlines.
 * Add new carriers here without modifying UI components.
 */
export const AIRLINES = [
  { code: 'AI', name: 'Air India', color: '#B91C1C', bg: '#FEE2E2', type: 'Full Service', region: 'India', baggage: '15 kg check-in · 7 kg cabin', intlBaggage: '30 kg check-in · 7 kg cabin', extraBaggage: true },
  { code: 'IX', name: 'Air India Express', color: '#EA580C', bg: '#FFEDD5', type: 'Value Carrier', region: 'India', baggage: '15 kg check-in · 7 kg cabin', intlBaggage: '20 kg check-in · 7 kg cabin', extraBaggage: false },
  { code: '6E', name: 'IndiGo', color: '#1D4ED8', bg: '#DBEAFE', type: 'Low Cost', region: 'India', baggage: '15 kg check-in · 7 kg cabin', intlBaggage: '20 kg check-in · 7 kg cabin', extraBaggage: false },
  { code: 'QP', name: 'Akasa Air', color: '#C2410C', bg: '#FFEDD5', type: 'Low Cost', region: 'India', baggage: '15 kg check-in · 7 kg cabin', intlBaggage: '20 kg check-in · 7 kg cabin', extraBaggage: false },
  { code: 'SG', name: 'SpiceJet', color: '#DC2626', bg: '#FEE2E2', type: 'Low Cost', region: 'India', baggage: '15 kg check-in · 7 kg cabin', intlBaggage: '20 kg check-in · 7 kg cabin', extraBaggage: false },
  { code: '9I', name: 'Alliance Air', color: '#0369A1', bg: '#E0F2FE', type: 'Regional', region: 'India', baggage: '15 kg check-in · 5 kg cabin', intlBaggage: '15 kg check-in · 5 kg cabin', extraBaggage: false },
  { code: 'EK', name: 'Emirates', color: '#991B1B', bg: '#FEE2E2', type: 'Full Service', region: 'Gulf', baggage: '30 kg check-in · 7 kg cabin', intlBaggage: '30 kg check-in · 7 kg cabin', extraBaggage: true },
  { code: 'QR', name: 'Qatar Airways', color: '#701A75', bg: '#FAE8FF', type: 'Full Service', region: 'Gulf', baggage: '30 kg check-in · 7 kg cabin', intlBaggage: '30 kg check-in · 7 kg cabin', extraBaggage: true },
  { code: 'SQ', name: 'Singapore Airlines', color: '#1E3A8A', bg: '#DBEAFE', type: 'Full Service', region: 'SEA', baggage: '25 kg check-in · 7 kg cabin', intlBaggage: '30 kg check-in · 7 kg cabin', extraBaggage: true },
  { code: 'EY', name: 'Etihad Airways', color: '#A16207', bg: '#FEF9C3', type: 'Full Service', region: 'Gulf', baggage: '25 kg check-in · 7 kg cabin', intlBaggage: '25 kg check-in · 7 kg cabin', extraBaggage: true },
  { code: 'LH', name: 'Lufthansa', color: '#1E3A8A', bg: '#E0E7FF', type: 'Full Service', region: 'Europe', baggage: '23 kg check-in · 8 kg cabin', intlBaggage: '23 kg check-in · 8 kg cabin', extraBaggage: true },
  { code: 'BA', name: 'British Airways', color: '#1E40AF', bg: '#DBEAFE', type: 'Full Service', region: 'Europe', baggage: '23 kg check-in · 7 kg cabin', intlBaggage: '23 kg check-in · 7 kg cabin', extraBaggage: true },
  { code: 'TG', name: 'Thai Airways', color: '#6B21A8', bg: '#F3E8FF', type: 'Full Service', region: 'SEA', baggage: '25 kg check-in · 7 kg cabin', intlBaggage: '25 kg check-in · 7 kg cabin', extraBaggage: true },
  { code: 'MH', name: 'Malaysia Airlines', color: '#1D4ED8', bg: '#DBEAFE', type: 'Full Service', region: 'SEA', baggage: '25 kg check-in · 7 kg cabin', intlBaggage: '25 kg check-in · 7 kg cabin', extraBaggage: true },
  { code: 'AK', name: 'AirAsia', color: '#DC2626', bg: '#FEE2E2', type: 'Low Cost', region: 'SEA', baggage: '7 kg cabin (check-in optional)', intlBaggage: '7 kg cabin (check-in optional)', extraBaggage: false },
]

export function getAirlineByCode(code) {
  return AIRLINES.find((a) => a.code === code) || AIRLINES[0]
}

/**
 * Automatically classifies any flight route as DOMESTIC or INTERNATIONAL:
 * - Both airports in India => DOMESTIC
 * - Either airport outside India => INTERNATIONAL
 */
function resolveAnyAirport(query) {
  const q = (query || '').trim().toLowerCase()
  const existing = findCityEntry(query)
  if (
    existing &&
    (existing.city.toLowerCase() === q || existing.code.toLowerCase() === q)
  ) {
    return existing
  }
  const inAp =
    indianAirports.find((a) => a.code.toLowerCase() === q) ||
    indianAirports.find((a) => a.city.toLowerCase() === q) ||
    indianAirports.find((a) => a.city.toLowerCase().includes(q) || a.airport.toLowerCase().includes(q))
  if (inAp) {
    return {
      city: inAp.city,
      country: 'India',
      state: inAp.state,
      code: inAp.code,
      airport: inAp.airport,
      region: 'India',
      baseSamplePrice: inAp.baseSamplePrice,
      lat: inAp.lat,
      lng: inAp.lng,
      nearbyAirports: [{ code: inAp.code, name: inAp.airport, distanceKm: 0, primary: true }],
    }
  }
  const wc =
    worldCountries.find((c) => c.city.toLowerCase() === q) ||
    worldCountries.find((c) => c.country.toLowerCase() === q) ||
    worldCountries.find((c) => c.code.toLowerCase() === q)
  if (wc) {
    return {
      city: wc.city,
      country: wc.country,
      code: wc.code,
      airport: wc.airport,
      region: wc.country === 'India' ? 'India' : 'International',
      worldRegion: wc.region,
      baseSamplePrice: wc.baseSamplePrice,
      lat: wc.lat,
      lng: wc.lng,
      nearbyAirports: [{ code: wc.code, name: wc.airport, distanceKm: 0, primary: true }],
    }
  }
  return existing
}

export function classifyFlightRoute(from, to) {
  const fromMeta = resolveAnyAirport(from) || AIRPORT_CITIES.find((c) => c.city === 'Pune')
  const toMeta = resolveAnyAirport(to) || AIRPORT_CITIES.find((c) => c.city === 'Goa')
  const fromIsIndia = fromMeta.country === 'India'
  const toIsIndia = toMeta.country === 'India'
  const isInternational = !fromIsIndia || !toIsIndia

  return {
    category: isInternational ? 'INTERNATIONAL' : 'DOMESTIC',
    isInternational,
    fromMeta,
    toMeta,
    routeLabel: isInternational
      ? fromIsIndia || toIsIndia
        ? 'International (India ↔ Worldwide)'
        : 'International (Worldwide)'
      : 'Domestic (India)',
  }
}

function hashSeed(str) {
  let h = 2166136261
  for (let i = 0; i < str.length; i++) {
    h ^= str.charCodeAt(i)
    h = Math.imul(h, 16777619)
  }
  return Math.abs(h)
}

function addMinutesToTime(hhmm, mins) {
  const [h, m] = hhmm.split(':').map(Number)
  const total = h * 60 + m + mins
  const nh = Math.floor(total / 60) % 24
  const nm = total % 60
  const dayOffset = Math.floor(total / 1440)
  return {
    time: `${String(nh).padStart(2, '0')}:${String(nm).padStart(2, '0')}`,
    dayOffset,
  }
}

export function formatDuration(mins) {
  const h = Math.floor(mins / 60)
  const m = mins % 60
  return m === 0 ? `${h}h` : `${h}h ${m}m`
}

export function getTimeBucket(hhmm) {
  const hour = Number((hhmm || '00:00').split(':')[0])
  if (hour < 6) return 'Early Morning'
  if (hour < 12) return 'Morning'
  if (hour < 17) return 'Afternoon'
  if (hour < 21) return 'Evening'
  return 'Night'
}

function getCabinMultiplier(cabinClass) {
  return CABIN_CLASSES.find((c) => c.id === cabinClass)?.multiplier || 1
}

const GULF_CITIES = new Set(['Dubai', 'Maldives'])
const SEA_CITIES = new Set(['Singapore', 'Bangkok', 'Kuala Lumpur', 'Bali'])
const LONG_HAUL_CITIES = new Set(['London', 'Paris', 'New York', 'Tokyo'])

function pickRouteProfile(fromMeta, toMeta) {
  const fromCity = fromMeta?.city || ''
  const toCity = toMeta?.city || ''
  const fromIsIndia = fromMeta?.country === 'India'
  const toIsIndia = toMeta?.country === 'India'
  const international = !fromIsIndia || !toIsIndia

  // 1. Domestic Indian routes — Indian carriers only
  if (!international) {
    const pairKey = `${fromCity}-${toCity}`
    const isShort = /Pune.*Goa|Goa.*Pune|Pune.*Mumbai|Mumbai.*Pune|Bengaluru.*Chennai|Bengaluru.*Hyderabad/.test(pairKey)
    return {
      airlines: ['6E', 'AI', 'IX', 'QP', 'SG', '9I'],
      baseDuration: isShort ? 70 : 135,
      basePrice: isShort ? 3450 : 6200,
      international: false,
    }
  }

  // 2. Long-haul routes FIRST (so e.g. Singapore -> London is ALWAYS long-haul, never SEA)
  const involvesLongHaul = LONG_HAUL_CITIES.has(fromCity) || LONG_HAUL_CITIES.has(toCity)
  if (involvesLongHaul) {
    const involvesIndia = fromIsIndia || toIsIndia
    const involvesSea = SEA_CITIES.has(fromCity) || SEA_CITIES.has(toCity)
    const isNewYork = fromCity === 'New York' || toCity === 'New York'
    const isTokyo = fromCity === 'Tokyo' || toCity === 'Tokyo'
    const isSinLhr =
      (fromCity === 'Singapore' && toCity === 'London') ||
      (fromCity === 'London' && toCity === 'Singapore')

    return {
      airlines: isSinLhr
        ? ['SQ', 'BA', 'LH', 'EK', 'QR', 'EY']
        : involvesIndia
        ? ['BA', 'LH', 'AI', 'EK', 'QR', 'EY', 'SQ']
        : involvesSea
        ? ['SQ', 'BA', 'LH', 'EK', 'QR', 'EY']
        : ['BA', 'LH', 'EK', 'QR', 'EY', 'SQ'],
      baseDuration: isNewYork ? 890 : isSinLhr ? 810 : isTokyo ? 490 : 540,
      basePrice: isNewYork ? 56000 : isSinLhr ? 52500 : isTokyo ? 42000 : 38500,
      international: true,
    }
  }

  // 3. Gulf / Indian Ocean corridors (e.g. Mumbai -> Dubai)
  if (GULF_CITIES.has(toCity) || GULF_CITIES.has(fromCity)) {
    return {
      airlines: ['EK', 'EY', 'QR', 'AI', '6E', 'IX'],
      baseDuration: 225,
      basePrice: 14800,
      international: true,
    }
  }

  // 4. Southeast Asia regional corridors (e.g. Pune -> Singapore, Mumbai -> Bangkok)
  if (SEA_CITIES.has(toCity) || SEA_CITIES.has(fromCity)) {
    return {
      airlines: ['SQ', 'TG', 'MH', 'AK', '6E', 'AI'],
      baseDuration: 280,
      basePrice: 17900,
      international: true,
    }
  }

  const regionPrice = toMeta?.baseSamplePrice || fromMeta?.baseSamplePrice
  const wr = toMeta?.worldRegion || ''
  if (wr === 'Middle East') {
    return {
      airlines: ['EK', 'EY', 'QR', 'AI', '6E', 'IX'],
      baseDuration: 235,
      basePrice: regionPrice || 14800,
      international: true,
    }
  }
  if (wr === 'Africa') {
    return {
      airlines: ['EK', 'QR', 'EY', 'AI', 'BA'],
      baseDuration: 460,
      basePrice: regionPrice || 34500,
      international: true,
    }
  }
  if (wr === 'South America') {
    return {
      airlines: ['EK', 'QR', 'LH', 'BA', 'AI'],
      baseDuration: 1120,
      basePrice: regionPrice || 74500,
      international: true,
    }
  }
  if (wr === 'North America') {
    return {
      airlines: ['BA', 'LH', 'AI', 'EK', 'QR', 'EY', 'SQ'],
      baseDuration: 890,
      basePrice: regionPrice || 56000,
      international: true,
    }
  }
  if (wr === 'Oceania') {
    return {
      airlines: ['SQ', 'MH', 'TG', 'EK', 'AI'],
      baseDuration: 690,
      basePrice: regionPrice || 48500,
      international: true,
    }
  }
  if (wr === 'Europe') {
    return {
      airlines: ['BA', 'LH', 'AI', 'EK', 'QR', 'EY'],
      baseDuration: 540,
      basePrice: regionPrice || 32500,
      international: true,
    }
  }

  return {
    airlines: ['EK', 'QR', 'EY', 'SQ', 'LH', 'BA'],
    baseDuration: 390,
    basePrice: regionPrice || 28500,
    international: true,
  }
}

export function getDateMultiplier(dateIso) {
  if (!dateIso) return 1
  const d = new Date(`${dateIso}T00:00:00`)
  if (Number.isNaN(d.getTime())) return 1
  const day = d.getDay()
  const weekendBoost = day === 0 || day === 5 || day === 6 ? 1.12 : 0.96
  const wave = ((d.getDate() * 17) % 13) / 100 - 0.05
  return Number((weekendBoost + wave).toFixed(3))
}

/**
 * Generates deterministic, realistic demo flights strictly matched
 * to the selected route, date, cabin class, and domestic/international category.
 */
export function generateFlightsForRoute({
  from = 'Pune',
  to = 'Goa',
  date = '',
  cabinClass = 'Economy',
}) {
  const classification = classifyFlightRoute(from, to)
  const { fromMeta, toMeta, category, isInternational } = classification
  const profile = pickRouteProfile(fromMeta, toMeta)
  const cabinMult = getCabinMultiplier(cabinClass)
  const dateMult = getDateMultiplier(date)
  const seed = hashSeed(`${fromMeta.code}-${toMeta.code}-${date || 'any'}`)

  // Compute exact great-circle distance from coordinates when available
  const SHOWCASE_COORDS = {
    DXB: { lat: 25.2532, lng: 55.3657 },
    DPS: { lat: -8.7482, lng: 115.1672 },
    HKG: { lat: 22.308, lng: 113.9185 },
    JFK: { lat: 40.6413, lng: -73.7781 },
    NMI: { lat: 18.9936, lng: 73.0695 },
    DXN: { lat: 28.7077, lng: 77.3596 },
    JWR: { lat: 28.1746, lng: 77.6033 },
    GOX: { lat: 15.7364, lng: 73.8686 },
  }
  const fromCoords =
    indianAirports.find((a) => a.code === fromMeta.code) ||
    worldCountries.find((c) => c.code === fromMeta.code) ||
    SHOWCASE_COORDS[fromMeta.code] ||
    fromMeta
  const toCoords =
    indianAirports.find((a) => a.code === toMeta.code) ||
    worldCountries.find((c) => c.code === toMeta.code) ||
    SHOWCASE_COORDS[toMeta.code] ||
    toMeta
  const distanceKm = calculateDistanceKm(
    fromCoords?.lat,
    fromCoords?.lng,
    toCoords?.lat,
    toCoords?.lng
  )
  const distanceLabel = formatDistanceKm(distanceKm)
  const effectiveBaseDuration =
    distanceKm != null ? estimateFlightDurationMins(distanceKm) : profile.baseDuration

  const departureSlots = [
    '05:40',
    '07:15',
    '09:20',
    '11:05',
    '13:40',
    '16:15',
    '18:50',
    '21:30',
  ]

  const fromAirports = fromMeta.nearbyAirports || [{ code: fromMeta.code, name: fromMeta.airport, distanceKm: 0, primary: true }]
  const toAirports = toMeta.nearbyAirports || [{ code: toMeta.code, name: toMeta.airport, distanceKm: 0, primary: true }]

  return profile.airlines.flatMap((airlineCode, aIdx) => {
    const airline = getAirlineByCode(airlineCode)
    const countForAirline = aIdx < 2 ? 2 : 1
    return Array.from({ length: countForAirline }, (_, subIdx) => {
      const idx = aIdx * 2 + subIdx
      const depart = departureSlots[(idx + (seed % 3)) % departureSlots.length]
      const stopsCount =
        !isInternational && idx % 4 === 3
          ? 1
          : isInternational && idx % 5 === 2
          ? 1
          : isInternational && idx % 7 === 5
          ? 2
          : 0
      const stopDuration = stopsCount === 0 ? 0 : stopsCount === 1 ? 85 + (idx % 3) * 35 : 195
      const durationMins = effectiveBaseDuration + (idx % 3) * 15 + stopDuration
      const arr = addMinutesToTime(depart, durationMins)

      const depAirport = fromAirports[(idx + (seed % fromAirports.length)) % fromAirports.length]
      const arrAirport = toAirports[(idx + subIdx) % toAirports.length]

      const typePremium = airline.type === 'Full Service' ? 1.12 : airline.type === 'Regional' ? 0.96 : 1
      const nonStopPremium = stopsCount === 0 ? 1.05 : stopsCount === 1 ? 0.91 : 0.84
      const slotVariance = 0.92 + ((seed + idx * 19) % 24) / 100
      const priceInr =
        Math.round((profile.basePrice * typePremium * nonStopPremium * slotVariance * dateMult * cabinMult) / 50) * 50

      const baggageLabel = isInternational ? (airline.intlBaggage || airline.baggage) : airline.baggage
      const checkInIncluded = airlineCode !== 'AK' || cabinClass !== 'Economy'
      const studentEligible = idx % 2 === 0 && cabinClass === 'Economy'
      const refundable = airline.type === 'Full Service' || idx % 3 === 1
      const freeCancellation = refundable && idx % 2 === 0
      const freeSeatSelection = airline.type === 'Full Service' || cabinClass !== 'Economy' || idx % 3 === 0

      return {
        id: `${airlineCode}-${fromMeta.code}${toMeta.code}-${date || 'demo'}-${idx}`,
        flightCategory: category,
        isInternational,
        airlineCode: airline.code,
        provider: airline.name,
        airlineColor: airline.color,
        airlineBg: airline.bg,
        airlineType: airline.type,
        code: `${airline.code}-${100 + ((seed + idx * 73) % 850)}`,
        from: fromMeta.city,
        fromCountry: fromMeta.country,
        fromCode: depAirport.code,
        fromAirport: depAirport.name,
        fromIsNearby: !depAirport.primary,
        fromDistanceKm: depAirport.distanceKm || 0,
        to: toMeta.city,
        toCountry: toMeta.country,
        toCode: arrAirport.code,
        toAirport: arrAirport.name,
        toIsNearby: !arrAirport.primary,
        toDistanceKm: arrAirport.distanceKm || 0,
        depart,
        arrive: arr.time,
        dayOffset: arr.dayOffset,
        departureBucket: getTimeBucket(depart),
        arrivalBucket: getTimeBucket(arr.time),
        duration: formatDuration(durationMins),
        durationMins,
        distanceKm,
        distanceLabel,
        stopsCount,
        stops: stopsCount === 0 ? 'Non Stop' : stopsCount === 1 ? '1 Stop' : '2+ Stops',
        price: priceInr,
        studentPrice: studentEligible ? Math.round((priceInr * 0.88) / 50) * 50 : null,
        studentEligible,
        cabin: cabinClass,
        baggage: checkInIncluded ? baggageLabel : '7 kg cabin only',
        checkInIncluded,
        extraBaggage: airline.extraBaggage || cabinClass !== 'Economy',
        refundable,
        freeCancellation,
        freeSeatSelection,
        seatsLeft: 2 + ((seed + idx * 5) % 14),
        recommendedScore:
          (stopsCount === 0 ? 35 : 15) +
          (checkInIncluded ? 20 : 0) +
          (refundable ? 15 : 0) +
          Math.max(0, 30 - idx * 3),
        badge:
          stopsCount === 0 && getTimeBucket(depart) === 'Morning'
            ? 'Morning Non-Stop'
            : freeCancellation
            ? 'Flexible Fare'
            : airline.type === 'Full Service'
            ? 'Full Service'
            : null,
        visaNotice: isInternational
          ? `Passport required (6+ months validity recommended). Verify visa rules for ${toMeta.country} with official embassy sources.`
          : null,
        isDemo: true,
        seatMapSupported: true,
        date: date || new Date().toISOString().split('T')[0],
      }
    })
  })
}

/**
 * Generates nearby date-wise starting prices for flexible comparison strip.
 */
export function generateCalendarPrices({ from = 'Pune', to = 'Goa', centerDate, cabinClass = 'Economy' }) {
  const base = centerDate ? new Date(`${centerDate}T00:00:00`) : new Date()
  const today = new Date()
  today.setHours(0, 0, 0, 0)

  const dates = []
  for (let offset = -3; offset <= 3; offset++) {
    const d = new Date(base)
    d.setDate(d.getDate() + offset)
    if (d < today) continue
    const iso = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`
    const flights = generateFlightsForRoute({ from, to, date: iso, cabinClass })
    const minPrice = flights.length > 0 ? Math.min(...flights.map((f) => f.price)) : 0
    dates.push({
      date: iso,
      label: d.toLocaleDateString('en-IN', { day: 'numeric', month: 'short' }),
      weekday: d.toLocaleDateString('en-IN', { weekday: 'short' }),
      price: minPrice,
      isSelected: iso === centerDate,
    })
  }
  return dates
}
