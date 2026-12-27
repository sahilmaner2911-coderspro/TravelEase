import { MEDIA } from '../assets/media'
import worldCountries from './worldCountries.json'
import indianAirports from './indianAirports.json'
import { getLandmarkTitle } from './cityLandmarks'
import { generateFlightsForRoute } from './flightData'
import {
  calculateDistanceKm,
  formatDistanceKm,
  estimateFlightDurationMins,
} from '../utils/distance'

export const WORLD_REGIONS = [
  'All',
  'Asia',
  'Europe',
  'North America',
  'South America',
  'Middle East',
  'Africa',
  'Oceania',
]

export const REGION_VIEWS = {
  All: { center: { lat: 18, lng: 25 }, zoom: 2 },
  Asia: { center: { lat: 24, lng: 100 }, zoom: 3 },
  Europe: { center: { lat: 51, lng: 14 }, zoom: 4 },
  'North America': { center: { lat: 37, lng: -95 }, zoom: 3 },
  'South America': { center: { lat: -15, lng: -60 }, zoom: 3 },
  'Middle East': { center: { lat: 26, lng: 48 }, zoom: 4 },
  Africa: { center: { lat: 4, lng: 22 }, zoom: 3 },
  Oceania: { center: { lat: -22, lng: 152 }, zoom: 3 },
}

// Curated local bundled assets ONLY for their exact matching cities (no shared generic repeats)
const EXACT_LOCAL_CITY_IMAGES = {
  'Goa (Dabolim)': MEDIA.goa,
  Goa: MEDIA.goa,
  Mumbai: MEDIA.mumbai,
  Jaipur: MEDIA.jaipur,
  Srinagar: MEDIA.kashmir,
  Kochi: MEDIA.kerala,
  'Kullu-Manali': MEDIA.manali,
}

function getExactImageUrl(city) {
  return EXACT_LOCAL_CITY_IMAGES[city] || ''
}

const INDIA_ANCHOR_CODES = new Set([
  'DEL', 'BOM', 'BLR', 'HYD', 'CCU', 'MAA', 'GAU', 'SXR', 'IXZ', 'AMD', 'GOI', 'PNQ',
])

// All 122 operational Indian airports covering ALL 28 states & 8 union territories
export const DOMESTIC_AIRPORTS = indianAirports.map((ap) => {
  const imageUrl = getExactImageUrl(ap.city)
  return {
    ...ap,
    country: 'India',
    scope: 'DOMESTIC',
    region: ap.state,
    visaType: 'Domestic',
    showLabelDefault: Boolean(ap.hub || INDIA_ANCHOR_CODES.has(ap.code)),
    globalAnchor: INDIA_ANCHOR_CODES.has(ap.code),
    landmarkTitle: getLandmarkTitle(ap.city, 'India'),
    imageUrl,
    thumbnail: imageUrl,
  }
})

export const ALL_INDIAN_AIRPORTS_COUNT = DOMESTIC_AIRPORTS.length
export const INDIAN_STATES_UTS = [...new Set(DOMESTIC_AIRPORTS.map((a) => a.state))].sort((a, b) =>
  a.localeCompare(b)
)

// High-demand international showcase hubs in addition to every country's capital
const SHOWCASE_EXTRAS = [
  { city: 'Dubai', country: 'United Arab Emirates', code: 'DXB', airport: 'Dubai International Airport', lat: 25.2532, lng: 55.3657, scope: 'INTERNATIONAL', region: 'Middle East', visaType: 'E-visa', baseSamplePrice: 12500, showLabelDefault: true, featured: true, globalAnchor: true, landmarkTitle: getLandmarkTitle('Dubai', 'United Arab Emirates'), imageUrl: '', thumbnail: '' },
  { city: 'Bali', country: 'Indonesia', code: 'DPS', airport: 'Ngurah Rai International Airport', lat: -8.7482, lng: 115.1672, scope: 'INTERNATIONAL', region: 'Asia', visaType: 'Visa on Arrival', baseSamplePrice: 14889, showLabelDefault: true, featured: true, globalAnchor: false, landmarkTitle: getLandmarkTitle('Bali', 'Indonesia'), imageUrl: '', thumbnail: '' },
  { city: 'Hong Kong', country: 'Hong Kong', code: 'HKG', airport: 'Hong Kong International Airport', lat: 22.308, lng: 113.9185, scope: 'INTERNATIONAL', region: 'Asia', visaType: 'E-visa', baseSamplePrice: 16500, showLabelDefault: true, featured: true, globalAnchor: true, landmarkTitle: getLandmarkTitle('Hong Kong', 'Hong Kong'), imageUrl: '', thumbnail: '' },
  { city: 'New York', country: 'United States', code: 'JFK', airport: 'John F. Kennedy International Airport', lat: 40.6413, lng: -73.7781, scope: 'INTERNATIONAL', region: 'North America', visaType: 'Pre-apply', baseSamplePrice: 48900, showLabelDefault: true, featured: true, globalAnchor: true, landmarkTitle: getLandmarkTitle('New York', 'United States'), imageUrl: '', thumbnail: '' },
]

const GLOBAL_ANCHOR_CITIES = new Set([
  'London', 'Dubai', 'Singapore', 'Tokyo', 'New York', 'Sydney', 'Canberra',
  'Cairo', 'Pretoria', 'Brasília', 'Buenos Aires', 'Bangkok', 'Hong Kong', 'Paris',
])

const WORLD_COUNTRY_DESTINATIONS = worldCountries
  .filter((c) => c.country !== 'India')
  .map((c) => ({
    ...c,
    scope: 'INTERNATIONAL',
    showLabelDefault: Boolean(c.featured),
    globalAnchor: GLOBAL_ANCHOR_CITIES.has(c.city),
    landmarkTitle: getLandmarkTitle(c.city, c.country),
    imageUrl: '',
    thumbnail: '',
  }))

export const ALL_WORLD_COUNTRIES_COUNT = worldCountries.length

export const MAP_LOCATIONS = [
  ...DOMESTIC_AIRPORTS,
  ...SHOWCASE_EXTRAS,
  ...WORLD_COUNTRY_DESTINATIONS,
]

export function getMapLocation(query) {
  if (!query) return null
  const q = String(query).trim().toLowerCase()
  return (
    MAP_LOCATIONS.find((l) => l.code.toLowerCase() === q) ||
    MAP_LOCATIONS.find((l) => l.city.toLowerCase() === q) ||
    MAP_LOCATIONS.find((l) => l.country.toLowerCase() === q) ||
    MAP_LOCATIONS.find(
      (l) =>
        l.city.toLowerCase().includes(q) ||
        l.airport.toLowerCase().includes(q) ||
        (l.state && l.state.toLowerCase().includes(q)) ||
        l.country.toLowerCase().includes(q)
    ) ||
    null
  )
}

export function getOriginOptions(scope) {
  if (scope === 'DOMESTIC') {
    return DOMESTIC_AIRPORTS
  }
  const majorIndian = DOMESTIC_AIRPORTS.filter((a) =>
    ['DEL', 'BOM', 'PNQ', 'BLR', 'HYD', 'CCU', 'MAA', 'AMD', 'COK', 'GOI', 'JAI', 'LKO', 'SXR'].includes(a.code)
  )
  return [
    ...majorIndian,
    ...MAP_LOCATIONS.filter((l) =>
      ['Dubai', 'Singapore', 'London', 'Bangkok', 'New York', 'Tokyo', 'Paris'].includes(l.city)
    ),
  ]
}

export function getDestinationOptions(scope, originCity) {
  const originLower = (originCity || '').trim().toLowerCase()
  return MAP_LOCATIONS.filter(
    (l) =>
      l.scope === scope &&
      l.city.toLowerCase() !== originLower &&
      l.code.toLowerCase() !== originLower
  )
}

function estimateDomesticFare(origin, dest) {
  if (origin.code === 'DEL') return dest.baseSamplePrice
  const km = calculateDistanceKm(origin.lat, origin.lng, dest.lat, dest.lng) || 600
  const raw = 2400 + km * 2.75
  return Math.round(raw / 50) * 50
}

/**
 * Builds synchronized destination cards + map markers + flight lists
 * for ALL 122 Indian airports or ALL 194+ international destinations.
 */
export function buildMapDestinationsData({
  originCity = 'Delhi',
  scope = 'INTERNATIONAL',
  date = '',
  cabinClass = 'Economy',
}) {
  const fallbackOrigin = DOMESTIC_AIRPORTS.find((a) => a.code === 'DEL') || DOMESTIC_AIRPORTS[0]
  const origin = getMapLocation(originCity) || fallbackOrigin
  const destinations = getDestinationOptions(scope, origin.city)

  return destinations.map((dest) => {
    const distanceKm = calculateDistanceKm(origin.lat, origin.lng, dest.lat, dest.lng)
    const distanceLabel = formatDistanceKm(distanceKm)

    const flights = generateFlightsForRoute({
      from: origin.code,
      to: dest.code,
      date,
      cabinClass,
    })

    const cheapestFlight = flights.reduce(
      (best, f) => (!best || f.price < best.price ? f : best),
      null
    )

    const baseTarget =
      scope === 'DOMESTIC' ? estimateDomesticFare(origin, dest) : dest.baseSamplePrice

    const startingPrice =
      cabinClass === 'Economy' && origin.country === 'India'
        ? baseTarget
        : cheapestFlight?.price || baseTarget

    const syncedFlights = flights.map((f, idx) =>
      idx === 0 && cabinClass === 'Economy' && origin.country === 'India'
        ? { ...f, price: Math.min(f.price, baseTarget) }
        : f
    )

    const geoEstMins = estimateFlightDurationMins(distanceKm)
    const minDurationMins =
      scope === 'DOMESTIC'
        ? geoEstMins
        : syncedFlights.length
        ? Math.min(...syncedFlights.map((f) => f.durationMins))
        : geoEstMins
    const minStops = syncedFlights.length
      ? Math.min(...syncedFlights.map((f) => f.stopsCount))
      : 0

    return {
      ...dest,
      originCity: origin.city,
      originCode: origin.code,
      originLat: origin.lat,
      originLng: origin.lng,
      distanceKm,
      distanceLabel,
      startingPrice,
      minDurationMins,
      durationLabel: `${Math.floor(minDurationMins / 60)} hrs ${minDurationMins % 60} mins`,
      stopsCount: minStops,
      stopsLabel: minStops === 0 ? 'Non Stop' : minStops === 1 ? '1 Stop' : '1+ Stop',
      airlines: [...new Set(syncedFlights.map((f) => f.provider))],
      airlineCodes: [...new Set(syncedFlights.map((f) => f.airlineCode))],
      flightCount: syncedFlights.length,
      flights: syncedFlights,
      hasRefundable: syncedFlights.some((f) => f.refundable),
      hasCheckInBaggage: syncedFlights.some((f) => f.checkInIncluded),
      hasExtraBaggage: syncedFlights.some((f) => f.extraBaggage),
      departureBuckets: [...new Set(syncedFlights.map((f) => f.departureBucket))],
      arrivalBuckets: [...new Set(syncedFlights.map((f) => f.arrivalBucket))],
    }
  })
}
