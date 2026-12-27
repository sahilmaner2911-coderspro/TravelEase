import { MEDIA } from '../assets/media'
import { getMapLocation } from './mapDestinations'
import { calculateDistanceKm, formatDistanceKm } from '../utils/distance'

export const ROOM_TYPES = [
  { id: 'standard', label: 'Standard', surcharge: 0, desc: 'Cozy queen/twin room · City view' },
  { id: 'deluxe', label: 'Deluxe', surcharge: 1200, desc: 'Spacious balcony · Rain shower' },
  { id: 'suite', label: 'Suite', surcharge: 2800, desc: 'Living lounge · Panoramic view' },
]

export const MEAL_PLANS = [
  { id: 'room-only', label: 'Room Only', surcharge: 0, desc: 'Stay without meals' },
  { id: 'breakfast', label: 'Breakfast Included', surcharge: 550, desc: 'Daily buffet breakfast' },
  { id: 'half-board', label: 'Breakfast + Dinner', surcharge: 1150, desc: 'Daily breakfast & dinner' },
]

export const PROPERTY_TYPES = ['Hotel', 'Resort', 'Villa', 'Hostel', 'Homestay']

export const HOTEL_AMENITIES = [
  'Free Wi-Fi',
  'Free Breakfast',
  'Swimming Pool',
  'Parking',
  'AC',
  'Free Cancellation',
]

export function calculateNights(checkIn, checkOut) {
  if (!checkIn || !checkOut) return 1
  const d1 = new Date(checkIn)
  const d2 = new Date(checkOut)
  if (Number.isNaN(d1.getTime()) || Number.isNaN(d2.getTime())) return 1
  const diff = Math.round((d2 - d1) / (1000 * 60 * 60 * 24))
  return Math.max(1, diff)
}

export function getHotelNightlyPrice(hotel, roomTypeId = 'standard', mealPlanId = 'room-only') {
  const room = ROOM_TYPES.find((r) => r.id === roomTypeId) || ROOM_TYPES[0]
  const meal = MEAL_PLANS.find((m) => m.id === mealPlanId) || MEAL_PLANS[0]
  return Math.max(500, (Number(hotel?.pricePerNight) || 2500) + room.surcharge + meal.surcharge)
}

const TEMPLATES = [
  {
    key: 'grand',
    namePrefix: 'Grand Aurelia',
    suffix: 'Residency',
    propertyType: 'Hotel',
    stars: 5,
    rating: 4.8,
    reviews: 842,
    basePrice: 6450,
    originalPrice: 8200,
    tag: 'Luxury Pick',
    areaLabel: 'Central Business District',
    offsetLat: 0.032,
    offsetLng: 0.028,
    cancellationPolicy: 'Free cancellation up to 48 hours before check-in.',
    amenities: ['Free Wi-Fi', 'Free Breakfast', 'Swimming Pool', 'Parking', 'AC', 'Free Cancellation'],
    image: MEDIA.hotelHeritage,
    gallery: [MEDIA.hotelHeritage, MEDIA.mumbai, MEDIA.hotelMountain, MEDIA.goa],
  },
  {
    key: 'resort',
    namePrefix: 'Solstice Palms',
    suffix: 'Resort & Spa',
    propertyType: 'Resort',
    stars: 5,
    rating: 4.9,
    reviews: 615,
    basePrice: 7850,
    originalPrice: 9900,
    tag: 'Top Rated Resort',
    areaLabel: 'Scenic Promenade',
    offsetLat: -0.055,
    offsetLng: 0.044,
    cancellationPolicy: 'Free cancellation up to 72 hours before check-in.',
    amenities: ['Free Wi-Fi', 'Free Breakfast', 'Swimming Pool', 'Parking', 'AC', 'Free Cancellation'],
    image: MEDIA.hotelBeach,
    gallery: [MEDIA.hotelBeach, MEDIA.goa, MEDIA.kerala, MEDIA.hotelHeritage],
  },
  {
    key: 'villa',
    namePrefix: 'Serene Courtyard',
    suffix: 'Private Villas',
    propertyType: 'Villa',
    stars: 4,
    rating: 4.7,
    reviews: 312,
    basePrice: 5490,
    originalPrice: 6900,
    tag: 'Private Retreat',
    areaLabel: 'Heritage Quarter',
    offsetLat: 0.064,
    offsetLng: -0.038,
    cancellationPolicy: 'Free cancellation up to 24 hours before check-in.',
    amenities: ['Free Wi-Fi', 'Swimming Pool', 'Parking', 'AC', 'Free Cancellation'],
    image: MEDIA.kerala,
    gallery: [MEDIA.kerala, MEDIA.hotelMountain, MEDIA.hotelHeritage, MEDIA.kashmir],
  },
  {
    key: 'boutique',
    namePrefix: 'Horizon Loft',
    suffix: 'Boutique Hotel',
    propertyType: 'Hotel',
    stars: 4,
    rating: 4.5,
    reviews: 528,
    basePrice: 4150,
    originalPrice: 5300,
    tag: 'Great Value',
    areaLabel: 'Downtown Avenue',
    offsetLat: 0.018,
    offsetLng: -0.021,
    cancellationPolicy: 'Free cancellation up to 24 hours before check-in.',
    amenities: ['Free Wi-Fi', 'Free Breakfast', 'AC', 'Parking', 'Free Cancellation'],
    image: MEDIA.mumbai,
    gallery: [MEDIA.mumbai, MEDIA.jaipur, MEDIA.hotelHeritage, MEDIA.hotelMountain],
  },
  {
    key: 'homestay',
    namePrefix: 'Verandah Tales',
    suffix: 'Homestay',
    propertyType: 'Homestay',
    stars: 3,
    rating: 4.6,
    reviews: 214,
    basePrice: 2890,
    originalPrice: 3650,
    tag: 'Warm Local Stay',
    areaLabel: 'Old Town Lane',
    offsetLat: -0.026,
    offsetLng: -0.031,
    cancellationPolicy: 'Free cancellation up to 24 hours before check-in.',
    amenities: ['Free Wi-Fi', 'Free Breakfast', 'Parking', 'AC'],
    image: MEDIA.hotelMountain,
    gallery: [MEDIA.hotelMountain, MEDIA.manali, MEDIA.kashmir, MEDIA.kerala],
  },
  {
    key: 'express',
    namePrefix: 'Urban Nest',
    suffix: 'Express Hotel',
    propertyType: 'Hotel',
    stars: 3,
    rating: 4.1,
    reviews: 465,
    basePrice: 2390,
    originalPrice: 3100,
    tag: 'Smart Business Stay',
    areaLabel: 'Transit District',
    offsetLat: 0.012,
    offsetLng: 0.014,
    cancellationPolicy: 'Free cancellation up to 12 hours before check-in.',
    amenities: ['Free Wi-Fi', 'AC', 'Parking'],
    image: MEDIA.jaipur,
    gallery: [MEDIA.jaipur, MEDIA.mumbai, MEDIA.hotelHeritage, MEDIA.goa],
  },
  {
    key: 'hostel',
    namePrefix: 'Wanderer Basecamp',
    suffix: 'Hostel',
    propertyType: 'Hostel',
    stars: 3,
    rating: 4.3,
    reviews: 731,
    basePrice: 1290,
    originalPrice: 1750,
    tag: 'Backpacker Favorite',
    areaLabel: 'Arts & Café District',
    offsetLat: -0.041,
    offsetLng: 0.019,
    cancellationPolicy: 'Non-refundable saver rate or free change up to 24h.',
    amenities: ['Free Wi-Fi', 'AC'],
    image: MEDIA.manali,
    gallery: [MEDIA.manali, MEDIA.goa, MEDIA.mumbai, MEDIA.jaipur],
  },
]

const CURATED_OVERRIDES = {
  goa: [
    {
      name: 'Maréa Palms Beach Resort',
      area: 'Calangute Coast, North Goa',
      address: 'Baga–Calangute Beach Road, North Goa 403516',
      image: MEDIA.hotelBeach,
      pricePerNight: 4850,
      originalPrice: 6400,
    },
  ],
  jaipur: [
    {
      name: 'Kesar Courtyard Haveli',
      area: 'Civil Lines, Pink City',
      address: '14 Heritage Marg, Civil Lines, Jaipur 302006',
      image: MEDIA.hotelHeritage,
      pricePerNight: 5290,
      originalPrice: 6900,
    },
  ],
  manali: [
    {
      name: 'Deodar Crest Alpine Lodge',
      area: 'Vashisht Valley, Old Manali',
      address: 'Circuit House Road, Old Manali 175131',
      image: MEDIA.hotelMountain,
      pricePerNight: 4290,
      originalPrice: 5600,
    },
  ],
  kerala: [
    {
      name: 'Vembanad Whisper Villas',
      area: 'Kumarakom Backwaters',
      address: 'Lake View Jetty Road, Kumarakom, Kerala 686563',
      image: MEDIA.kerala,
      pricePerNight: 6150,
      originalPrice: 7800,
    },
  ],
}

/**
 * Generates realistic, richly filtered stays for any Indian or international city
 * with Haversine distance from the nearest airport/city center.
 */
export function generateHotelsForCity(cityInput = 'Goa') {
  const cleanCity = (cityInput || 'Goa').trim()
  const key = cleanCity.toLowerCase()
  const cityMeta = getMapLocation(cleanCity) || getMapLocation('Goa')
  const baseLat = cityMeta?.lat ?? 15.3808
  const baseLng = cityMeta?.lng ?? 73.8314
  const airportCode = cityMeta?.code || cleanCity.slice(0, 3).toUpperCase()
  const country = cityMeta?.country || 'India'
  const slug = key.replace(/[^a-z0-9]+/g, '-')

  return TEMPLATES.map((tpl, idx) => {
    const override = CURATED_OVERRIDES[key]?.[idx] || {}
    const hLat = baseLat + tpl.offsetLat
    const hLng = baseLng + tpl.offsetLng
    const distKm = calculateDistanceKm(baseLat, baseLng, hLat, hLng) ?? (idx * 2 + 3)
    const displayDist = Math.max(1, distKm)

    return {
      id: `htl-${slug}-${tpl.key}`,
      name: override.name || `${tpl.namePrefix} ${cleanCity} ${tpl.suffix}`,
      city: cleanCity,
      country,
      area: override.area || `${tpl.areaLabel}, ${cleanCity}`,
      address: override.address || `${10 + idx * 7} ${tpl.areaLabel}, ${cleanCity}, ${country}`,
      propertyType: tpl.propertyType,
      stars: tpl.stars,
      rating: tpl.rating,
      reviews: tpl.reviews,
      pricePerNight: override.pricePerNight || tpl.basePrice,
      originalPrice: override.originalPrice || tpl.originalPrice,
      tag: tpl.tag,
      checkInTime: '12:00 PM',
      checkOutTime: '11:00 AM',
      cancellationPolicy: tpl.cancellationPolicy,
      amenities: tpl.amenities,
      image: override.image || tpl.image,
      gallery: tpl.gallery,
      lat: hLat,
      lng: hLng,
      airportCode,
      distanceFromAirportKm: displayDist,
      distanceLabel: `${formatDistanceKm(displayDist)} from ${airportCode}`,
    }
  })
}

