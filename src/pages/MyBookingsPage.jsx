import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import {
  Briefcase,
  Plane,
  Bus,
  TrainFront,
  Building2,
  Calendar,
  Users,
  Trash2,
  XCircle,
  RefreshCw,
} from 'lucide-react'
import { useBookings } from '../context/BookingContext'
import { useToast } from '../components/ToastProvider'
import { LoadingState, EmptyState, ErrorState } from '../components/StateViews'
import { formatTimeRangeTo12Hour } from '../utils/formatTime'

const TYPE_ICON = {
  Flight: Plane,
  Bus: Bus,
  Train: TrainFront,
  Hotel: Building2,
}

const STATUS_STYLE = {
  'Demo Confirmed': 'bg-emerald-50 text-emerald-700 border-emerald-200',
  'Demo Pending': 'bg-amber-50 text-amber-800 border-amber-200',
  Confirmed: 'bg-emerald-50 text-emerald-700 border-emerald-200',
  Pending: 'bg-amber-50 text-amber-800 border-amber-200',
  Cancelled: 'bg-rose-50 text-rose-700 border-rose-200',
}

const DISPLAY_STATUS = {
  'Demo Confirmed': 'Confirmed',
  'Demo Pending': 'Pending',
  Confirmed: 'Confirmed',
  Pending: 'Pending',
  Cancelled: 'Cancelled',
}

const STATUS_TABS = [
  { id: 'All', label: 'All' },
  { id: 'Demo Confirmed', label: 'Confirmed' },
  { id: 'Demo Pending', label: 'Pending' },
  { id: 'Cancelled', label: 'Cancelled' },
]

export function MyBookingsPage() {
  const { bookings, loading, error, refreshBookings, cancelBooking, removeBooking } =
    useBookings()
  const { pushToast } = useToast()
  const navigate = useNavigate()
  const [statusFilter, setStatusFilter] = useState('All')

  const visible = bookings.filter((b) => {
    if (statusFilter === 'All') return true
    return b.status === statusFilter || DISPLAY_STATUS[b.status] === DISPLAY_STATUS[statusFilter]
  })

  const handleCancel = async (id) => {
    await cancelBooking(id)
    pushToast(`Booking ${id} marked as cancelled.`, 'info')
  }

  const handleRemove = (id) => {
    removeBooking(id)
    pushToast(`Removed ${id} from your bookings.`, 'info')
  }

  return (
    <div className="bg-slate-50 min-h-[80vh]">
      <div className="bg-gradient-to-br from-navy-950 via-navy-900 to-slate-900 text-white py-12">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 flex flex-wrap items-end justify-between gap-4">
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <span className="inline-flex items-center gap-1.5 rounded-full bg-white/10 border border-white/15 px-3 py-1 text-xs font-semibold text-sky-200">
                <Briefcase className="h-3.5 w-3.5" />
                My Trips
              </span>
            </div>
            <h1 className="mt-3 font-display text-3xl sm:text-4xl font-extrabold">
              My Bookings
            </h1>
            <p className="mt-1.5 text-sm text-slate-300">
              View, manage, and cancel your upcoming trips and reservations.
            </p>
          </div>
          <button
            type="button"
            onClick={refreshBookings}
            className="inline-flex items-center gap-2 rounded-xl border border-white/20 bg-white/10 px-4 py-2 text-xs font-bold text-white hover:bg-white/20 cursor-pointer"
          >
            <RefreshCw className="h-3.5 w-3.5" />
            Refresh
          </button>
        </div>
      </div>

      <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
        {/* Status Filter Pills */}
        <div className="mb-6 flex flex-wrap gap-2">
          {STATUS_TABS.map((status) => (
            <button
              key={status.id}
              type="button"
              onClick={() => setStatusFilter(status.id)}
              className={`rounded-xl px-4 py-2 text-xs font-bold border transition-colors cursor-pointer ${
                statusFilter === status.id
                  ? 'bg-blue-600 text-white border-blue-600'
                  : 'bg-white text-slate-600 border-slate-200 hover:bg-slate-100'
              }`}
            >
              {status.label}
            </button>
          ))}
        </div>

        {loading ? (
          <LoadingState message="Loading your bookings..." />
        ) : error ? (
          <ErrorState title="Could not load bookings" message={error} onRetry={refreshBookings} />
        ) : visible.length === 0 ? (
          <EmptyState
            title="No bookings found in this view"
            description="Search a Pune → Goa flight, bus, train, or hotel and confirm a booking to see it listed here."
            actionLabel="Search Flights"
            onAction={() => navigate('/flights')}
          />
        ) : (
          <div className="space-y-4">
            {visible.map((booking) => {
              const Icon = TYPE_ICON[booking.type] || Plane
              return (
                <article
                  key={booking.id}
                  className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm flex flex-col md:flex-row md:items-center justify-between gap-4"
                >
                  <div className="flex items-start gap-4">
                    <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-blue-50 text-blue-600">
                      <Icon className="h-6 w-6" />
                    </span>
                    <div>
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="text-[11px] font-bold uppercase tracking-wider text-slate-500">
                          {booking.type}
                        </span>
                        {booking.flightCategory && (
                          <span
                            className={`rounded-full border px-2 py-0.5 text-[10px] font-extrabold uppercase tracking-wider ${
                              booking.flightCategory === 'INTERNATIONAL'
                                ? 'border-indigo-200 bg-indigo-50 text-indigo-700'
                                : 'border-emerald-200 bg-emerald-50 text-emerald-700'
                            }`}
                          >
                            {booking.flightCategory}
                          </span>
                        )}
                        <span
                          className={`rounded-full border px-2.5 py-0.5 text-[11px] font-bold ${
                            STATUS_STYLE[booking.status] || STATUS_STYLE['Demo Pending']
                          }`}
                        >
                          {DISPLAY_STATUS[booking.status] || booking.status}
                        </span>
                      </div>
                      <h2 className="mt-1 font-display text-xl font-extrabold text-slate-900">
                        {booking.title}
                      </h2>
                      <p className="text-xs text-slate-500">{booking.provider}</p>
                      <div className="mt-2 flex flex-wrap gap-4 text-xs font-medium text-slate-600">
                        <span className="inline-flex items-center gap-1">
                          <Calendar className="h-3.5 w-3.5 text-slate-400" />
                          {booking.date} · {formatTimeRangeTo12Hour(booking.time)}
                        </span>
                        <span className="inline-flex items-center gap-1">
                          <Users className="h-3.5 w-3.5 text-slate-400" />
                          {booking.passengers} Traveler(s)
                        </span>
                        <span className="font-mono text-slate-500">Ref: {booking.id}</span>
                      </div>
                    </div>
                  </div>

                  <div className="flex flex-row md:flex-col items-center md:items-end justify-between gap-3 border-t md:border-t-0 pt-3 md:pt-0 border-slate-100">
                    <p className="font-display text-2xl font-extrabold text-slate-900 tabular-nums">
                      ₹{Number(booking.amount).toLocaleString('en-IN')}
                    </p>
                    <div className="flex items-center gap-2">
                      {booking.status !== 'Cancelled' && (
                        <button
                          type="button"
                          onClick={() => handleCancel(booking.id)}
                          className="inline-flex items-center gap-1 rounded-lg border border-amber-200 bg-amber-50 px-3 py-1.5 text-xs font-bold text-amber-800 hover:bg-amber-100 cursor-pointer"
                        >
                          <XCircle className="h-3.5 w-3.5" />
                          Cancel
                        </button>
                      )}
                      <button
                        type="button"
                        onClick={() => handleRemove(booking.id)}
                        className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs font-bold text-slate-600 hover:bg-rose-50 hover:text-rose-600 hover:border-rose-200 cursor-pointer"
                        title="Remove from list"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                        Remove
                      </button>
                    </div>
                  </div>
                </article>
              )
            })}
          </div>
        )}

        <div className="mt-8 text-center">
          <Link
            to="/flights?from=Pune&to=Goa&passengers=2"
            className="text-sm font-bold text-blue-600 hover:underline"
          >
            + Book another trip (Pune → Goa)
          </Link>
        </div>
      </div>
    </div>
  )
}

