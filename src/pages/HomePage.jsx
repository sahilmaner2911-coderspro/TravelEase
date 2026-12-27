import { useState } from 'react'
import { Link } from 'react-router-dom'
import {
  ShieldCheck,
  Sparkles,
  Tag,
  Clock,
  ArrowRight,
  Compass,
  Building2,
  Plane,
} from 'lucide-react'
import {
  POPULAR_DESTINATIONS,
  DEALS_AND_COUPONS,
  FEATURED_HOTELS,
} from '../data/mockData'
import { HeroAirplaneScene } from '../components/HeroAirplaneScene'
import { SearchWidget } from '../components/SearchWidget'
import { DestinationCard } from '../components/DestinationCard'
import { DealsStrip } from '../components/DealsStrip'
import { FeaturedHotels } from '../components/FeaturedHotels'
import { TripPlannerPreview } from '../components/TripPlannerPreview'
import { BookingModal } from '../components/BookingModal'

const TRUST_ITEMS = [
  {
    icon: ShieldCheck,
    title: 'Instant Confirmation',
    desc: 'Smooth and reliable booking experience.',
  },
  {
    icon: Sparkles,
    title: 'AI Trip Planner',
    desc: 'Multi-day itineraries tailored to your pace.',
  },
  {
    icon: Tag,
    title: 'Exclusive Coupons',
    desc: 'Copy-ready savings across flights, bus & stays.',
  },
  {
    icon: Clock,
    title: '24/7 Trip Support',
    desc: 'Manage bookings, wishlists & preferences easily.',
  },
]

export function HomePage() {
  const [selectedHotel, setSelectedHotel] = useState(null)

  return (
    <div className="bg-slate-50">
      {/* Hero Section — Cinematic Aviation Sky & Flying Airliner */}
      <section className="relative overflow-x-clip">
        <HeroAirplaneScene />

        <div className="relative z-10 mx-auto max-w-7xl px-4 pt-16 pb-8 sm:px-6 sm:pt-20 lg:px-8 lg:pt-24">
          <div className="max-w-2xl text-white">
            <div className="inline-flex flex-wrap items-center gap-2">
              <span className="inline-flex items-center gap-1.5 rounded-full bg-white/15 backdrop-blur-md border border-white/25 px-3.5 py-1 text-xs font-semibold text-sky-100 shadow-sm">
                <Plane className="h-3.5 w-3.5 text-amber-300" />
                India &amp; Worldwide Travel with TravelEase
              </span>
            </div>

            <h1 className="mt-5 font-display text-4xl sm:text-5xl lg:text-6xl font-extrabold tracking-tight leading-[1.06] drop-shadow-[0_4px_18px_rgba(6,20,52,0.45)]">
              Your Journey{' '}
              <span className="bg-gradient-to-r from-sky-200 via-white to-amber-200 bg-clip-text text-transparent">
                Begins Here.
              </span>
            </h1>

            <p className="mt-4 max-w-xl text-base sm:text-lg text-sky-50/95 leading-relaxed drop-shadow-[0_2px_10px_rgba(6,20,52,0.35)]">
              Explore the world. Discover new destinations. Travel without limits.
            </p>

            {/* Primary Hero CTAs */}
            <div className="mt-6 flex flex-wrap items-center gap-3">
              <Link
                to="/explore"
                className="inline-flex items-center gap-2 rounded-xl bg-white px-5 py-3 text-sm font-extrabold text-navy-950 shadow-lg shadow-slate-950/20 hover:bg-sky-50 transition-all"
              >
                <Compass className="h-4 w-4 text-blue-600" />
                Explore Destinations
              </Link>
              <Link
                to="/flights"
                className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-orange-500 to-coral-500 px-5 py-3 text-sm font-extrabold text-white shadow-lg shadow-orange-600/30 hover:from-orange-600 hover:to-rose-600 transition-all"
              >
                <Plane className="h-4 w-4" />
                Book Your Flight
              </Link>
            </div>
          </div>

          {/* Unified Search Widget */}
          <div className="mt-8 sm:mt-10">
            <SearchWidget
              initialMode="flights"
              initialFrom="Pune"
              initialTo="Goa"
              initialPassengers={2}
            />
          </div>

          {/* Highlights Row */}
          <div className="mt-8 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
            {TRUST_ITEMS.map((item) => {
              const Icon = item.icon
              return (
                <div
                  key={item.title}
                  className="flex items-start gap-3 rounded-2xl border border-slate-200/80 bg-white p-4 shadow-sm"
                >
                  <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-blue-50 text-blue-600">
                    <Icon className="h-5 w-5" />
                  </span>
                  <div>
                    <h3 className="text-sm font-bold text-slate-900">{item.title}</h3>
                    <p className="mt-0.5 text-xs text-slate-500 leading-snug">{item.desc}</p>
                  </div>
                </div>
              )
            })}
          </div>
        </div>
      </section>

      {/* Deals & Coupons Strip */}
      <section className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="mb-5 flex flex-wrap items-end justify-between gap-3">
          <div>
            <span className="text-xs font-bold uppercase tracking-widest text-orange-600">
              Exclusive Offers
            </span>
            <h2 className="mt-1 font-display text-2xl sm:text-3xl font-extrabold text-slate-900">
              Deals &amp; coupons to save
            </h2>
          </div>
          <Link
            to="/offers"
            className="inline-flex items-center gap-1.5 text-sm font-bold text-blue-600 hover:text-blue-700"
          >
            View all offers
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>

        <DealsStrip deals={DEALS_AND_COUPONS} />
      </section>

      {/* Popular Indian Destinations */}
      <section className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="mb-6 flex flex-wrap items-end justify-between gap-3">
          <div>
            <span className="inline-flex items-center gap-1 text-xs font-bold uppercase tracking-widest text-blue-600">
              <Compass className="h-3.5 w-3.5" />
              Top Indian Getaways
            </span>
            <h2 className="mt-1 font-display text-2xl sm:text-3xl font-extrabold text-slate-900">
              Popular destinations across India
            </h2>
            <p className="mt-1 text-sm text-slate-500">
              Handpicked escapes with direct flights, trains, buses, and stays.
            </p>
          </div>
          <Link
            to="/explore"
            className="inline-flex items-center gap-1.5 rounded-xl border border-slate-300 bg-white px-4 py-2 text-sm font-bold text-slate-800 hover:border-blue-300 hover:text-blue-700 transition-colors"
          >
            Explore all
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>

        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {POPULAR_DESTINATIONS.map((dest) => (
            <DestinationCard key={dest.id} destination={dest} />
          ))}
        </div>
      </section>

      {/* Multi-day AI Trip Planner Preview */}
      <section className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <TripPlannerPreview />
      </section>

      {/* Featured Hotels */}
      <section className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8 pb-16">
        <div className="mb-6 flex flex-wrap items-end justify-between gap-3">
          <div>
            <span className="inline-flex items-center gap-1 text-xs font-bold uppercase tracking-widest text-emerald-700">
              <Building2 className="h-3.5 w-3.5" />
              Handpicked Stays
            </span>
            <h2 className="mt-1 font-display text-2xl sm:text-3xl font-extrabold text-slate-900">
              Featured boutique hotels
            </h2>
          </div>
          <Link
            to="/hotels"
            className="inline-flex items-center gap-1.5 text-sm font-bold text-blue-600 hover:text-blue-700"
          >
            Browse all hotels
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>

        <FeaturedHotels
          hotels={FEATURED_HOTELS}
          onSelectHotel={(hotel) => setSelectedHotel(hotel)}
        />
      </section>

      {selectedHotel && (
        <BookingModal
          item={selectedHotel}
          mode="hotels"
          passengers={2}
          onClose={() => setSelectedHotel(null)}
        />
      )}
    </div>
  )
}
