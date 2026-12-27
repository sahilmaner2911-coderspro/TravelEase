import { useEffect, useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import {
  Compass,
  Search,
  Star,
  Heart,
  CalendarDays,
  ArrowRight,
  Sparkles,
  ChevronDown,
  ChevronUp,
} from 'lucide-react'
import {
  EXPLORE_DESTINATIONS,
  EXPLORE_VIBES,
  VIBE_BADGE_STYLES,
} from '../data/exploreDestinations'
import { getDestinationImage } from '../data/destinationImages'
import { usePreferences } from '../context/PreferencesContext'
import { useWishlist } from '../context/WishlistContext'
import { useToast } from '../components/ToastProvider'
import { EmptyState } from '../components/StateViews'

const INITIAL_VISIBLE = 12

function ExploreCardImage({ src, fallbackSrc, alt }) {
  const [imgSrc, setImgSrc] = useState(src)
  useEffect(() => {
    setImgSrc(src)
  }, [src])
  return (
    <img
      src={imgSrc}
      alt={alt}
      loading="lazy"
      decoding="async"
      onError={() => {
        if (fallbackSrc && imgSrc !== fallbackSrc) setImgSrc(fallbackSrc)
      }}
      className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105 bg-slate-200"
    />
  )
}

export function ExplorePage() {
  const [activeVibe, setActiveVibe] = useState('All Vibes')
  const [query, setQuery] = useState('')
  const [showAll, setShowAll] = useState(false)
  const { formatPrice } = usePreferences()
  const { isWishlisted, toggleWishlist } = useWishlist()
  const { pushToast } = useToast()

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase()
    return EXPLORE_DESTINATIONS.filter((dest) => {
      const vibeMatch = activeVibe === 'All Vibes' || dest.vibe === activeVibe
      const textMatch =
        !q ||
        dest.name.toLowerCase().includes(q) ||
        dest.state.toLowerCase().includes(q) ||
        dest.vibe.toLowerCase().includes(q) ||
        dest.highlight.toLowerCase().includes(q) ||
        (dest.keywords || '').toLowerCase().includes(q)
      return vibeMatch && textMatch
    })
  }, [activeVibe, query])

  // Show all immediately when filtering by a specific vibe or searching; otherwise start at 12 cards
  const isFiltering = activeVibe !== 'All Vibes' || query.trim().length > 0
  const visibleList = showAll || isFiltering ? filtered : filtered.slice(0, INITIAL_VISIBLE)
  const hasMore = !isFiltering && filtered.length > INITIAL_VISIBLE

  const buildSearchUrl = (dest) => {
    if (dest.defaultMode === 'hotels') {
      return `/hotels?to=${encodeURIComponent(dest.searchCity)}&passengers=2`
    }
    const from = dest.searchCity.toLowerCase() === 'pune' ? 'Mumbai' : 'Pune'
    return `/${dest.defaultMode || 'flights'}?from=${encodeURIComponent(from)}&to=${encodeURIComponent(dest.searchCity)}&passengers=2`
  }

  return (
    <div className="bg-slate-50 min-h-[85vh]">
      {/* Header Banner */}
      <div className="bg-gradient-to-br from-navy-950 via-blue-950 to-slate-900 text-white py-12 sm:py-14">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-white/10 border border-white/15 px-3 py-1 text-xs font-semibold text-sky-200">
            <Compass className="h-3.5 w-3.5" />
            Curated Discovery · {EXPLORE_DESTINATIONS.length} Destinations
          </span>
          <h1 className="mt-3 font-display text-3xl sm:text-5xl font-extrabold tracking-tight">
            Explore India by vibe
          </h1>
          <p className="mt-2 max-w-2xl text-sm sm:text-base text-slate-300">
            Discover beaches, snow-capped mountains, royal forts, sacred ghats, serene backwaters, and vibrant cities — every destination with its own iconic landmark.
          </p>

          {/* Search Input */}
          <div className="mt-6 max-w-lg relative">
            <Search className="absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-300" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder='Search city, state, or vibe (e.g., "Kerala", "snow", "beach")...'
              className="w-full rounded-xl border border-white/20 bg-white/10 py-3 pl-10 pr-4 text-sm text-white placeholder:text-slate-300 backdrop-blur-md focus:border-sky-300 focus:bg-white/15 focus:outline-none"
            />
          </div>

          {/* Clickable Vibe Filter Tabs */}
          <div className="mt-5 flex flex-wrap gap-2">
            {EXPLORE_VIBES.map((vibe) => {
              const count =
                vibe === 'All Vibes'
                  ? EXPLORE_DESTINATIONS.length
                  : EXPLORE_DESTINATIONS.filter((d) => d.vibe === vibe).length
              const active = activeVibe === vibe
              return (
                <button
                  key={vibe}
                  type="button"
                  onClick={() => {
                    setActiveVibe(vibe)
                    setShowAll(false)
                  }}
                  className={`inline-flex items-center gap-1.5 rounded-xl px-3.5 py-2 text-xs font-bold transition-all cursor-pointer ${
                    active
                      ? 'bg-white text-slate-900 shadow-sm'
                      : 'bg-white/10 text-slate-200 border border-white/10 hover:bg-white/20'
                  }`}
                >
                  <span>{vibe}</span>
                  <span
                    className={`rounded-full px-1.5 py-0.5 text-[10px] tabular-nums ${
                      active ? 'bg-slate-100 text-slate-700' : 'bg-white/15 text-sky-100'
                    }`}
                  >
                    {count}
                  </span>
                </button>
              )
            })}
          </div>
        </div>
      </div>

      {/* Results Grid */}
      <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8 space-y-8">
        <div className="flex flex-wrap items-center justify-between gap-2 text-xs font-semibold text-slate-600">
          <span>
            Showing <strong className="text-slate-900">{visibleList.length}</strong> of{' '}
            <strong className="text-slate-900">{filtered.length}</strong> destination
            {filtered.length === 1 ? '' : 's'}
            {activeVibe !== 'All Vibes' ? ` in ${activeVibe}` : ''}
          </span>
          {(activeVibe !== 'All Vibes' || query.trim()) && (
            <button
              type="button"
              onClick={() => {
                setActiveVibe('All Vibes')
                setQuery('')
              }}
              className="text-blue-600 hover:underline cursor-pointer"
            >
              Reset filters
            </button>
          )}
        </div>

        {filtered.length === 0 ? (
          <EmptyState
            title="No destinations match your search"
            description="Try searching another city, state, or vibe such as Goa, snow, temple, or Kerala."
            actionLabel="Show All Destinations"
            onAction={() => {
              setQuery('')
              setActiveVibe('All Vibes')
            }}
          />
        ) : (
          <>
            <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
              {(() => {
                const usedSet = new Set()
                return visibleList.map((dest) => {
                  const img = getDestinationImage(dest.imageKey || dest.name, dest.id, usedSet)
                  const saved = isWishlisted(`dest-${dest.id}`)
                  const searchUrl = buildSearchUrl(dest)
                  const badgeCls = VIBE_BADGE_STYLES[dest.vibe] || 'bg-blue-600/90 text-white'

                  return (
                    <article
                      key={dest.id}
                      className="group flex flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-xs hover:shadow-lg hover:-translate-y-0.5 transition-all duration-300"
                    >
                      {/* Landscape Photo */}
                      <div className="relative h-44 w-full overflow-hidden bg-slate-200">
                        <ExploreCardImage
                          src={img.src}
                          fallbackSrc={img.fallbackSrc}
                          alt={img.alt}
                        />
                        <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-slate-950/60 via-transparent to-transparent" />

                        {/* Vibe Badge */}
                        <span
                          className={`absolute top-2.5 left-2.5 rounded-full px-2.5 py-0.5 text-[10px] font-bold backdrop-blur-xs shadow-xs ${badgeCls}`}
                        >
                          {dest.vibe.split('&')[0].split(',')[0].trim()}
                        </span>

                        {/* Rating & Wishlist */}
                        <div className="absolute top-2.5 right-2.5 flex items-center gap-1.5">
                          <span className="inline-flex items-center gap-0.5 rounded-full bg-white/95 px-2 py-0.5 text-[10.5px] font-bold text-slate-900 shadow-xs">
                            <Star className="h-3 w-3 fill-amber-400 text-amber-400" />
                            {dest.rating}
                          </span>
                          <button
                            type="button"
                            onClick={() => {
                              const added = toggleWishlist({
                                id: `dest-${dest.id}`,
                                type: 'destination',
                                title: dest.name,
                                subtitle: `${dest.state} · ${dest.vibe}`,
                                priceInr: dest.startingPrice,
                                image: img.src,
                                link: searchUrl,
                              })
                              pushToast(
                                added ? `Saved ${dest.name} to wishlist.` : `Removed ${dest.name} from wishlist.`,
                                'info'
                              )
                            }}
                            aria-label={saved ? `Remove ${dest.name} from wishlist` : `Save ${dest.name} to wishlist`}
                            className="flex h-6.5 w-6.5 items-center justify-center rounded-full bg-white/95 shadow-xs hover:scale-110 transition-transform cursor-pointer"
                          >
                            <Heart className={`h-3.5 w-3.5 ${saved ? 'fill-rose-500 text-rose-500' : 'text-slate-600'}`} />
                          </button>
                        </div>

                        {/* Place & State overlay */}
                        <div className="absolute bottom-2.5 left-3 right-3 text-white">
                          <h2 className="font-display text-lg font-extrabold leading-tight truncate">
                            {dest.name}
                          </h2>
                          <p className="text-[11px] font-semibold text-sky-100 truncate">
                            {dest.state}
                          </p>
                        </div>
                      </div>

                      {/* Body */}
                      <div className="flex flex-1 flex-col p-4">
                        <p className="text-xs leading-relaxed text-slate-600 line-clamp-1">
                          {dest.highlight}
                        </p>

                        <p className="mt-2 inline-flex items-center gap-1 text-[11px] font-medium text-slate-500">
                          <CalendarDays className="h-3 w-3 text-blue-600 shrink-0" />
                          Best time: <strong className="text-slate-700">{dest.bestTime}</strong>
                        </p>

                        <div className="mt-auto pt-3.5 flex items-end justify-between gap-2 border-t border-slate-100">
                          <div>
                            <p className="text-[10px] font-semibold uppercase tracking-wider text-slate-400">
                              From
                            </p>
                            <p className="font-display text-base font-extrabold text-slate-900 tabular-nums leading-none">
                              {formatPrice(dest.startingPrice, { showApprox: true })}
                            </p>
                          </div>

                          <div className="flex items-center gap-1.5">
                            <button
                              type="button"
                              onClick={() => window.dispatchEvent(new CustomEvent('te:open-trip-chatbot'))}
                              title={`Plan ${dest.name} with AI`}
                              aria-label={`Plan ${dest.name} with AI`}
                              className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-indigo-200 bg-indigo-50 text-indigo-600 hover:bg-indigo-100 transition-colors cursor-pointer"
                            >
                              <Sparkles className="h-3.5 w-3.5" />
                            </button>
                            <Link
                              to={searchUrl}
                              className="inline-flex items-center gap-1 rounded-lg bg-blue-600 px-3 py-1.5 text-[11.5px] font-bold text-white hover:bg-blue-700 transition-colors"
                            >
                              Explore
                              <ArrowRight className="h-3 w-3" />
                            </Link>
                          </div>
                        </div>
                      </div>
                    </article>
                  )
                })
              })()}
            </div>

            {/* Show More / View All Toggle */}
            {hasMore && (
              <div className="flex justify-center pt-2">
                <button
                  type="button"
                  onClick={() => setShowAll((v) => !v)}
                  className="inline-flex items-center gap-2 rounded-xl border border-slate-300 bg-white px-6 py-3 text-sm font-bold text-slate-800 shadow-xs hover:border-blue-400 hover:text-blue-700 transition-all cursor-pointer"
                >
                  {showAll ? (
                    <>
                      Show Less <ChevronUp className="h-4 w-4" />
                    </>
                  ) : (
                    <>
                      View All {filtered.length} Places <ChevronDown className="h-4 w-4" />
                    </>
                  )}
                </button>
              </div>
            )}
          </>
        )}
      </div>
    </div>
  )
}
