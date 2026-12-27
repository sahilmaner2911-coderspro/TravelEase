const MODE_CODES = {
  flight: 'FLT',
  flights: 'FLT',
  train: 'TRN',
  trains: 'TRN',
  bus: 'BUS',
  buses: 'BUS',
  hotel: 'HTL',
  hotels: 'HTL',
}

const CHARS = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'

/**
 * Generates a unique TravelEase Booking ID / PNR:
 * e.g., TE-FLT-2026-84K92, TE-TRN-2026-Q7M2X, TE-BUS-2026-39R5P, TE-HTL-2026-H6W4N
 */
export function generateBookingId(modeOrType = 'Flight') {
  const key = String(modeOrType || 'flight').trim().toLowerCase()
  const code = MODE_CODES[key] || 'FLT'
  const year = new Date().getFullYear()
  let suffix = ''
  for (let i = 0; i < 5; i += 1) {
    suffix += CHARS.charAt(Math.floor(Math.random() * CHARS.length))
  }
  return `TE-${code}-${year}-${suffix}`
}

export function getModeLabel(modeOrType = 'Flight') {
  const code = MODE_CODES[String(modeOrType || '').trim().toLowerCase()] || 'FLT'
  if (code === 'TRN') return 'TRAIN'
  if (code === 'BUS') return 'BUS'
  if (code === 'HTL') return 'HOTEL'
  return 'FLIGHT'
}

