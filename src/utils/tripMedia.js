import { DESTINATION_IMAGES, getDestinationImage } from '../data/destinationImages'
import { CITY_LANDMARK_TITLES } from '../data/cityLandmarks'

const KNOWN_CITY_KEYS = [
  ...Object.keys(DESTINATION_IMAGES),
  ...Object.keys(CITY_LANDMARK_TITLES),
].sort((a, b) => b.length - a.length)

function matchKnownCity(text = '') {
  const lower = String(text || '').toLowerCase()
  if (!lower) return null
  for (const key of KNOWN_CITY_KEYS) {
    if (key.length < 3) continue
    const idx = lower.indexOf(key.toLowerCase())
    if (idx !== -1) {
      const before = idx === 0 ? ' ' : lower[idx - 1]
      const after = idx + key.length >= lower.length ? ' ' : lower[idx + key.length]
      if (!/[a-z]/.test(before) && !/[a-z]/.test(after)) {
        return key
      }
    }
  }
  return null
}

/**
 * Extracts the destination city and resolves a unique landmark image for any
 * Flight, Train, Bus, or Hotel booking without repeating images across trips.
 */
export function resolveTripMedia(trip = {}, usedSet = null) {
  const title = String(trip.title || '')
  const provider = String(trip.provider || '')

  let city = ''
  if (trip.to) {
    city = String(trip.to).replace(/\(.*?\)/g, '').trim()
  } else if (title.includes('→')) {
    city = title.split('→')[1]?.replace(/\(.*?\)/g, '').trim() || ''
  }

  if (!city) {
    city = matchKnownCity(provider) || matchKnownCity(title) || ''
  }

  if (!city && provider.includes(',')) {
    const parts = provider.split(',').map((s) => s.trim()).filter(Boolean)
    city = parts[parts.length - 1] || ''
  }

  if (!city) {
    city = title.replace(/\(.*?\)/g, '').trim() || 'Goa'
  }

  const destImg = getDestinationImage(city, trip.id || title, usedSet)

  return {
    city: city.replace(/\b\w/g, (c) => c.toUpperCase()),
    src: destImg.src,
    fallbackSrc: destImg.fallbackSrc,
    alt: destImg.alt,
    cityKey: destImg.cityKey,
  }
}
