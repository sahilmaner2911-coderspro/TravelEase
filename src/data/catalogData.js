import { MEDIA } from '../assets/media'

/**
 * Demo foreign-exchange conversion rates relative to 1 INR.
 * Replace with a live FX API in Spring Boot when configured.
 */
export const DEMO_FX_RATES = {
  INR: { code: 'INR', symbol: '₹', name: 'Indian Rupee', rate: 1, locale: 'en-IN', decimals: 0 },
  USD: { code: 'USD', symbol: '$', name: 'US Dollar', rate: 0.0119, locale: 'en-US', decimals: 0 },
  EUR: { code: 'EUR', symbol: '€', name: 'Euro', rate: 0.011, locale: 'de-DE', decimals: 0 },
  GBP: { code: 'GBP', symbol: '£', name: 'British Pound', rate: 0.0094, locale: 'en-GB', decimals: 0 },
  AED: { code: 'AED', symbol: 'AED ', name: 'UAE Dirham', rate: 0.0437, locale: 'en-AE', decimals: 0 },
  SGD: { code: 'SGD', symbol: 'S$', name: 'Singapore Dollar', rate: 0.0159, locale: 'en-SG', decimals: 0 },
  THB: { code: 'THB', symbol: '฿', name: 'Thai Baht', rate: 0.41, locale: 'en-TH', decimals: 0 },
  JPY: { code: 'JPY', symbol: '¥', name: 'Japanese Yen', rate: 1.82, locale: 'ja-JP', decimals: 0 },
}

export const CURRENCIES = Object.values(DEMO_FX_RATES)

export const COUNTRIES = [
  { code: 'IN', name: 'India', flag: '🇮🇳', currency: 'INR' },
  { code: 'US', name: 'United States', flag: '🇺🇸', currency: 'USD' },
  { code: 'GB', name: 'United Kingdom', flag: '🇬🇧', currency: 'GBP' },
  { code: 'AE', name: 'United Arab Emirates', flag: '🇦🇪', currency: 'AED' },
  { code: 'EU', name: 'European Union', flag: '🇪🇺', currency: 'EUR' },
  { code: 'SG', name: 'Singapore', flag: '🇸🇬', currency: 'SGD' },
  { code: 'TH', name: 'Thailand', flag: '🇹🇭', currency: 'THB' },
  { code: 'JP', name: 'Japan', flag: '🇯🇵', currency: 'JPY' },
  { code: 'MY', name: 'Malaysia', flag: '🇲🇾', currency: 'USD' },
  { code: 'AU', name: 'Australia', flag: '🇦🇺', currency: 'USD' },
  { code: 'CA', name: 'Canada', flag: '🇨🇦', currency: 'USD' },
  { code: 'FR', name: 'France', flag: '🇫🇷', currency: 'EUR' },
  { code: 'DE', name: 'Germany', flag: '🇩🇪', currency: 'EUR' },
]

/**
 * Structured Indian (14) and International (10) cities with primary & nearby airports.
 */
export const AIRPORT_CITIES = [
  // Popular Indian Destinations (14)
  {
    city: 'Mumbai',
    country: 'India',
    code: 'BOM',
    airport: 'Chhatrapati Shivaji Maharaj International Airport',
    region: 'India',
    popular: true,
    recommended: true,
    thumbnail: MEDIA.mumbai,
    nearbyAirports: [
      { code: 'BOM', name: 'Chhatrapati Shivaji Maharaj International Airport', distanceKm: 0, primary: true },
      { code: 'NMI', name: 'Navi Mumbai International Airport', distanceKm: 25, primary: false },
    ],
  },
  {
    city: 'Delhi',
    country: 'India',
    code: 'DEL',
    airport: 'Indira Gandhi International Airport',
    region: 'India',
    popular: true,
    recommended: true,
    thumbnail: MEDIA.jaipur,
    nearbyAirports: [
      { code: 'DEL', name: 'Indira Gandhi International Airport', distanceKm: 0, primary: true },
      { code: 'DXN', name: 'Hindon Airport', distanceKm: 32, primary: false },
      { code: 'JWR', name: 'Noida International Airport', distanceKm: 71, primary: false },
    ],
  },
  {
    city: 'Pune',
    country: 'India',
    code: 'PNQ',
    airport: 'Pune International Airport',
    region: 'India',
    popular: true,
    recommended: true,
    thumbnail: MEDIA.mumbai,
    nearbyAirports: [
      { code: 'PNQ', name: 'Pune International Airport (Lohegaon)', distanceKm: 0, primary: true },
      { code: 'NMI', name: 'Navi Mumbai International Airport', distanceKm: 118, primary: false },
    ],
  },
  {
    city: 'Bengaluru',
    country: 'India',
    code: 'BLR',
    airport: 'Kempegowda International Airport',
    region: 'India',
    popular: true,
    recommended: true,
    thumbnail: MEDIA.kerala,
    nearbyAirports: [
      { code: 'BLR', name: 'Kempegowda International Airport', distanceKm: 0, primary: true },
    ],
  },
  {
    city: 'Hyderabad',
    country: 'India',
    code: 'HYD',
    airport: 'Rajiv Gandhi International Airport',
    region: 'India',
    popular: true,
    recommended: false,
    thumbnail: MEDIA.jaipur,
    nearbyAirports: [
      { code: 'HYD', name: 'Rajiv Gandhi International Airport', distanceKm: 0, primary: true },
    ],
  },
  {
    city: 'Chennai',
    country: 'India',
    code: 'MAA',
    airport: 'Chennai International Airport',
    region: 'India',
    popular: true,
    recommended: false,
    thumbnail: MEDIA.goa,
    nearbyAirports: [
      { code: 'MAA', name: 'Chennai International Airport', distanceKm: 0, primary: true },
    ],
  },
  {
    city: 'Kolkata',
    country: 'India',
    code: 'CCU',
    airport: 'Netaji Subhas Chandra Bose International Airport',
    region: 'India',
    popular: true,
    recommended: false,
    thumbnail: MEDIA.mumbai,
    nearbyAirports: [
      { code: 'CCU', name: 'Netaji Subhas Chandra Bose International Airport', distanceKm: 0, primary: true },
    ],
  },
  {
    city: 'Goa',
    country: 'India',
    code: 'GOI',
    airport: 'Dabolim Airport',
    region: 'India',
    popular: true,
    recommended: true,
    thumbnail: MEDIA.goa,
    nearbyAirports: [
      { code: 'GOI', name: 'Dabolim Airport (South Goa)', distanceKm: 0, primary: true },
      { code: 'GOX', name: 'Manohar International Airport (Mopa)', distanceKm: 35, primary: false },
    ],
  },
  {
    city: 'Jaipur',
    country: 'India',
    code: 'JAI',
    airport: 'Jaipur International Airport',
    region: 'India',
    popular: true,
    recommended: true,
    thumbnail: MEDIA.jaipur,
    nearbyAirports: [
      { code: 'JAI', name: 'Jaipur International Airport', distanceKm: 0, primary: true },
    ],
  },
  {
    city: 'Ahmedabad',
    country: 'India',
    code: 'AMD',
    airport: 'Sardar Vallabhbhai Patel International Airport',
    region: 'India',
    popular: false,
    recommended: false,
    thumbnail: MEDIA.jaipur,
    nearbyAirports: [
      { code: 'AMD', name: 'Sardar Vallabhbhai Patel International Airport', distanceKm: 0, primary: true },
    ],
  },
  {
    city: 'Kochi',
    country: 'India',
    code: 'COK',
    airport: 'Cochin International Airport',
    region: 'India',
    popular: true,
    recommended: false,
    thumbnail: MEDIA.kerala,
    nearbyAirports: [
      { code: 'COK', name: 'Cochin International Airport', distanceKm: 0, primary: true },
    ],
  },
  {
    city: 'Srinagar',
    country: 'India',
    code: 'SXR',
    airport: 'Sheikh ul-Alam International Airport',
    region: 'India',
    popular: true,
    recommended: false,
    thumbnail: MEDIA.kashmir,
    nearbyAirports: [
      { code: 'SXR', name: 'Sheikh ul-Alam International Airport', distanceKm: 0, primary: true },
    ],
  },
  {
    city: 'Varanasi',
    country: 'India',
    code: 'VNS',
    airport: 'Lal Bahadur Shastri International Airport',
    region: 'India',
    popular: false,
    recommended: false,
    thumbnail: MEDIA.jaipur,
    nearbyAirports: [
      { code: 'VNS', name: 'Lal Bahadur Shastri International Airport', distanceKm: 0, primary: true },
    ],
  },
  {
    city: 'Lucknow',
    country: 'India',
    code: 'LKO',
    airport: 'Chaudhary Charan Singh International Airport',
    region: 'India',
    popular: false,
    recommended: false,
    thumbnail: MEDIA.jaipur,
    nearbyAirports: [
      { code: 'LKO', name: 'Chaudhary Charan Singh International Airport', distanceKm: 0, primary: true },
    ],
  },

  // Popular International Destinations (10)
  {
    city: 'Dubai',
    country: 'United Arab Emirates',
    code: 'DXB',
    airport: 'Dubai International Airport',
    region: 'International',
    popular: true,
    recommended: true,
    thumbnail: MEDIA.mumbai,
    nearbyAirports: [
      { code: 'DXB', name: 'Dubai International Airport', distanceKm: 0, primary: true },
      { code: 'DWC', name: 'Al Maktoum International Airport', distanceKm: 44, primary: false },
    ],
  },
  {
    city: 'Singapore',
    country: 'Singapore',
    code: 'SIN',
    airport: 'Singapore Changi Airport',
    region: 'International',
    popular: true,
    recommended: true,
    thumbnail: MEDIA.mumbai,
    nearbyAirports: [
      { code: 'SIN', name: 'Singapore Changi Airport', distanceKm: 0, primary: true },
    ],
  },
  {
    city: 'Bangkok',
    country: 'Thailand',
    code: 'BKK',
    airport: 'Suvarnabhumi Airport',
    region: 'International',
    popular: true,
    recommended: false,
    thumbnail: MEDIA.goa,
    nearbyAirports: [
      { code: 'BKK', name: 'Suvarnabhumi Airport', distanceKm: 0, primary: true },
      { code: 'DMK', name: 'Don Mueang International Airport', distanceKm: 28, primary: false },
    ],
  },
  {
    city: 'London',
    country: 'United Kingdom',
    code: 'LHR',
    airport: 'Heathrow Airport',
    region: 'International',
    popular: true,
    recommended: true,
    thumbnail: MEDIA.hotelHeritage,
    nearbyAirports: [
      { code: 'LHR', name: 'Heathrow Airport', distanceKm: 0, primary: true },
      { code: 'LGW', name: 'Gatwick Airport', distanceKm: 45, primary: false },
    ],
  },
  {
    city: 'Paris',
    country: 'France',
    code: 'CDG',
    airport: 'Charles de Gaulle Airport',
    region: 'International',
    popular: true,
    recommended: false,
    thumbnail: MEDIA.hotelHeritage,
    nearbyAirports: [
      { code: 'CDG', name: 'Charles de Gaulle Airport', distanceKm: 0, primary: true },
    ],
  },
  {
    city: 'New York',
    country: 'United States',
    code: 'JFK',
    airport: 'John F. Kennedy International Airport',
    region: 'International',
    popular: true,
    recommended: false,
    thumbnail: MEDIA.mumbai,
    nearbyAirports: [
      { code: 'JFK', name: 'John F. Kennedy International Airport', distanceKm: 0, primary: true },
      { code: 'EWR', name: 'Newark Liberty International Airport', distanceKm: 29, primary: false },
    ],
  },
  {
    city: 'Maldives',
    country: 'Maldives',
    code: 'MLE',
    airport: 'Velana International Airport',
    region: 'International',
    popular: true,
    recommended: false,
    thumbnail: MEDIA.heroGoa,
    nearbyAirports: [
      { code: 'MLE', name: 'Velana International Airport', distanceKm: 0, primary: true },
    ],
  },
  {
    city: 'Bali',
    country: 'Indonesia',
    code: 'DPS',
    airport: 'Ngurah Rai International Airport',
    region: 'International',
    popular: true,
    recommended: false,
    thumbnail: MEDIA.kerala,
    nearbyAirports: [
      { code: 'DPS', name: 'Ngurah Rai International Airport', distanceKm: 0, primary: true },
    ],
  },
  {
    city: 'Kuala Lumpur',
    country: 'Malaysia',
    code: 'KUL',
    airport: 'Kuala Lumpur International Airport',
    region: 'International',
    popular: false,
    recommended: false,
    thumbnail: MEDIA.mumbai,
    nearbyAirports: [
      { code: 'KUL', name: 'Kuala Lumpur International Airport', distanceKm: 0, primary: true },
    ],
  },
  {
    city: 'Tokyo',
    country: 'Japan',
    code: 'HND',
    airport: 'Haneda International Airport',
    region: 'International',
    popular: true,
    recommended: false,
    thumbnail: MEDIA.manali,
    nearbyAirports: [
      { code: 'HND', name: 'Haneda International Airport', distanceKm: 0, primary: true },
      { code: 'NRT', name: 'Narita International Airport', distanceKm: 64, primary: false },
    ],
  },
]

export function findCityEntry(query) {
  if (!query) return null
  const q = String(query).trim().toLowerCase()
  return (
    AIRPORT_CITIES.find((c) => c.city.toLowerCase() === q) ||
    AIRPORT_CITIES.find((c) => c.code.toLowerCase() === q) ||
    AIRPORT_CITIES.find(
      (c) =>
        c.city.toLowerCase().includes(q) ||
        c.airport.toLowerCase().includes(q) ||
        c.nearbyAirports.some((n) => n.code.toLowerCase() === q)
    ) ||
    null
  )
}

