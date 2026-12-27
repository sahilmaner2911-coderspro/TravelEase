const EARTH_RADIUS_KM = 6371

/**
 * Calculates the exact great-circle distance in kilometers (km)
 * between two lat/lng points using the Haversine formula.
 */
export function calculateDistanceKm(lat1, lng1, lat2, lng2) {
  const aLat = Number(lat1)
  const aLng = Number(lng1)
  const bLat = Number(lat2)
  const bLng = Number(lng2)
  if (
    Number.isNaN(aLat) ||
    Number.isNaN(aLng) ||
    Number.isNaN(bLat) ||
    Number.isNaN(bLng)
  ) {
    return null
  }

  const dLat = ((bLat - aLat) * Math.PI) / 180
  const dLng = ((bLng - aLng) * Math.PI) / 180
  const radLat1 = (aLat * Math.PI) / 180
  const radLat2 = (bLat * Math.PI) / 180

  const h =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(radLat1) * Math.cos(radLat2) * Math.sin(dLng / 2) ** 2

  const km = EARTH_RADIUS_KM * 2 * Math.atan2(Math.sqrt(h), Math.sqrt(1 - h))
  return Math.round(km)
}

/**
 * Formats a distance in km using Indian number formatting (e.g. "1,148 km", "14,200 km").
 */
export function formatDistanceKm(km) {
  if (km == null || Number.isNaN(Number(km))) return ''
  return `${Math.round(Number(km)).toLocaleString('en-IN')} km`
}

export const LAND_TRAVEL_MULTIPLIERS = {
  flights: 1,
  trains: 1.25,
  bus: 1.3,
}

/**
 * Estimates flight duration in minutes using ~800 km/h cruising speed
 * plus a 30-minute takeoff/landing buffer.
 */
export function estimateFlightDurationMins(distanceKm) {
  if (distanceKm == null || Number.isNaN(Number(distanceKm))) return 120
  return Math.max(45, Math.round((Number(distanceKm) / 800) * 60) + 30)
}

/**
 * Estimates train travel duration (~60 km/h standard, ~75 km/h express/Shatabdi/Vande Bharat).
 */
export function estimateTrainDurationMins(railDistanceKm, isExpress = false) {
  if (railDistanceKm == null || Number.isNaN(Number(railDistanceKm))) return 360
  const speed = isExpress ? 75 : 60
  return Math.max(60, Math.round((Number(railDistanceKm) / speed) * 60))
}

/**
 * Estimates bus travel duration (~48 km/h average accounting for highway stops & traffic).
 */
export function estimateBusDurationMins(roadDistanceKm) {
  if (roadDistanceKm == null || Number.isNaN(Number(roadDistanceKm))) return 360
  return Math.max(60, Math.round((Number(roadDistanceKm) / 48) * 60))
}

export function formatDurationLabel(mins) {
  const total = Math.max(0, Math.round(Number(mins) || 0))
  const h = Math.floor(total / 60)
  const m = total % 60
  return m === 0 ? `${h}h` : `${h}h ${m}m`
}

/**
 * Calculates mode-aware distance (exact air km for flights, ~1.25x for trains, ~1.30x for buses)
 * and estimated travel duration from origin/destination coordinates.
 */
export function calculateRouteDistance(fromCoords, toCoords, mode = 'flights', options = {}) {
  const airKm = calculateDistanceKm(
    fromCoords?.lat,
    fromCoords?.lng,
    toCoords?.lat,
    toCoords?.lng
  )
  if (airKm == null) return null

  const mult = LAND_TRAVEL_MULTIPLIERS[mode] ?? 1
  const distanceKm = Math.round(airKm * mult)
  const isApprox = mode === 'trains' || mode === 'bus'
  const distanceLabel = `${isApprox ? '~' : ''}${formatDistanceKm(distanceKm)}`

  let durationMins
  if (mode === 'trains') {
    durationMins = estimateTrainDurationMins(distanceKm, Boolean(options.isExpress))
  } else if (mode === 'bus') {
    durationMins = estimateBusDurationMins(distanceKm)
  } else {
    durationMins = estimateFlightDurationMins(distanceKm)
  }

  return {
    airKm,
    distanceKm,
    distanceLabel,
    durationMins,
    durationLabel: formatDurationLabel(durationMins),
    isApprox,
  }
}

