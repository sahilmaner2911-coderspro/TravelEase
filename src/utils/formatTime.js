/**
 * Formats a single 24-hour time string (e.g. "14:30", "00:15", "22:45", "09:05")
 * into clear 12-hour AM/PM format (e.g. "2:30 PM", "12:15 AM", "10:45 PM", "9:05 AM").
 * - Already formatted strings containing AM/PM are returned cleanly unchanged.
 * - Handles 00:00 -> "12:00 AM" and 12:00 -> "12:00 PM".
 */
export function formatTimeTo12Hour(timeStr) {
  if (timeStr == null) return ''
  const clean = String(timeStr).trim()
  if (!clean) return ''

  // Already contains AM or PM — normalize spacing & casing without duplicating
  const existingAmPm = clean.match(/^(\d{1,2}):(\d{2})\s*(AM|PM)$/i)
  if (existingAmPm) {
    const h = Number(existingAmPm[1])
    const m = existingAmPm[2]
    const period = existingAmPm[3].toUpperCase()
    return `${h}:${m} ${period}`
  }
  if (/\b(AM|PM)\b/i.test(clean)) {
    return clean
  }

  const match = clean.match(/^(\d{1,2}):(\d{2})(?::\d{2})?$/)
  if (!match) return clean

  let hours = Number(match[1])
  const mins = match[2]
  if (Number.isNaN(hours) || hours < 0 || hours > 23) return clean

  const period = hours >= 12 ? 'PM' : 'AM'
  hours = hours % 12
  if (hours === 0) hours = 12
  return `${hours}:${mins} ${period}`
}

/**
 * Formats a time range like "09:15 – 15:45" or "21:45 - 06:30" into
 * "9:15 AM – 3:45 PM". Leaves hotel date/night strings intact.
 */
export function formatTimeRangeTo12Hour(rangeStr) {
  if (rangeStr == null) return ''
  const clean = String(rangeStr).trim()
  if (!clean) return ''

  // Replace standalone 24-hour HH:MM tokens only when string does not look like YYYY-MM-DD
  if (/\d{4}-\d{2}-\d{2}/.test(clean)) return clean
  if (!/\d{1,2}:\d{2}/.test(clean)) return clean

  return clean.replace(/\b([01]?\d|2[0-3]):([0-5]\d)(?:\s*(AM|PM))?\b/gi, (full, hh, mm, existing) => {
    if (existing) {
      return `${Number(hh)}:${mm} ${existing.toUpperCase()}`
    }
    return formatTimeTo12Hour(`${hh}:${mm}`)
  })
}

