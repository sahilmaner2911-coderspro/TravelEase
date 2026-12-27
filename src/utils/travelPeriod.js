/**
 * Classifies a HH:MM departure time into Day or Night travel.
 * - Day: 06:00 – 17:59
 * - Night: 18:00 – 05:59 (evening, red-eye & overnight journeys)
 */
export function getTravelPeriod(hhmm) {
  const hour = Number(String(hhmm || '09:00').split(':')[0])
  if (Number.isNaN(hour)) return 'day'
  return hour >= 6 && hour < 18 ? 'day' : 'night'
}

export function isDayDeparture(hhmm) {
  return getTravelPeriod(hhmm) === 'day'
}

export function isNightDeparture(hhmm) {
  return getTravelPeriod(hhmm) === 'night'
}

