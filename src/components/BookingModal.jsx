import { useState } from 'react'
import {
  X,
  Tag,
  ArrowLeft,
  ArrowRight,
  Plane,
  Bus,
  TrainFront,
  Building2,
  Sun,
  Moon,
  Route,
  Calendar,
  CheckCircle2,
  CreditCard,
} from 'lucide-react'
import { useBookings } from '../context/BookingContext'
import { useToast } from './ToastProvider'
import { ETicketPass } from './ETicketPass'
import { PaymentMethodTabs } from './payment/PaymentMethodTabs'
import { getTravelPeriod } from '../utils/travelPeriod'
import { formatTimeTo12Hour } from '../utils/formatTime'

const MODE_LABELS = {
  flights: { label: 'Flight', icon: Plane, badge: 'bg-blue-50 text-blue-700 border-blue-200' },
  bus: { label: 'Bus', icon: Bus, badge: 'bg-orange-50 text-orange-700 border-orange-200' },
  trains: { label: 'Train', icon: TrainFront, badge: 'bg-sky-50 text-sky-700 border-sky-200' },
  hotels: { label: 'Hotel', icon: Building2, badge: 'bg-emerald-50 text-emerald-700 border-emerald-200' },
}

const COUPON_RULES = {
  TEFIRST: (base) => Math.min(1200, Math.round(base * 0.2)),
  TRIPAI20: (base) => Math.min(800, Math.round(base * 0.15)),
  GOABUS15: (base) => Math.round(base * 0.15),
  STAYEASE: (base) => Math.round(base * 0.25),
  RAILZERO: () => 0,
}

export function BookingModal({ item, mode = 'bus', date, checkOutDate: propCheckOut, hotelSelection, passengers = 1, onClose }) {
  const [step, setStep] = useState('details') // details | payment | ticket
  const [travelerName, setTravelerName] = useState('')
  const [email, setEmail] = useState('')
  const [nights, setNights] = useState(hotelSelection?.nights || 1)
  const [coupon, setCoupon] = useState('')
  const [appliedCode, setAppliedCode] = useState('')
  const [discountApplied, setDiscountApplied] = useState(0)
  const [paymentMethod, setPaymentMethod] = useState('upi')
  const [submitting, setSubmitting] = useState(false)
  const [errorMsg, setErrorMsg] = useState('')
  const [confirmed, setConfirmed] = useState(null)

  const { addBooking } = useBookings()
  const { pushToast } = useToast()

  if (!item) return null

  const isHotel = mode === 'hotels'
  const safePax = Math.max(1, Number(passengers) || 1)
  const rooms = isHotel ? Math.max(1, Number(hotelSelection?.rooms) || Math.ceil(safePax / 2)) : 1
  const safeNights = isHotel ? Math.max(1, Number(nights) || 1) : 1
  const unitNightly = isHotel ? Number(hotelSelection?.unitPricePerNight) || item.pricePerNight : item.price
  const baseAmount = isHotel
    ? unitNightly * rooms * safeNights
    : item.price * safePax
  const finalAmount = Math.max(0, baseAmount - discountApplied)

  const modeMeta = MODE_LABELS[mode] || MODE_LABELS.bus
  const ModeIcon = modeMeta.icon
  const checkInDate = date || new Date().toISOString().split('T')[0]
  const checkOutDate = (() => {
    if (isHotel && propCheckOut && safeNights === (hotelSelection?.nights || 1)) return propCheckOut
    const d = new Date(checkInDate)
    if (Number.isNaN(d.getTime())) return checkInDate
    d.setDate(d.getDate() + safeNights)
    return d.toISOString().split('T')[0]
  })()
  const hotelCabinLabel = isHotel
    ? [hotelSelection?.roomTypeLabel, hotelSelection?.mealPlanLabel, `${rooms} Room(s) · ${safeNights} Night(s)`]
        .filter(Boolean)
        .join(' · ')
    : item.cabin
  const period = !isHotel && item.depart ? getTravelPeriod(item.depart) : null

  const applyCoupon = () => {
    const code = coupon.trim().toUpperCase()
    if (!code) return
    if (COUPON_RULES[code]) {
      const savings = COUPON_RULES[code](baseAmount)
      setAppliedCode(code)
      setDiscountApplied(savings)
      pushToast(
        savings > 0
          ? `Coupon ${code} applied — saved ₹${savings.toLocaleString('en-IN')}!`
          : `Coupon ${code} applied — ₹0 convenience fee!`,
        'success'
      )
    } else {
      setAppliedCode('')
      setDiscountApplied(0)
      pushToast('Try TEFIRST, GOABUS15, STAYEASE, RAILZERO, or TRIPAI20.', 'info')
    }
  }

  const handleProceedToPayment = (e) => {
    e.preventDefault()
    if (!travelerName.trim()) {
      setErrorMsg('Please enter lead traveler name.')
      return
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      setErrorMsg('Please enter a valid email address.')
      return
    }
    setErrorMsg('')
    setStep('payment')
  }

  const handleConfirmPayment = async (paymentLabel) => {
    setErrorMsg('')
    setSubmitting(true)
    try {
      const payload = {
        type: modeMeta.label,
        title: isHotel ? item.name : `${item.from} → ${item.to}`,
        from: isHotel ? undefined : item.from,
        fromCode: isHotel ? undefined : item.fromCode || String(item.from || '').slice(0, 3).toUpperCase(),
        to: isHotel ? undefined : item.to,
        toCode: isHotel ? undefined : item.toCode || String(item.to || '').slice(0, 3).toUpperCase(),
        depart: isHotel ? undefined : item.depart,
        arrive: isHotel ? undefined : item.arrive,
        duration: isHotel ? undefined : item.duration,
        distanceLabel: isHotel ? item.distanceLabel : item.distanceLabel,
        cabin: hotelCabinLabel,
        roomType: isHotel ? hotelCabinLabel : undefined,
        paymentMethod: paymentLabel || 'UPI / QR Scanner',
        couponCode: appliedCode || undefined,
        provider: isHotel ? item.area : `${item.provider} · ${item.code}`,
        date: checkInDate,
        checkOutDate: isHotel ? checkOutDate : undefined,
        time: isHotel ? `${safeNights} Night(s) · ${checkInDate} → ${checkOutDate}` : `${item.depart} – ${item.arrive}`,
        passengers: safePax,
        amount: finalAmount,
        image: isHotel ? item.image : undefined,
        travelerName: travelerName.trim(),
        travelerEmail: email.trim(),
      }
      const res = await addBooking(payload)
      setConfirmed(res.data)
      setStep('ticket')
      pushToast(`Booking confirmed: ${res.data.id}`, 'success')
    } catch (err) {
      setErrorMsg(err.message || 'Could not complete booking.')
    } finally {
      setSubmitting(false)
    }
  }

  const modalWidth = step === 'ticket' ? 'max-w-3xl' : step === 'payment' ? 'max-w-2xl' : 'max-w-lg'

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 backdrop-blur-sm p-4"
      role="dialog"
      aria-modal="true"
      aria-label={`${modeMeta.label} booking checkout`}
    >
      <div className={`w-full ${modalWidth} max-h-[92vh] overflow-y-auto rounded-3xl bg-white shadow-2xl border border-slate-200 animate-fade-up`}>
        {/* Header */}
        <div className="print:hidden sticky top-0 z-10 flex items-center justify-between border-b border-slate-100 px-6 py-4 bg-slate-50/95 backdrop-blur-sm">
          <div className="flex flex-wrap items-center gap-2">
            <span className={`inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-[11px] font-extrabold uppercase ${modeMeta.badge}`}>
              <ModeIcon className="h-3 w-3" /> {modeMeta.label}
            </span>
            <h2 className="font-display text-lg font-extrabold text-slate-900">
              {step === 'ticket'
                ? 'Booking Confirmed — E-Ticket'
                : step === 'payment'
                ? 'Select Payment Method'
                : 'Booking Details & Fare'}
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-200 hover:text-slate-700 cursor-pointer"
            aria-label="Close modal"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Step Indicator */}
        {step !== 'ticket' && (
          <div className="print:hidden flex items-center gap-3 px-6 pt-4 text-xs font-bold">
            <span className={`inline-flex items-center gap-1.5 ${step === 'details' ? 'text-blue-700' : 'text-emerald-700'}`}>
              <span className={`flex h-5 w-5 items-center justify-center rounded-full text-[10px] ${step === 'details' ? 'bg-blue-600 text-white' : 'bg-emerald-500 text-white'}`}>
                {step === 'details' ? '1' : '✓'}
              </span>
              Details &amp; Coupon
            </span>
            <span className="h-[2px] w-8 bg-slate-200" />
            <span className={`inline-flex items-center gap-1.5 ${step === 'payment' ? 'text-blue-700' : 'text-slate-400'}`}>
              <span className={`flex h-5 w-5 items-center justify-center rounded-full text-[10px] ${step === 'payment' ? 'bg-blue-600 text-white' : 'bg-slate-100 text-slate-400'}`}>
                2
              </span>
              Payment
            </span>
            <span className="h-[2px] w-8 bg-slate-200" />
            <span className="inline-flex items-center gap-1.5 text-slate-400">
              <span className="flex h-5 w-5 items-center justify-center rounded-full bg-slate-100 text-[10px]">
                3
              </span>
              E-Ticket
            </span>
          </div>
        )}

        {/* Step 1: Traveler Details & Coupon */}
        {step === 'details' && (
          <form onSubmit={handleProceedToPayment} className="p-6 space-y-4">
            {/* Dynamic Summary Card */}
            <div className="rounded-2xl border border-blue-100 bg-blue-50/70 p-4 space-y-2">
              <div className="flex flex-wrap items-start justify-between gap-2">
                <div>
                  <p className="text-sm font-extrabold text-slate-900">
                    {isHotel ? item.name : `${item.from} → ${item.to}`}
                  </p>
                  <p className="text-xs text-slate-600 mt-0.5">
                    {isHotel ? item.area : `${item.provider} · ${item.code}`}
                  </p>
                </div>
                {period && (
                  <span className={`inline-flex items-center gap-1 rounded-full border px-2 py-0.5 text-[10.5px] font-bold ${
                    period === 'day'
                      ? 'border-amber-200 bg-amber-50 text-amber-800'
                      : 'border-indigo-200 bg-indigo-50 text-indigo-800'
                  }`}>
                    {period === 'day' ? <Sun className="h-3 w-3 text-amber-500" /> : <Moon className="h-3 w-3 text-indigo-500" />}
                    {period === 'day' ? 'Day' : 'Night'}
                  </span>
                )}
              </div>

              <div className="flex flex-wrap items-center gap-3 text-[11px] font-semibold text-slate-600">
                <span className="inline-flex items-center gap-1">
                  <Calendar className="h-3.5 w-3.5 text-blue-600" />
                  {isHotel ? `${checkInDate} → ${checkOutDate}` : `${checkInDate} · ${formatTimeTo12Hour(item.depart)} – ${formatTimeTo12Hour(item.arrive)}`}
                </span>
                {!isHotel && item.distanceLabel && (
                  <span className="inline-flex items-center gap-1 text-sky-800">
                    <Route className="h-3.5 w-3.5" /> {item.duration} • {item.distanceLabel}
                  </span>
                )}
                <span>
                  {safePax} {isHotel ? `Guest(s) · ${rooms} Room(s)` : 'Passenger(s)'}
                </span>
              </div>
            </div>

            {/* Lead Traveler */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="text-xs font-bold text-slate-700">Lead Traveler Name</label>
                <input
                  type="text"
                  value={travelerName}
                  onChange={(e) => setTravelerName(e.target.value)}
                  placeholder="Aarav Kulkarni"
                  className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2 text-sm focus:border-blue-500 focus:ring-2 focus:ring-blue-500/15 focus:outline-none"
                />
              </div>
              <div>
                <label className="text-xs font-bold text-slate-700">Confirmation Email</label>
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="aarav@example.com"
                  className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2 text-sm focus:border-blue-500 focus:ring-2 focus:ring-blue-500/15 focus:outline-none"
                />
              </div>
            </div>

            {isHotel && (
              <div className="flex items-center justify-between rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-xs">
                <span className="font-bold text-slate-700">Number of Nights</span>
                <input
                  type="number"
                  min={1}
                  max={30}
                  value={nights}
                  onChange={(e) => setNights(Math.max(1, Math.min(30, Number(e.target.value) || 1)))}
                  className="w-20 rounded-lg border border-slate-300 bg-white px-2.5 py-1 text-center font-bold tabular-nums focus:border-blue-500 focus:outline-none"
                />
              </div>
            )}

            {/* Coupon */}
            <div>
              <label className="text-xs font-bold text-slate-700 flex items-center gap-1">
                <Tag className="h-3.5 w-3.5 text-orange-500" />
                Apply Coupon (optional)
              </label>
              <div className="mt-1 flex gap-2">
                <input
                  type="text"
                  value={coupon}
                  onChange={(e) => setCoupon(e.target.value)}
                  placeholder="TEFIRST, GOABUS15, STAYEASE, RAILZERO, TRIPAI20"
                  className="flex-1 rounded-xl border border-slate-300 px-3 py-2 text-sm uppercase focus:border-blue-500 focus:ring-2 focus:ring-blue-500/15 focus:outline-none"
                />
                <button
                  type="button"
                  onClick={applyCoupon}
                  className="rounded-xl border border-slate-300 bg-slate-50 px-4 py-2 text-xs font-bold text-slate-700 hover:bg-slate-100 cursor-pointer"
                >
                  Apply
                </button>
              </div>
            </div>

            {/* Fare Summary */}
            <div className="rounded-2xl bg-slate-50 border border-slate-200 p-4 text-sm space-y-1">
              <div className="flex justify-between text-slate-600">
                <span>
                  {isHotel
                    ? `₹${unitNightly.toLocaleString('en-IN')} × ${rooms} room(s) × ${safeNights} night(s)`
                    : `Base fare (₹${item.price.toLocaleString('en-IN')} × ${safePax})`}
                </span>
                <span className="tabular-nums">₹{baseAmount.toLocaleString('en-IN')}</span>
              </div>
              {appliedCode && (
                <div className="flex justify-between text-emerald-600 font-semibold">
                  <span>Coupon ({appliedCode})</span>
                  <span className="tabular-nums">
                    {discountApplied > 0 ? `−₹${discountApplied.toLocaleString('en-IN')}` : '₹0 Fee'}
                  </span>
                </div>
              )}
              <div className="flex justify-between border-t border-slate-200 pt-2 font-extrabold text-slate-900">
                <span>Total Payable</span>
                <span className="tabular-nums text-blue-700">₹{finalAmount.toLocaleString('en-IN')}</span>
              </div>
            </div>

            {errorMsg && <p className="text-xs font-semibold text-rose-600">{errorMsg}</p>}

            <button
              type="submit"
              className="w-full inline-flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-orange-500 to-coral-500 py-3 text-sm font-extrabold text-white shadow-md hover:from-orange-600 hover:to-rose-600 cursor-pointer"
            >
              Proceed to Pay ₹{finalAmount.toLocaleString('en-IN')}
              <ArrowRight className="h-4 w-4" />
            </button>
          </form>
        )}

        {/* Step 2: Shared Payment Options (UPI QR / Card / Net Banking) */}
        {step === 'payment' && (
          <div className="p-6 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3 text-xs">
              <div>
                <p className="font-extrabold text-slate-900">
                  {isHotel ? item.name : `${item.from} → ${item.to}`}
                </p>
                <p className="text-slate-500">
                  {travelerName} · {safePax} {isHotel ? 'guest(s)' : 'pax'} · {isHotel ? `${checkInDate} → ${checkOutDate}` : checkInDate}
                </p>
              </div>
              <div className="text-right">
                <p className="text-[10px] font-bold uppercase text-slate-400">Amount</p>
                <p className="font-display text-lg font-extrabold text-blue-700 tabular-nums">
                  ₹{finalAmount.toLocaleString('en-IN')}
                </p>
              </div>
            </div>

            <div className="flex items-center gap-2 text-sm font-extrabold text-slate-900">
              <CreditCard className="h-4 w-4 text-blue-600" />
              Choose How to Pay
            </div>

            <PaymentMethodTabs
              paymentMethod={paymentMethod}
              onMethodChange={setPaymentMethod}
              grandTotal={finalAmount}
              submitting={submitting}
              onConfirm={handleConfirmPayment}
            />

            {errorMsg && <p className="text-xs font-semibold text-rose-600">{errorMsg}</p>}

            <div className="pt-2 border-t border-slate-100">
              <button
                type="button"
                onClick={() => setStep('details')}
                className="inline-flex items-center gap-1.5 rounded-xl border border-slate-300 px-4 py-2 text-xs font-bold text-slate-700 hover:bg-slate-50 cursor-pointer"
              >
                <ArrowLeft className="h-3.5 w-3.5" /> Back to Details
              </button>
            </div>
          </div>
        )}

        {/* Step 3: E-Ticket / Booking Confirmation */}
        {step === 'ticket' && confirmed && (
          <div className="p-5 sm:p-6 space-y-4">
            <div className="text-center print:hidden">
              <div className="mx-auto flex h-11 w-11 items-center justify-center rounded-full bg-emerald-100 text-emerald-600">
                <CheckCircle2 className="h-6 w-6" />
              </div>
              <p className="mt-2 font-display text-xl font-extrabold text-slate-900">
                Payment Successful — Your E-Ticket is Ready!
              </p>
              <p className="text-xs text-slate-500">
                Saved to My Bookings under your TravelEase profile.
              </p>
            </div>
            <ETicketPass booking={confirmed} onClose={onClose} />
          </div>
        )}
      </div>
    </div>
  )
}
