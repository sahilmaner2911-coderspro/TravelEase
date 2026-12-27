let loadPromise = null

/**
 * Loads the official Google Maps JavaScript API once with English labels.
 * Key is read strictly from VITE_GOOGLE_MAPS_API_KEY in .env (never hardcoded).
 */
export function loadGoogleMapsApi(apiKey) {
  if (!apiKey || !apiKey.trim()) {
    return Promise.reject(new Error('Missing VITE_GOOGLE_MAPS_API_KEY'))
  }

  if (typeof window !== 'undefined' && window.google?.maps) {
    return Promise.resolve(window.google.maps)
  }

  if (loadPromise) return loadPromise

  loadPromise = new Promise((resolve, reject) => {
    const existing = document.querySelector('script[data-travelease-gmaps="true"]')
    if (existing) {
      existing.addEventListener('load', () => {
        if (window.google?.maps) resolve(window.google.maps)
        else reject(new Error('Google Maps API failed to initialize.'))
      })
      existing.addEventListener('error', () => {
        loadPromise = null
        reject(new Error('Failed to load Google Maps script.'))
      })
      return
    }

    const script = document.createElement('script')
    script.src = `https://maps.googleapis.com/maps/api/js?key=${encodeURIComponent(
      apiKey.trim()
    )}&language=en&region=IN&v=weekly`
    script.async = true
    script.defer = true
    script.dataset.traveleaseGmaps = 'true'

    script.onload = () => {
      if (window.google?.maps) {
        resolve(window.google.maps)
      } else {
        loadPromise = null
        reject(new Error('Google Maps API loaded but window.google.maps is unavailable.'))
      }
    }

    script.onerror = () => {
      loadPromise = null
      reject(new Error('Unable to load Google Maps JavaScript API. Check network or API key restrictions.'))
    }

    document.head.appendChild(script)
  })

  return loadPromise
}

