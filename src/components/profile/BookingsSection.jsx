import { useState } from 'react'
import { Link } from 'react-router-dom'
import {
  Briefcase,
  Plane,
  TrainFront,
  Bus,
  Building2,
  Eye,
  Download,
  Calendar,
  Users,
  X,
  XCircle,
} from 'lucide-react'
import { usePreferences } from '../../context/PreferencesContext'
import { LoadingState, EmptyState, ErrorState } from '../StateViews'
import { ProfileSectionHeader } from './ProfileSectionHeader'
import { formatTimeRangeTo12Hour } from '../../utils/formatTime'

const MODE_TABS = ['All', 'Flight', 'Train', 'Bus', 'Hotel']
const TYPE_ICON = { Flight: Plane, Train: TrainFront, Bus, Hotel: Building2 }

const DISPLAY_STATUS = {
  'Demo Confirmed': 'Confirmed',
  'Demo Pending': 'Pending',
  Confirmed: 'Confirmed',
  Pending: 'Pending',
  Cancelled: 'Cancelled',
}

function statusClass(status) {
  if (status === 'Cancelled') return 'bg-rose-50 text-rose-700 border-rose-200'
  if (String(status).includes('Pending')) return 'bg-amber-50 text-amber-800 border-amber-200'
  return 'bg-emerald-50 text-emerald-700 border-emerald-200'
}

function downloadTicket(booking, dataSource) {
  const isDemo = booking.isDemo || booking.isSample || dataSource === 'mock' || String(booking.id).includes('DEMO')
  const lines = [
    '================================================',
    '           TRAVELEASE E-TICKET SUMMARY          ',
    isDemo ? '      *** DEMO RECORD — NOT A REAL TICKET ***   ' : '              CONFIRMED RESERVATION             ',
    '================================================',
    `Booking ID     : ${booking.id}`,
    `Mode           : ${booking.type}`,
    `Route / Stay   : ${booking.title}`,
    `Provider       : ${booking.provider || 'TravelEase Partner'}`,
    `Travel Date    : ${booking.date}`,
    `Schedule       : ${formatTimeRangeTo12Hour(booking.time) || 'N/A'}`,
    `Passengers     : ${booking.passengers || 1}`,
    `Lead Traveler  : ${booking.travelerName || 'N/A'}`,
    `Seats          : ${Array.isArray(booking.seats) && booking.seats.length ? booking.seats.join(', ') : 'Assigned at check-in'}`,
    `Status         : ${DISPLAY_STATUS[booking.status] || booking.status}`,
    `Total Amount   : INR ${Number(booking.amount || 0).toLocaleString('en-IN')}`,
    '================================================',
    isDemo
      ? 'This file is generated for demonstration only. No payment was processed and no real ticket was issued.'
      : 'Thank you for booking with TravelEase.',
  ]
  const blob = new Blob([lines.join('\n')], { type: 'text/plain;charset=utf-8' })
  const url = URL.createObjectURL(blob)
  const link = document.createElement('a')
  link.href = url
  link.download = `TravelEase-Ticket-${booking.id}.txt`
  document.body.appendChild(link)
  link.click()
  link.remove()
  URL.revokeObjectURL(url)
}

export function BookingsSection({ bookings, loading, error, dataSource, onRefresh, onCancel }) {
  const { formatPrice } = usePreferences()
  const [modeFilter, setModeFilter] = useState('All')
  const [selected, setSelected] = useState(null)

  const filtered = bookings.filter((b) => modeFilter === 'All' || b.type === modeFilter)

  return (
    <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm space-y-5">
      <ProfileSectionHeader
        icon={Briefcase}
        title="My Bookings"
        subtitle="Flights, trains, buses, and hotels tied to your account."
        dataSource={dataSource}
        actions={
          <Link
            to="/flights"
            className="rounded-xl bg-blue-600 px-3.5 py-2 text-xs font-bold text-white hover:bg-blue-700"
          >
            + New Booking
          </Link>
        }
      />

      {/* Mode Tabs */}
      <div className="flex flex-wrap gap-2">
        {MODE_TABS.map((tab) => {
          const count = tab === 'All' ? bookings.length : bookings.filter((b) => b.type === tab).length
          return (
            <button
              key={tab}
              type="button"
              onClick={() => setModeFilter(tab)}
              className={`rounded-xl px-3.5 py-2 text-xs font-bold border transition-colors cursor-pointer ${
                modeFilter === tab
                  ? 'bg-blue-600 text-white border-blue-600'
                  : 'bg-slate-50 text-slate-600 border-slate-200 hover:bg-slate-100'
              }`}
            >
              {tab === 'All' ? 'All' : `${tab}s`} ({count})
            </button>
          )
        })}
      </div>

      {loading ? (
        <LoadingState message="Loading your bookings..." />
      ) : error ? (
        <ErrorState title="Could not load bookings" message={error} onRetry={onRefresh} />
      ) : filtered.length === 0 ? (
        <EmptyState
          title={`No ${modeFilter === 'All' ? '' : modeFilter.toLowerCase() + ' '}bookings found`}
          description="Book a flight, train, bus, or hotel to see ticket details and downloads here."
          actionLabel="Search Flights"
          onAction={() => (window.location.href = '/flights')}
        />
      ) : (
        <div className="space-y-3">
          {filtered.map((booking) => {
            const Icon = TYPE_ICON[booking.type] || Plane
            return (
              <div
                key={booking.id}
                className="rounded-2xl border border-slate-200 p-4 hover:border-blue-200 hover:shadow-sm transition-all flex flex-col md:flex-row md:items-center justify-between gap-4"
              >
                <div className="flex items-start gap-3.5">
                  <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-blue-50 text-blue-600">
                    <Icon className="h-5 w-5" />
                  </span>
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="font-mono text-[11px] font-bold text-slate-500">{booking.id}</span>
                      <span className={`rounded-full border px-2.5 py-0.5 text-[10.5px] font-bold ${statusClass(booking.status)}`}>
                        {DISPLAY_STATUS[booking.status] || booking.status}
                      </span>
                    </div>
                    <h3 className="mt-1 font-display text-base sm:text-lg font-extrabold text-slate-900">
                      {booking.title}
                    </h3>
                    <p className="text-xs text-slate-500">{booking.provider}</p>
                    <div className="mt-1.5 flex flex-wrap gap-3 text-xs text-slate-600">
                      <span className="inline-flex items-center gap-1">
                        <Calendar className="h-3.5 w-3.5 text-slate-400" /> {booking.date} {booking.time ? `· ${formatTimeRangeTo12Hour(booking.time)}` : ''}
                      </span>
                      <span className="inline-flex items-center gap-1">
                        <Users className="h-3.5 w-3.5 text-slate-400" /> {booking.passengers || 1} Traveller(s)
                      </span>
                    </div>
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-2 md:flex-col md:items-end border-t md:border-t-0 pt-3 md:pt-0 border-slate-100">
                  <p className="font-display text-xl font-extrabold text-slate-900 tabular-nums mr-auto md:mr-0">
                    {formatPrice(booking.amount, { showApprox: true })}
                  </p>
                  <div className="flex flex-wrap gap-1.5">
                    <button
                      type="button"
                      onClick={() => setSelected(booking)}
                      className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-bold text-slate-700 hover:bg-slate-50 cursor-pointer"
                    >
                      <Eye className="h-3.5 w-3.5" /> Details
                    </button>
                    <button
                      type="button"
                      onClick={() => downloadTicket(booking, dataSource)}
                      className="inline-flex items-center gap-1 rounded-lg border border-blue-200 bg-blue-50 px-2.5 py-1.5 text-xs font-bold text-blue-700 hover:bg-blue-100 cursor-pointer"
                    >
                      <Download className="h-3.5 w-3.5" /> Ticket
                    </button>
                    {booking.status !== 'Cancelled' && (
                      <button
                        type="button"
                        onClick={() => onCancel(booking.id)}
                        className="inline-flex items-center gap-1 rounded-lg border border-rose-200 bg-rose-50 px-2.5 py-1.5 text-xs font-bold text-rose-700 hover:bg-rose-100 cursor-pointer"
                      >
                        <XCircle className="h-3.5 w-3.5" /> Cancel
                      </button>
                    )}
                  </div>
                </div>
              </div>
            )
          })}
        </div>
      )}

      {/* Details Modal */}
      {selected && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-4 backdrop-blur-sm">
          <div className="w-full max-w-lg rounded-3xl bg-white p-6 shadow-2xl space-y-4">
            <div className="flex items-start justify-between gap-2 border-b border-slate-100 pb-3">
              <div>
                <p className="font-mono text-xs text-slate-500">{selected.id}</p>
                <h3 className="font-display text-xl font-extrabold text-slate-900">{selected.title}</h3>
              </div>
              <button
                type="button"
                onClick={() => setSelected(null)}
                className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 cursor-pointer"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            <div className="grid grid-cols-2 gap-3 text-xs">
              <div className="rounded-xl bg-slate-50 p-3">
                <span className="text-slate-500">Mode</span>
                <p className="font-bold text-slate-900 mt-0.5">{selected.type}</p>
              </div>
              <div className="rounded-xl bg-slate-50 p-3">
                <span className="text-slate-500">Status</span>
                <p className="font-bold text-slate-900 mt-0.5">{DISPLAY_STATUS[selected.status] || selected.status}</p>
              </div>
              <div className="rounded-xl bg-slate-50 p-3">
                <span className="text-slate-500">Travel Date</span>
                <p className="font-bold text-slate-900 mt-0.5">{selected.date}</p>
              </div>
              <div className="rounded-xl bg-slate-50 p-3">
                <span className="text-slate-500">Time</span>
                <p className="font-bold text-slate-900 mt-0.5">{formatTimeRangeTo12Hour(selected.time) || 'Standard'}</p>
              </div>
              <div className="rounded-xl bg-slate-50 p-3 col-span-2">
                <span className="text-slate-500">Provider</span>
                <p className="font-bold text-slate-900 mt-0.5">{selected.provider}</p>
              </div>
              <div className="rounded-xl bg-slate-50 p-3">
                <span className="text-slate-500">Travellers</span>
                <p className="font-bold text-slate-900 mt-0.5">{selected.passengers || 1}</p>
              </div>
              <div className="rounded-xl bg-slate-50 p-3">
                <span className="text-slate-500">Amount</span>
                <p className="font-bold text-blue-700 mt-0.5 tabular-nums">{formatPrice(selected.amount, { showApprox: true })}</p>
              </div>
            </div>
            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => downloadTicket(selected, dataSource)}
                className="inline-flex items-center gap-1.5 rounded-xl bg-blue-600 px-4 py-2 text-xs font-bold text-white hover:bg-blue-700 cursor-pointer"
              >
                <Download className="h-3.5 w-3.5" /> Download Ticket
              </button>
              <button
                type="button"
                onClick={() => setSelected(null)}
                className="rounded-xl border border-slate-300 px-4 py-2 text-xs font-bold text-slate-700 hover:bg-slate-50 cursor-pointer"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

