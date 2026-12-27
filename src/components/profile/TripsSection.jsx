import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { Compass, Calendar, ChevronDown, ChevronUp, MapPin, ArrowRight } from 'lucide-react'
import { EmptyState } from '../StateViews'
import { ProfileSectionHeader } from './ProfileSectionHeader'
import { resolveTripMedia } from '../../utils/tripMedia'
import { formatTimeRangeTo12Hour } from '../../utils/formatTime'

function TripCardImage({ src, fallbackSrc, alt }) {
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
        if (fallbackSrc && imgSrc !== fallbackSrc) {
          setImgSrc(fallbackSrc)
        }
      }}
      className="h-full w-full object-cover bg-slate-100"
    />
  )
}

function getDaysUntil(dateStr) {
  if (!dateStr) return null
  const target = new Date(dateStr)
  if (Number.isNaN(target.getTime())) return null
  const diff = Math.ceil((target - new Date()) / (1000 * 60 * 60 * 24))
  return diff
}

export function TripsSection({ bookings, dataSource }) {
  const [tab, setTab] = useState('upcoming')
  const [expandedId, setExpandedId] = useState(null)
  const todayStr = new Date().toISOString().split('T')[0]

  const upcoming = bookings.filter((b) => b.status !== 'Cancelled' && (!b.date || b.date >= todayStr))
  const completed = bookings.filter((b) => b.status !== 'Cancelled' && b.date && b.date < todayStr)
  const cancelled = bookings.filter((b) => b.status === 'Cancelled')

  const list = tab === 'upcoming' ? upcoming : tab === 'completed' ? completed : cancelled

  return (
    <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm space-y-5">
      <ProfileSectionHeader
        icon={Compass}
        title="My Trips"
        subtitle="Track upcoming departures, past memories, and cancelled itineraries."
        dataSource={dataSource}
      />

      <div className="flex flex-wrap gap-2">
        {[
          { id: 'upcoming', label: `Upcoming (${upcoming.length})` },
          { id: 'completed', label: `Completed (${completed.length})` },
          { id: 'cancelled', label: `Cancelled (${cancelled.length})` },
        ].map((t) => (
          <button
            key={t.id}
            type="button"
            onClick={() => setTab(t.id)}
            className={`rounded-xl px-4 py-2 text-xs font-bold border transition-colors cursor-pointer ${
              tab === t.id
                ? 'bg-blue-600 text-white border-blue-600'
                : 'bg-slate-50 text-slate-600 border-slate-200 hover:bg-slate-100'
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      {list.length === 0 ? (
        <EmptyState
          title={`No ${tab} trips`}
          description={
            tab === 'upcoming'
              ? 'Ready for your next escape? Explore destinations or use the AI Trip Planner.'
              : `You don't have any ${tab} trips recorded yet.`
          }
          actionLabel="Explore Destinations"
          onAction={() => (window.location.href = '/explore')}
        />
      ) : (
        <div className="space-y-4">
          {(() => {
            const usedImages = new Set()
            return list.map((trip) => {
              const media = resolveTripMedia(trip, usedImages)
              const city = media.city
              const daysUntil = getDaysUntil(trip.date)
              const isOpen = expandedId === trip.id
              return (
                <div key={trip.id} className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
                  <div className="flex flex-col sm:flex-row">
                    <div className="aspect-video sm:aspect-auto sm:w-56 sm:h-40 shrink-0 bg-slate-100 relative overflow-hidden">
                      <TripCardImage
                        src={media.src}
                        fallbackSrc={media.fallbackSrc}
                        alt={media.alt}
                      />
                    {tab === 'upcoming' && daysUntil != null && daysUntil >= 0 && (
                      <span className="absolute top-2.5 left-2.5 rounded-full bg-slate-950/75 px-2.5 py-0.5 text-[10px] font-bold text-white backdrop-blur-sm">
                        {daysUntil === 0 ? 'Today' : `In ${daysUntil}d`}
                      </span>
                    )}
                  </div>
                  <div className="flex-1 p-5 flex flex-col justify-between gap-3">
                    <div>
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="rounded-full bg-blue-50 text-blue-700 px-2.5 py-0.5 text-[10.5px] font-bold uppercase">
                          {trip.type}
                        </span>
                        <span className="font-mono text-[11px] text-slate-500">{trip.id}</span>
                      </div>
                      <h3 className="mt-1.5 font-display text-lg font-extrabold text-slate-900">{trip.title}</h3>
                      <p className="mt-1 flex flex-wrap items-center gap-3 text-xs text-slate-600">
                        <span className="inline-flex items-center gap-1">
                          <Calendar className="h-3.5 w-3.5 text-slate-400" /> {trip.date}
                        </span>
                        <span className="inline-flex items-center gap-1">
                          <MapPin className="h-3.5 w-3.5 text-slate-400" /> {city}
                        </span>
                      </p>
                    </div>
                    <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-slate-100">
                      <button
                        type="button"
                        onClick={() => setExpandedId(isOpen ? null : trip.id)}
                        className="inline-flex items-center gap-1 text-xs font-bold text-blue-600 hover:underline cursor-pointer"
                      >
                        {isOpen ? 'Hide Itinerary' : 'View Itinerary'}
                        {isOpen ? <ChevronUp className="h-3.5 w-3.5" /> : <ChevronDown className="h-3.5 w-3.5" />}
                      </button>
                      <Link
                        to={`/ai-planner?destination=${encodeURIComponent(city.toLowerCase())}`}
                        className="inline-flex items-center gap-1 text-xs font-bold text-slate-700 hover:text-blue-600"
                      >
                        Plan {city} activities <ArrowRight className="h-3.5 w-3.5" />
                      </Link>
                    </div>
                  </div>
                </div>
                {isOpen && (
                  <div className="border-t border-slate-100 bg-slate-50 px-5 py-4 grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
                    <div>
                      <p className="font-bold text-slate-700">Departure / Check-in</p>
                      <p className="text-slate-600 mt-0.5">{trip.date} · {formatTimeRangeTo12Hour(trip.time) || 'Standard timing'}</p>
                    </div>
                    <div>
                      <p className="font-bold text-slate-700">Carrier / Property</p>
                      <p className="text-slate-600 mt-0.5">{trip.provider || 'TravelEase Partner'}</p>
                    </div>
                    <div>
                      <p className="font-bold text-slate-700">Travellers &amp; Seats</p>
                      <p className="text-slate-600 mt-0.5">
                        {trip.passengers || 1} passenger(s)
                        {Array.isArray(trip.seats) && trip.seats.length ? ` · Seats ${trip.seats.join(', ')}` : ''}
                      </p>
                    </div>
                  </div>
                )}
              </div>
              )
            })
          })()}
        </div>
      )}
    </div>
  )
}
