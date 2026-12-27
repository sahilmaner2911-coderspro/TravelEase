import { useEffect, useState } from 'react'
import {
  getCityGradient,
  getCityInitials,
  resolveUniqueCityImageUrl,
} from '../data/cityLandmarks'

/**
 * Displays a unique landmark photograph for every Indian & international city.
 * - Uses entry.imageUrl immediately when provided.
 * - Otherwise resolves a unique Wikimedia Commons landmark photo via Wikipedia REST API (cached in localStorage).
 * - Gracefully swaps to a clean city-initial gradient badge on error (never shows a broken image icon).
 */
export function CityThumbnail({
  city = '',
  country = '',
  state = '',
  code = '',
  imageUrl = '',
  fallbackSrc = '',
  landmarkTitle = '',
  className = 'h-11 w-11 rounded-xl shrink-0',
}) {
  const [src, setSrc] = useState(imageUrl || '')
  const [failed, setFailed] = useState(false)

  useEffect(() => {
    let active = true
    setFailed(false)

    if (imageUrl) {
      setSrc(imageUrl)
      return () => {
        active = false
      }
    }

    setSrc('')
    resolveUniqueCityImageUrl({ city, country, state, landmarkTitle }).then((resolved) => {
      if (active && resolved) {
        setSrc(resolved)
      } else if (active && fallbackSrc) {
        setSrc(fallbackSrc)
      }
    })

    return () => {
      active = false
    }
  }, [city, country, state, imageUrl, fallbackSrc, landmarkTitle])

  if (failed && fallbackSrc && src !== fallbackSrc) {
    return (
      <img
        src={fallbackSrc}
        alt={`${city || country} view`}
        loading="lazy"
        decoding="async"
        className={`object-cover bg-slate-200 ${className}`}
      />
    )
  }

  if (!src || failed) {
    if (fallbackSrc) {
      return (
        <img
          src={fallbackSrc}
          alt={`${city || country} view`}
          loading="lazy"
          decoding="async"
          className={`object-cover bg-slate-200 ${className}`}
        />
      )
    }
    const gradient = getCityGradient(city || country || code)
    const initials = getCityInitials(city || country, code)
    return (
      <div
        className={`flex items-center justify-center bg-gradient-to-br ${gradient} font-display text-xs font-extrabold tracking-wide text-white shadow-inner ${className}`}
        aria-label={city || country}
      >
        {initials}
      </div>
    )
  }

  return (
    <img
      src={src}
      alt={`${city || country} landmark`}
      loading="lazy"
      decoding="async"
      onError={() => setFailed(true)}
      className={`object-cover bg-slate-200 ${className}`}
    />
  )
}

