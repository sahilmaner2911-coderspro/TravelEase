import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import {
  Briefcase,
  CalendarClock,
  Heart,
  Award,
  CheckCircle2,
  Circle,
  ArrowRight,
  Users,
  FileText,
  SlidersHorizontal,
  Bell,
  Sparkles,
  Plus,
  X,
} from 'lucide-react'
import { usePreferences } from '../../context/PreferencesContext'
import { ETicketPass } from '../ETicketPass'
import { resolveTripMedia } from '../../utils/tripMedia'
import { formatTimeRangeTo12Hour } from '../../utils/formatTime'

function TripThumb({ src, fallbackSrc, alt }) {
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
      className="h-full w-full object-cover rounded-lg bg-slate-100"
    />
  )
}

export function OverviewSection({
  user,
  profile,
  bookings,
  wishlistCount,
  travellersCount,
  documentsCount,
  unreadNotifications,
  onNavigateTab,
}) {
  const { formatPrice, currency } = usePreferences()
  const [voucherBooking, setVoucherBooking] = useState(null)

  const todayStr = new Date().toISOString().split('T')[0]
  const activeBookings = bookings.filter((b) => b.status !== 'Cancelled')
  const upcomingTrips = activeBookings.filter((b) => !b.date || b.date >= todayStr)
  const completedTrips = activeBookings.filter((b) => b.date && b.date < todayStr)
  const nextTrip = upcomingTrips[0] || null

  const displayName = profile?.displayName || profile?.fullName || user?.name || 'Traveler'

  const completionChecks = [
    { label: 'Account email added', done: Boolean(profile?.email) },
    { label: 'Mobile number added', done: Boolean(profile?.phone) },
    { label: 'Saved at least 1 traveller', done: travellersCount > 0 },
    { label: 'Travel document tracked', done: documentsCount > 0 },
  ]
  const completionPct = Math.round(
    (completionChecks.filter((c) => c.done).length / completionChecks.length) * 100
  )

  const stats = [
    {
      label: 'Total Trips',
      value: String(activeBookings.length),
      sub: `${completedTrips.length} completed`,
      icon: Briefcase,
      iconCls: 'bg-blue-50 text-blue-600',
      tab: 'trips',
    },
    {
      label: 'Upcoming Trips',
      value: String(upcomingTrips.length),
      sub: nextTrip?.date ? `Next: ${nextTrip.date}` : 'No trip scheduled',
      icon: CalendarClock,
      iconCls: 'bg-emerald-50 text-emerald-600',
      tab: 'bookings',
    },
    {
      label: 'Wishlist Items',
      value: String(wishlistCount),
      sub: 'Saved for later',
      icon: Heart,
      iconCls: 'bg-rose-50 text-rose-500',
      tab: 'wishlist',
    },
    {
      label: 'Reward Points',
      value: `${Number(profile?.rewardPoints || 0).toLocaleString('en-IN')} pts`,
      sub: profile?.membershipTier || 'Silver Explorer',
      icon: Award,
      iconCls: 'bg-amber-50 text-amber-600',
      tab: 'rewards',
    },
  ]

  const openAiChatbot = () => {
    window.dispatchEvent(new CustomEvent('te:open-trip-chatbot'))
  }

  return (
    <div className="space-y-6">
      {/* 1. Clean White Welcome & Profile Readiness Card */}
      <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div className="min-w-0">
            <h1 className="font-display text-2xl sm:text-[26px] font-extrabold tracking-tight text-slate-900">
              Welcome back, {displayName}
            </h1>
            <div className="mt-2.5 flex flex-wrap items-center gap-2 text-xs font-semibold">
              <span className="rounded-full border border-slate-200 bg-slate-100 px-3 py-1 text-slate-700">
                {profile?.membershipTier || 'Silver Explorer'} · {currency.code}
              </span>
              <span className={`inline-flex items-center gap-1 rounded-full border px-3 py-1 ${
                profile?.emailVerified
                  ? 'border-emerald-200 bg-emerald-50 text-emerald-700'
                  : 'border-slate-200 bg-slate-50 text-slate-600'
              }`}>
                <CheckCircle2 className="h-3.5 w-3.5" />
                {profile?.emailVerified ? 'Email Verified' : 'Email Pending'}
              </span>
              <span className={`inline-flex items-center gap-1 rounded-full border px-3 py-1 ${
                profile?.phoneVerified
                  ? 'border-blue-200 bg-blue-50 text-blue-700'
                  : 'border-slate-200 bg-slate-50 text-slate-600'
              }`}>
                <CheckCircle2 className="h-3.5 w-3.5" />
                {profile?.phoneVerified ? 'Phone Verified' : 'Phone Pending'}
              </span>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2.5 shrink-0">
            <button
              type="button"
              onClick={() => onNavigateTab('personal')}
              className="rounded-xl border border-slate-300 bg-white px-4 py-2.5 text-xs font-bold text-slate-700 hover:bg-slate-50 transition-colors cursor-pointer"
            >
              Edit Profile
            </button>
            <Link
              to="/flights"
              className="inline-flex items-center gap-1.5 rounded-xl bg-[#F05A28] px-4 py-2.5 text-xs font-bold text-white shadow-xs hover:bg-[#dc4e1f] transition-colors"
            >
              <Plus className="h-3.5 w-3.5 stroke-[2.5]" /> Book a Trip
            </Link>
          </div>
        </div>

        {/* Profile Readiness */}
        <div className="mt-5 border-t border-slate-100 pt-4">
          <div className="flex items-center justify-between text-xs mb-2">
            <span className="font-semibold text-slate-700">
              Profile Readiness ·{' '}
              <span className="font-extrabold text-emerald-600 tabular-nums">{completionPct}% Complete</span>
            </span>
          </div>
          <div className="h-2 w-full rounded-full bg-slate-200 overflow-hidden">
            <div
              className="h-full rounded-full bg-emerald-500 transition-all duration-500"
              style={{ width: `${completionPct}%` }}
            />
          </div>
          <div className="mt-3 flex flex-wrap gap-x-5 gap-y-2 text-xs">
            {completionChecks.map((item) => (
              <span
                key={item.label}
                className={`inline-flex items-center gap-1.5 ${
                  item.done ? 'font-medium text-slate-700' : 'text-slate-500'
                }`}
              >
                {item.done ? (
                  <CheckCircle2 className="h-3.5 w-3.5 text-emerald-500 shrink-0" />
                ) : (
                  <Circle className="h-3.5 w-3.5 text-slate-300 shrink-0" />
                )}
                {item.label}
              </span>
            ))}
          </div>
        </div>
      </div>

      {/* 2. 4-Column Stats Grid */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {stats.map((stat) => {
          const Icon = stat.icon
          return (
            <button
              key={stat.label}
              type="button"
              onClick={() => onNavigateTab(stat.tab)}
              className="text-left rounded-2xl border border-slate-200 bg-white p-5 shadow-xs hover:border-blue-300 hover:shadow-sm transition-all cursor-pointer"
            >
              <span className={`inline-flex h-10 w-10 items-center justify-center rounded-xl ${stat.iconCls}`}>
                <Icon className="h-5 w-5" />
              </span>
              <p className="mt-3 font-display text-xl sm:text-2xl font-extrabold text-slate-900 tabular-nums">
                {stat.value}
              </p>
              <p className="mt-0.5 text-xs font-bold text-slate-700">{stat.label}</p>
              <p className="mt-0.5 text-[11px] text-slate-500 truncate">{stat.sub}</p>
            </button>
          )
        })}
      </div>

      {/* 3. Bottom 2-Column Row */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left: Next Upcoming Trip Card */}
        <div className="lg:col-span-2 rounded-2xl border border-slate-200 bg-white p-5 sm:p-6 shadow-xs flex flex-col">
          <div className="flex items-center justify-between gap-2 mb-4">
            <h2 className="font-display text-base font-extrabold text-slate-900">
              Next Upcoming Trip
            </h2>
            <button
              type="button"
              onClick={() => onNavigateTab('bookings')}
              className="text-xs font-bold text-blue-600 hover:text-blue-700 hover:underline cursor-pointer"
            >
              View all bookings ({bookings.length})
            </button>
          </div>

          {nextTrip ? (
            <div className="flex-1 rounded-xl border border-slate-200 p-4 flex flex-col justify-between gap-4">
              <div className="flex items-center gap-2">
                <span className="rounded-md bg-blue-50 border border-blue-100 px-2.5 py-0.5 text-[10.5px] font-extrabold uppercase tracking-wide text-blue-700">
                  {nextTrip.type}
                </span>
                <span className="font-mono text-xs font-semibold text-slate-500">
                  {nextTrip.id}
                </span>
              </div>

              <div className="flex items-start gap-4">
                <div className="h-16 w-24 shrink-0 overflow-hidden rounded-lg bg-slate-100">
                  {(() => {
                    const tripMedia = resolveTripMedia(nextTrip)
                    return (
                      <TripThumb
                        src={tripMedia.src}
                        fallbackSrc={tripMedia.fallbackSrc}
                        alt={tripMedia.alt}
                      />
                    )
                  })()}
                </div>
                <div className="min-w-0">
                  <h3 className="font-display text-base sm:text-lg font-extrabold text-slate-900 leading-snug">
                    {nextTrip.title}
                  </h3>
                  <p className="mt-1 text-xs text-slate-500 leading-relaxed">
                    {nextTrip.provider} · {nextTrip.date}
                    {nextTrip.time ? ` · ${formatTimeRangeTo12Hour(nextTrip.time)}` : ''}
                  </p>
                </div>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 pt-3.5">
                <div className="flex flex-wrap items-center gap-3">
                  <span className="text-xs font-semibold text-slate-500">
                    Fare:{' '}
                    <strong className="font-display text-base font-extrabold text-slate-900 tabular-nums">
                      {formatPrice(nextTrip.amount, { showApprox: true })}
                    </strong>
                  </span>
                  <span className="inline-flex items-center gap-1 rounded-full border border-emerald-200 bg-emerald-50 px-2.5 py-0.5 text-[11px] font-bold text-emerald-700">
                    <CheckCircle2 className="h-3 w-3" /> Confirmed
                  </span>
                </div>
                <button
                  type="button"
                  onClick={() => setVoucherBooking(nextTrip)}
                  className="rounded-lg border border-slate-300 bg-white px-3.5 py-1.5 text-xs font-bold text-slate-700 hover:border-blue-300 hover:text-blue-700 transition-colors cursor-pointer"
                >
                  View Voucher
                </button>
              </div>
            </div>
          ) : (
            <div className="flex-1 rounded-xl border border-dashed border-slate-200 bg-slate-50 p-6 flex flex-col items-center justify-center text-center">
              <p className="text-sm font-bold text-slate-700">No upcoming trips yet</p>
              <p className="text-xs text-slate-500 mt-1">
                Book a flight, train, bus, or hotel to view your itinerary and voucher here.
              </p>
              <Link
                to="/flights"
                className="mt-3 inline-flex items-center gap-1 text-xs font-bold text-blue-600 hover:underline"
              >
                Explore trips <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </div>
          )}
        </div>

        {/* Right: Quick Shortcuts + TravelEase AI Personal Concierge */}
        <div className="lg:col-span-1 rounded-2xl border border-slate-200 bg-white p-5 sm:p-6 shadow-xs flex flex-col gap-4">
          <h2 className="font-display text-base font-extrabold text-slate-900">
            Quick Shortcuts
          </h2>

          <div className="grid grid-cols-2 gap-2.5">
            <button
              type="button"
              onClick={() => onNavigateTab('travellers')}
              className="flex flex-col items-start gap-2 rounded-xl border border-slate-200 bg-white p-3 text-left text-xs font-bold text-slate-700 hover:border-blue-300 hover:bg-blue-50/40 transition-colors cursor-pointer"
            >
              <Users className="h-4 w-4 text-blue-600" />
              <span>Travellers ({travellersCount})</span>
            </button>
            <button
              type="button"
              onClick={() => onNavigateTab('documents')}
              className="flex flex-col items-start gap-2 rounded-xl border border-slate-200 bg-white p-3 text-left text-xs font-bold text-slate-700 hover:border-blue-300 hover:bg-blue-50/40 transition-colors cursor-pointer"
            >
              <FileText className="h-4 w-4 text-indigo-600" />
              <span>Documents ({documentsCount})</span>
            </button>
            <button
              type="button"
              onClick={() => onNavigateTab('preferences')}
              className="flex flex-col items-start gap-2 rounded-xl border border-slate-200 bg-white p-3 text-left text-xs font-bold text-slate-700 hover:border-blue-300 hover:bg-blue-50/40 transition-colors cursor-pointer"
            >
              <SlidersHorizontal className="h-4 w-4 text-amber-600" />
              <span>Preferences</span>
            </button>
            <button
              type="button"
              onClick={() => onNavigateTab('notifications')}
              className="flex flex-col items-start gap-2 rounded-xl border border-slate-200 bg-white p-3 text-left text-xs font-bold text-slate-700 hover:border-blue-300 hover:bg-blue-50/40 transition-colors cursor-pointer"
            >
              <Bell className="h-4 w-4 text-rose-500" />
              <span>Alerts ({unreadNotifications})</span>
            </button>
          </div>

          {/* Subtle Tinted AI Concierge Box */}
          <div className="mt-auto rounded-xl border border-blue-100 bg-blue-50/60 p-4 space-y-2">
            <div className="flex items-center gap-2">
              <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-blue-100 text-blue-600">
                <Sparkles className="h-4 w-4" />
              </span>
              <h3 className="text-xs font-extrabold text-slate-900">
                TravelEase AI Personal Concierge
              </h3>
            </div>
            <p className="text-[11.5px] leading-relaxed text-slate-600">
              Need help planning or managing your trips?
            </p>
            <button
              type="button"
              onClick={openAiChatbot}
              className="inline-flex items-center gap-1 text-xs font-extrabold text-blue-600 hover:text-blue-700 hover:underline cursor-pointer"
            >
              Ask AI <ArrowRight className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>
      </div>

      {/* Voucher / E-Ticket Modal */}
      {voucherBooking && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-4 backdrop-blur-sm"
          role="dialog"
          aria-modal="true"
          aria-label="Booking voucher"
        >
          <div className="w-full max-w-3xl max-h-[92vh] overflow-y-auto rounded-3xl bg-white p-5 sm:p-6 shadow-2xl border border-slate-200 animate-fade-up">
            <div className="print:hidden flex items-center justify-between border-b border-slate-100 pb-3 mb-4">
              <h3 className="font-display text-lg font-extrabold text-slate-900">
                Booking Voucher &amp; E-Ticket
              </h3>
              <button
                type="button"
                onClick={() => setVoucherBooking(null)}
                aria-label="Close voucher"
                className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-700 cursor-pointer"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            <ETicketPass booking={voucherBooking} onClose={() => setVoucherBooking(null)} />
          </div>
        </div>
      )}
    </div>
  )
}
