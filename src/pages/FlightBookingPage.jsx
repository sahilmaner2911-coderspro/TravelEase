import { useState } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import {
  CheckCircle2,
  ArrowLeft,
  ArrowRight,
  Plane,
  Users,
  Armchair,
  Luggage,
  CreditCard,
  ShieldAlert,
  Loader2,
} from 'lucide-react'
import { useBookings } from '../context/BookingContext'
import { usePreferences } from '../context/PreferencesContext'
import { useToast } from '../components/ToastProvider'
import { PaymentMethodTabs } from '../components/payment/PaymentMethodTabs'
import { ETicketPass } from '../components/ETicketPass'
import { formatTimeTo12Hour } from '../utils/formatTime'

const STEPS = [
  'Flight Summary',
  'Passengers',
  'Contact Info',
  'Fare Summary',
  'Seat Selection',
  'Add-ons',
  'Payment',
  'Confirmation',
]

const SEAT_ROWS = [1, 2, 3, 4, 5, 6]
const SEAT_COLS = ['A', 'B', 'C', 'D', 'E', 'F']
const OCCUPIED = new Set(['1B', '2D', '3C', '4F', '5A'])

const ADD_ONS = [
  { id: 'bag-10', label: '+10 kg Extra Check-in Baggage', priceInr: 1200 },
  { id: 'meal', label: 'Hot Gourmet In-flight Meal', priceInr: 450 },
  { id: 'priority', label: 'Priority Boarding & Fast Track', priceInr: 650 },
  { id: 'shield', label: 'Travel Protection Plan', priceInr: 399 },
]

export function FlightBookingPage() {
  const { state } = useLocation()
  const navigate = useNavigate()
  const { addBooking } = useBookings()
  const { formatPrice, currency } = usePreferences()
  const { pushToast } = useToast()

  const flight = state?.flight
  const passengerCount = Math.max(1, Number(state?.passengers || 1))
  const studentApplied = Boolean(state?.studentFare && flight?.studentEligible && flight?.studentPrice)

  const [step, setStep] = useState(0)
  const [passengers, setPassengers] = useState(
    Array.from({ length: passengerCount }, () => ({
      firstName: '',
      lastName: '',
      gender: 'Prefer not to say',
      type: 'Adult',
      nationality: flight?.fromCountry || 'India',
      passportNumber: '',
      passportExpiry: '',
    }))
  )
  const [contact, setContact] = useState({ email: '', phone: '' })
  const [selectedSeats, setSelectedSeats] = useState([])
  const [selectedAddOns, setSelectedAddOns] = useState([])
  const [paymentMethod, setPaymentMethod] = useState('upi')
  const [submitting, setSubmitting] = useState(false)
  const [validationError, setValidationError] = useState('')
  const [confirmation, setConfirmation] = useState(null)

  if (!flight) {
    return (
      <div className="mx-auto max-w-2xl px-4 py-20 text-center">
        <Plane className="mx-auto h-12 w-12 text-blue-600" />
        <h1 className="mt-4 font-display text-2xl font-extrabold text-slate-900">
          No flight selected
        </h1>
        <p className="mt-2 text-sm text-slate-500">
          Please search and select a flight to begin the booking flow.
        </p>
        <Link
          to="/flights"
          className="mt-6 inline-flex items-center gap-2 rounded-xl bg-blue-600 px-5 py-2.5 text-sm font-bold text-white hover:bg-blue-700"
        >
          Go to Flight Search
        </Link>
      </div>
    )
  }

  const unitFare = studentApplied ? flight.studentPrice : flight.price
  const baseFare = unitFare * passengerCount
  const taxes = Math.round(baseFare * 0.12)
  const seatFee = flight.freeSeatSelection ? 0 : selectedSeats.length * 250
  const addOnTotal = selectedAddOns.reduce((sum, id) => {
    const item = ADD_ONS.find((a) => a.id === id)
    return sum + (item ? item.priceInr : 0)
  }, 0)
  const grandTotal = baseFare + taxes + seatFee + addOnTotal

  const toggleSeat = (code) => {
    if (OCCUPIED.has(code)) return
    setSelectedSeats((prev) => {
      if (prev.includes(code)) return prev.filter((s) => s !== code)
      if (prev.length >= passengerCount) return [...prev.slice(1), code]
      return [...prev, code]
    })
  }

  const toggleAddOn = (id) => {
    setSelectedAddOns((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]
    )
  }

  const nextStep = () => {
    setValidationError('')
    if (step === 1) {
      const missing = passengers.find((p) => !p.firstName.trim() || !p.lastName.trim())
      if (missing) {
        setValidationError('Please enter first and last name for every passenger.')
        return
      }
      if (flight.isInternational) {
        const missingDoc = passengers.find(
          (p) => !p.passportNumber.trim() || !p.passportExpiry.trim() || !p.nationality.trim()
        )
        if (missingDoc) {
          setValidationError('International flights require nationality, passport number, and expiry date for each passenger.')
          return
        }
      }
    }
    if (step === 2) {
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(contact.email.trim())) {
        setValidationError('Please enter a valid contact email address.')
        return
      }
      if (!/^\d{10}$/.test(contact.phone.replace(/\s+/g, ''))) {
        setValidationError('Please enter a valid 10-digit mobile number.')
        return
      }
    }
    setStep((s) => Math.min(STEPS.length - 1, s + 1))
  }

  const handleConfirm = async (selectedMethodLabel) => {
    setSubmitting(true)
    setValidationError('')
    const paymentLabel =
      selectedMethodLabel ||
      (paymentMethod === 'card'
        ? 'Credit / Debit Card'
        : paymentMethod === 'netbanking'
        ? 'Net Banking'
        : 'UPI / QR Scanner')
    try {
      const payload = {
        type: 'Flight',
        flightCategory: flight.flightCategory || (flight.isInternational ? 'INTERNATIONAL' : 'DOMESTIC'),
        title: `${flight.from} (${flight.fromCode}) → ${flight.to} (${flight.toCode})`,
        from: flight.from,
        fromCode: flight.fromCode,
        to: flight.to,
        toCode: flight.toCode,
        depart: flight.depart,
        arrive: flight.arrive,
        duration: flight.duration,
        distanceLabel: flight.distanceLabel,
        cabin: flight.cabin,
        provider: `${flight.provider} · ${flight.code} · ${flight.cabin}`,
        date: flight.date,
        time: `${flight.depart} – ${flight.arrive}`,
        passengers: passengerCount,
        amount: grandTotal,
        currency: currency.code,
        seats: selectedSeats,
        addOns: selectedAddOns,
        paymentMethod: paymentLabel,
        travelerName: `${passengers[0].firstName} ${passengers[0].lastName}`.trim(),
        travelerEmail: contact.email.trim(),
        fareBreakdown: { baseFare, taxes, seatFee, addOnTotal, grandTotal },
      }
      const res = await addBooking(payload)
      setConfirmation(res.data)
      setStep(7)
      pushToast(`Booking confirmed: ${res.data.id}`, 'success')
    } catch (err) {
      setValidationError(err.message || 'Could not save booking.')
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <div className="bg-slate-50 min-h-[85vh] py-8">
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
          <button
            type="button"
            onClick={() => navigate(-1)}
            className="inline-flex items-center gap-1.5 text-sm font-bold text-slate-600 hover:text-blue-600 cursor-pointer"
          >
            <ArrowLeft className="h-4 w-4" /> Back to flights
          </button>
        </div>

        {/* Stepper */}
        <div className="mb-6 overflow-x-auto no-scrollbar rounded-2xl border border-slate-200 bg-white p-3 shadow-sm">
          <div className="flex items-center justify-between gap-2 min-w-[680px]">
            {STEPS.map((label, idx) => (
              <div key={label} className="flex items-center gap-2">
                <span
                  className={`flex h-7 w-7 items-center justify-center rounded-full text-xs font-extrabold ${
                    idx < step
                      ? 'bg-emerald-500 text-white'
                      : idx === step
                      ? 'bg-blue-600 text-white shadow-md shadow-blue-600/25'
                      : 'bg-slate-100 text-slate-400'
                  }`}
                >
                  {idx < step ? '✓' : idx + 1}
                </span>
                <span
                  className={`text-xs font-bold whitespace-nowrap ${
                    idx === step ? 'text-blue-700' : idx < step ? 'text-emerald-700' : 'text-slate-400'
                  }`}
                >
                  {label}
                </span>
              </div>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
          {/* Active Step Card */}
          <div className={`${step === 7 ? 'lg:col-span-12' : 'lg:col-span-8'} rounded-3xl border border-slate-200 bg-white p-6 shadow-sm space-y-5`}>
            {step === 0 && (
              <div className="space-y-4">
                <h1 className="font-display text-2xl font-extrabold text-slate-900">1. Flight Selection Summary</h1>
                <div className="rounded-2xl border border-blue-100 bg-blue-50/60 p-5">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div>
                      <p className="text-sm font-extrabold text-slate-900">
                        {flight.provider} · <span className="font-mono">{flight.code}</span>
                      </p>
                      <p className="text-xs text-slate-600">{flight.cabin} · {flight.date}</p>
                    </div>
                  </div>
                  <div className="mt-4 flex items-center justify-between gap-4">
                    <div>
                      <p className="font-display text-2xl font-extrabold text-slate-900">{formatTimeTo12Hour(flight.depart)}</p>
                      <p className="text-xs font-semibold text-slate-700">{flight.from} ({flight.fromCode})</p>
                      <p className="text-[11px] text-slate-500">{flight.fromAirport}</p>
                    </div>
                    <div className="text-center text-xs text-slate-500">
                      <p className="font-bold">{flight.duration}</p>
                      <p>{flight.stops}</p>
                    </div>
                    <div className="text-right">
                      <p className="font-display text-2xl font-extrabold text-slate-900">{formatTimeTo12Hour(flight.arrive)}</p>
                      <p className="text-xs font-semibold text-slate-700">{flight.to} ({flight.toCode})</p>
                      <p className="text-[11px] text-slate-500">{flight.toAirport}</p>
                    </div>
                  </div>
                  <p className="mt-3 text-xs text-slate-600">
                    Baggage included: <strong>{flight.baggage}</strong> · Category:{' '}
                    <strong className={flight.isInternational ? 'text-indigo-700' : 'text-emerald-700'}>
                      {flight.flightCategory || (flight.isInternational ? 'INTERNATIONAL' : 'DOMESTIC')}
                    </strong>
                  </p>
                </div>
                {flight.isInternational && (
                  <div className="flex items-start gap-2.5 rounded-2xl border border-indigo-200 bg-indigo-50/70 p-4 text-xs text-indigo-900">
                    <ShieldAlert className="h-4 w-4 shrink-0 text-indigo-600 mt-0.5" />
                    <div>
                      <p className="font-bold">International Travel Document Checklist</p>
                      <p className="mt-0.5 leading-relaxed">
                        {flight.visaNotice || `Valid passport (6+ months validity recommended) and applicable visa for ${flight.toCountry || flight.to} must be verified with official government/embassy sources before travel.`}
                      </p>
                    </div>
                  </div>
                )}
              </div>
            )}

            {step === 1 && (
              <div className="space-y-4">
                <h1 className="font-display text-2xl font-extrabold text-slate-900 flex items-center gap-2">
                  <Users className="h-5 w-5 text-blue-600" /> 2. Passenger Details
                </h1>
                {passengers.map((p, idx) => (
                  <div key={idx} className="rounded-2xl border border-slate-200 bg-slate-50/70 p-4 space-y-3">
                    <p className="text-xs font-bold uppercase tracking-wider text-slate-500">
                      Passenger {idx + 1}
                    </p>
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                      <input
                        type="text"
                        placeholder="First Name"
                        value={p.firstName}
                        onChange={(e) =>
                          setPassengers((prev) => prev.map((x, i) => (i === idx ? { ...x, firstName: e.target.value } : x)))
                        }
                        className="rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm focus:border-blue-500 focus:outline-none"
                      />
                      <input
                        type="text"
                        placeholder="Last Name"
                        value={p.lastName}
                        onChange={(e) =>
                          setPassengers((prev) => prev.map((x, i) => (i === idx ? { ...x, lastName: e.target.value } : x)))
                        }
                        className="rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm focus:border-blue-500 focus:outline-none"
                      />
                      <select
                        value={p.gender}
                        onChange={(e) =>
                          setPassengers((prev) => prev.map((x, i) => (i === idx ? { ...x, gender: e.target.value } : x)))
                        }
                        className="rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm focus:border-blue-500 focus:outline-none"
                      >
                        <option>Prefer not to say</option>
                        <option>Female</option>
                        <option>Male</option>
                        <option>Other</option>
                      </select>
                    </div>
                    {flight.isInternational && (
                      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-1">
                        <input
                          type="text"
                          placeholder="Nationality (e.g. India)"
                          value={p.nationality}
                          onChange={(e) =>
                            setPassengers((prev) => prev.map((x, i) => (i === idx ? { ...x, nationality: e.target.value } : x)))
                          }
                          className="rounded-xl border border-indigo-200 bg-white px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none"
                        />
                        <input
                          type="text"
                          placeholder="Passport Number"
                          value={p.passportNumber}
                          onChange={(e) =>
                            setPassengers((prev) => prev.map((x, i) => (i === idx ? { ...x, passportNumber: e.target.value.toUpperCase() } : x)))
                          }
                          className="rounded-xl border border-indigo-200 bg-white px-3 py-2 text-sm font-mono uppercase focus:border-indigo-500 focus:outline-none"
                        />
                        <input
                          type="date"
                          aria-label="Passport Expiry Date"
                          value={p.passportExpiry}
                          onChange={(e) =>
                            setPassengers((prev) => prev.map((x, i) => (i === idx ? { ...x, passportExpiry: e.target.value } : x)))
                          }
                          className="rounded-xl border border-indigo-200 bg-white px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none"
                        />
                      </div>
                    )}
                  </div>
                ))}
              </div>
            )}

            {step === 2 && (
              <div className="space-y-4">
                <h1 className="font-display text-2xl font-extrabold text-slate-900">3. Contact Information</h1>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <label className="block">
                    <span className="text-xs font-bold text-slate-700">Email Address</span>
                    <input
                      type="email"
                      value={contact.email}
                      onChange={(e) => setContact((c) => ({ ...c, email: e.target.value }))}
                      placeholder="traveler@example.com"
                      className="mt-1 w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm focus:border-blue-500 focus:outline-none"
                    />
                  </label>
                  <label className="block">
                    <span className="text-xs font-bold text-slate-700">Mobile Number (10 digits)</span>
                    <input
                      type="tel"
                      value={contact.phone}
                      onChange={(e) => setContact((c) => ({ ...c, phone: e.target.value }))}
                      placeholder="9876543210"
                      className="mt-1 w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm focus:border-blue-500 focus:outline-none"
                    />
                  </label>
                </div>
              </div>
            )}

            {step === 3 && (
              <div className="space-y-4">
                <h1 className="font-display text-2xl font-extrabold text-slate-900">4. Fare Summary Review</h1>
                <div className="rounded-2xl border border-slate-200 bg-slate-50 p-5 space-y-2.5 text-sm">
                  <div className="flex justify-between">
                    <span>Base Fare ({passengerCount} × {formatPrice(unitFare)})</span>
                    <span className="font-bold tabular-nums">{formatPrice(baseFare)}</span>
                  </div>
                  <div className="flex justify-between text-slate-600">
                    <span>Taxes &amp; Airport Charges (12%)</span>
                    <span className="tabular-nums">{formatPrice(taxes)}</span>
                  </div>
                  {studentApplied && (
                    <p className="text-xs font-semibold text-violet-700">
                      Student fare applied — ID verification required at airport.
                    </p>
                  )}
                  <div className="flex justify-between border-t border-slate-200 pt-3 text-base font-extrabold text-slate-900">
                    <span>Subtotal before seats/add-ons</span>
                    <span className="tabular-nums text-blue-700">{formatPrice(baseFare + taxes)}</span>
                  </div>
                </div>
              </div>
            )}

            {step === 4 && (
              <div className="space-y-4">
                <div className="flex items-center justify-between gap-2">
                  <h1 className="font-display text-2xl font-extrabold text-slate-900 flex items-center gap-2">
                    <Armchair className="h-5 w-5 text-blue-600" /> 5. Seat Selection
                  </h1>
                  <span className="text-xs font-semibold text-slate-500">
                    {flight.freeSeatSelection ? 'Free with this fare' : `${formatPrice(250)} / seat`}
                  </span>
                </div>
                <p className="text-xs text-slate-500">
                  Select up to {passengerCount} seat(s). Selected: <strong>{selectedSeats.join(', ') || 'None'}</strong>
                </p>
                <div className="mx-auto max-w-sm rounded-2xl border border-slate-200 bg-slate-50 p-4 space-y-2">
                  {SEAT_ROWS.map((row) => (
                    <div key={row} className="grid grid-cols-7 gap-1.5 items-center">
                      {SEAT_COLS.slice(0, 3).map((col) => {
                        const code = `${row}${col}`
                        const occ = OCCUPIED.has(code)
                        const sel = selectedSeats.includes(code)
                        return (
                          <button
                            key={code}
                            type="button"
                            disabled={occ}
                            onClick={() => toggleSeat(code)}
                            className={`h-9 rounded-lg text-[11px] font-bold transition-colors ${
                              occ
                                ? 'bg-slate-200 text-slate-400 cursor-not-allowed'
                                : sel
                                ? 'bg-blue-600 text-white cursor-pointer'
                                : 'bg-white border border-slate-300 text-slate-700 hover:border-blue-400 cursor-pointer'
                            }`}
                          >
                            {code}
                          </button>
                        )
                      })}
                      <span className="text-center text-[10px] font-bold text-slate-400">{row}</span>
                      {SEAT_COLS.slice(3).map((col) => {
                        const code = `${row}${col}`
                        const occ = OCCUPIED.has(code)
                        const sel = selectedSeats.includes(code)
                        return (
                          <button
                            key={code}
                            type="button"
                            disabled={occ}
                            onClick={() => toggleSeat(code)}
                            className={`h-9 rounded-lg text-[11px] font-bold transition-colors ${
                              occ
                                ? 'bg-slate-200 text-slate-400 cursor-not-allowed'
                                : sel
                                ? 'bg-blue-600 text-white cursor-pointer'
                                : 'bg-white border border-slate-300 text-slate-700 hover:border-blue-400 cursor-pointer'
                            }`}
                          >
                            {code}
                          </button>
                        )
                      })}
                    </div>
                  ))}
                </div>
              </div>
            )}

            {step === 5 && (
              <div className="space-y-4">
                <h1 className="font-display text-2xl font-extrabold text-slate-900 flex items-center gap-2">
                  <Luggage className="h-5 w-5 text-blue-600" /> 6. Baggage &amp; Add-ons
                </h1>
                <div className="space-y-2.5">
                  {ADD_ONS.map((addon) => {
                    const active = selectedAddOns.includes(addon.id)
                    return (
                      <label
                        key={addon.id}
                        className={`flex items-center justify-between rounded-2xl border p-4 cursor-pointer transition-all ${
                          active ? 'border-blue-600 bg-blue-50/70' : 'border-slate-200 bg-white hover:bg-slate-50'
                        }`}
                      >
                        <span className="flex items-center gap-3 text-sm font-semibold text-slate-900">
                          <input
                            type="checkbox"
                            checked={active}
                            onChange={() => toggleAddOn(addon.id)}
                            className="h-4 w-4 accent-blue-600"
                          />
                          {addon.label}
                        </span>
                        <span className="text-sm font-extrabold text-slate-800 tabular-nums">
                          +{formatPrice(addon.priceInr)}
                        </span>
                      </label>
                    )
                  })}
                </div>
              </div>
            )}

            {step === 6 && (
              <div className="space-y-4">
                <h1 className="font-display text-2xl font-extrabold text-slate-900 flex items-center gap-2">
                  <CreditCard className="h-5 w-5 text-blue-600" /> 7. Payment
                </h1>
                <PaymentMethodTabs
                  paymentMethod={paymentMethod}
                  onMethodChange={setPaymentMethod}
                  grandTotal={grandTotal}
                  submitting={submitting}
                  onConfirm={handleConfirm}
                />
              </div>
            )}

            {step === 7 && confirmation && (
              <div className="space-y-4 py-2">
                <div className="text-center print:hidden">
                  <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-emerald-100 text-emerald-600">
                    <CheckCircle2 className="h-7 w-7" />
                  </div>
                  <h1 className="mt-2 font-display text-2xl sm:text-3xl font-extrabold text-slate-900">
                    Payment Successful — Your E-Ticket is Ready!
                  </h1>
                  <p className="mt-1 text-xs sm:text-sm text-slate-500">
                    Saved to My Bookings under your TravelEase profile.
                  </p>
                </div>
                <ETicketPass booking={confirmation} />
              </div>
            )}

            {validationError && (
              <p className="text-xs font-semibold text-rose-600" role="alert">
                {validationError}
              </p>
            )}

            {/* Navigation Buttons */}
            {step < 7 && (
              <div className="flex items-center justify-between border-t border-slate-100 pt-4">
                <button
                  type="button"
                  disabled={step === 0}
                  onClick={() => setStep((s) => Math.max(0, s - 1))}
                  className="inline-flex items-center gap-1.5 rounded-xl border border-slate-300 px-4 py-2.5 text-sm font-bold text-slate-700 hover:bg-slate-50 disabled:opacity-40 cursor-pointer"
                >
                  <ArrowLeft className="h-4 w-4" /> Previous
                </button>
                {step < 6 && (
                  <button
                    type="button"
                    onClick={nextStep}
                    className="inline-flex items-center gap-1.5 rounded-xl bg-blue-600 px-6 py-2.5 text-sm font-bold text-white hover:bg-blue-700 cursor-pointer"
                  >
                    Continue <ArrowRight className="h-4 w-4" />
                  </button>
                )}
              </div>
            )}
          </div>

          {/* Sticky Fare Breakdown (hidden once E-Ticket is displayed) */}
          {step < 7 && (
          <aside className="lg:col-span-4 h-fit rounded-3xl border border-slate-200 bg-white p-6 shadow-sm space-y-4">
            <h2 className="font-display text-lg font-extrabold text-slate-900">Fare Breakdown</h2>
            <div className="space-y-2 text-sm border-b border-slate-100 pb-4">
              <div className="flex justify-between text-slate-600">
                <span>Base Fare ({passengerCount} pax)</span>
                <span className="tabular-nums">{formatPrice(baseFare, { showApprox: true })}</span>
              </div>
              <div className="flex justify-between text-slate-600">
                <span>Taxes & Charges (12%)</span>
                <span className="tabular-nums">{formatPrice(taxes, { showApprox: true })}</span>
              </div>
              <div className="flex justify-between text-slate-600">
                <span>Seat Selection</span>
                <span className="tabular-nums">{seatFee === 0 ? 'Free' : formatPrice(seatFee, { showApprox: true })}</span>
              </div>
              <div className="flex justify-between text-slate-600">
                <span>Add-ons ({selectedAddOns.length})</span>
                <span className="tabular-nums">{formatPrice(addOnTotal, { showApprox: true })}</span>
              </div>
            </div>
            <div className="flex items-end justify-between">
              <span className="text-sm font-bold text-slate-800">Total ({currency.code})</span>
              <span className="font-display text-2xl font-extrabold text-blue-700 tabular-nums">
                {formatPrice(grandTotal, { showApprox: true })}
              </span>
            </div>
            <p className="text-[11px] text-slate-400">
              Includes applicable taxes, fees, and selected add-ons.
            </p>
          </aside>
          )}
        </div>
      </div>
    </div>
  )
}

