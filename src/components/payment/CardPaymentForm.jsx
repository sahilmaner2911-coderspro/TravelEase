import { useState } from 'react'
import { CreditCard, Lock, Loader2, ShieldCheck } from 'lucide-react'

function detectCardNetwork(digits) {
  if (!digits) return null
  if (/^3[47]/.test(digits)) return { label: 'Amex', cls: 'bg-sky-50 text-sky-700 border-sky-200' }
  if (/^4/.test(digits)) return { label: 'VISA', cls: 'bg-blue-50 text-blue-800 border-blue-200' }
  if (/^(5[1-5]|222[1-9]|22[3-9]|2[3-6]|27[01]|2720)/.test(digits)) {
    return { label: 'Mastercard', cls: 'bg-orange-50 text-orange-700 border-orange-200' }
  }
  if (/^(60|65|81|82|508)/.test(digits)) {
    return { label: 'RuPay', cls: 'bg-emerald-50 text-emerald-700 border-emerald-200' }
  }
  return null
}

function formatCardNumber(raw) {
  const digits = raw.replace(/\D/g, '').slice(0, 16)
  return digits.replace(/(.{4})/g, '$1 ').trim()
}

function formatExpiry(raw) {
  const digits = raw.replace(/\D/g, '').slice(0, 4)
  if (digits.length <= 2) return digits
  return `${digits.slice(0, 2)}/${digits.slice(2)}`
}

function validateExpiry(expiry) {
  if (!/^\d{2}\/\d{2}$/.test(expiry)) return 'Enter expiry as MM/YY.'
  const mm = Number(expiry.slice(0, 2))
  const yy = Number(expiry.slice(3, 5))
  if (mm < 1 || mm > 12) return 'Month must be between 01 and 12.'
  const now = new Date()
  const curYear = now.getFullYear() % 100
  const curMonth = now.getMonth() + 1
  if (yy < curYear || (yy === curYear && mm < curMonth)) {
    return 'Card has expired.'
  }
  return ''
}

/**
 * Ephemeral in-memory card payment form.
 * Raw card number and CVV are NEVER stored in localStorage, sessionStorage, or logged.
 */
export function CardPaymentForm({ grandTotal = 0, submitting = false, onPay }) {
  const [cardNumber, setCardNumber] = useState('')
  const [holderName, setHolderName] = useState('')
  const [expiry, setExpiry] = useState('')
  const [cvv, setCvv] = useState('')
  const [touched, setTouched] = useState({})

  const digits = cardNumber.replace(/\D/g, '')
  const network = detectCardNetwork(digits)

  const errors = {
    cardNumber: digits.length === 16 ? '' : 'Enter a valid 16-digit card number.',
    holderName: /^[A-Za-z][A-Za-z ]{1,}$/.test(holderName.trim())
      ? ''
      : 'Enter cardholder name (alphabets & spaces only).',
    expiry: validateExpiry(expiry),
    cvv: /^\d{3,4}$/.test(cvv) ? '' : 'Enter a valid 3 or 4-digit CVV.',
  }

  const isValid = !errors.cardNumber && !errors.holderName && !errors.expiry && !errors.cvv

  const handleTouch = (field) => setTouched((prev) => ({ ...prev, [field]: true }))

  const handleSubmit = (e) => {
    e.preventDefault()
    setTouched({ cardNumber: true, holderName: true, expiry: true, cvv: true })
    if (!isValid || submitting) return
    onPay()
  }

  const inputCls = (hasErr) =>
    `mt-1 w-full rounded-xl border bg-white px-3.5 py-2.5 text-sm font-medium text-slate-900 focus:outline-none focus:ring-2 transition-colors ${
      hasErr
        ? 'border-rose-400 focus:border-rose-500 focus:ring-rose-500/15'
        : 'border-slate-300 focus:border-blue-500 focus:ring-blue-500/15'
    }`

  return (
    <form
      onSubmit={handleSubmit}
      autoComplete="off"
      className="rounded-2xl border border-slate-200 bg-slate-50/70 p-5 sm:p-6 space-y-4"
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        <span className="inline-flex items-center gap-1.5 text-xs font-bold text-slate-700">
          <CreditCard className="h-4 w-4 text-blue-600" />
          Enter Credit / Debit Card Details
        </span>
        {network && (
          <span className={`rounded-full border px-2.5 py-0.5 text-[11px] font-extrabold tracking-wide ${network.cls}`}>
            {network.label}
          </span>
        )}
      </div>

      {/* Card Number */}
      <div>
        <label className="text-xs font-bold text-slate-700" htmlFor="te-card-number">
          Card Number
        </label>
        <div className="relative">
          <input
            id="te-card-number"
            type="text"
            inputMode="numeric"
            autoComplete="off"
            maxLength={19}
            placeholder="1234 5678 9012 3456"
            value={cardNumber}
            onChange={(e) => setCardNumber(formatCardNumber(e.target.value))}
            onBlur={() => handleTouch('cardNumber')}
            className={`${inputCls(touched.cardNumber && errors.cardNumber)} font-mono tracking-wider pr-24 tabular-nums`}
          />
          {network && (
            <span className={`pointer-events-none absolute right-3 top-[54%] -translate-y-1/2 rounded-md border px-2 py-0.5 text-[10px] font-extrabold ${network.cls}`}>
              {network.label}
            </span>
          )}
        </div>
        {touched.cardNumber && errors.cardNumber && (
          <p className="mt-1 text-[11px] font-semibold text-rose-600">{errors.cardNumber}</p>
        )}
      </div>

      {/* Cardholder Name */}
      <div>
        <label className="text-xs font-bold text-slate-700" htmlFor="te-card-name">
          Cardholder Name
        </label>
        <input
          id="te-card-name"
          type="text"
          autoComplete="off"
          placeholder="e.g. Aarav Kulkarni"
          value={holderName}
          onChange={(e) => setHolderName(e.target.value.replace(/[^A-Za-z ]/g, ''))}
          onBlur={() => handleTouch('holderName')}
          className={inputCls(touched.holderName && errors.holderName)}
        />
        {touched.holderName && errors.holderName && (
          <p className="mt-1 text-[11px] font-semibold text-rose-600">{errors.holderName}</p>
        )}
      </div>

      {/* Expiry + CVV */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div>
          <label className="text-xs font-bold text-slate-700" htmlFor="te-card-expiry">
            Expiry Date (MM/YY)
          </label>
          <input
            id="te-card-expiry"
            type="text"
            inputMode="numeric"
            autoComplete="off"
            maxLength={5}
            placeholder="MM/YY"
            value={expiry}
            onChange={(e) => setExpiry(formatExpiry(e.target.value))}
            onBlur={() => handleTouch('expiry')}
            className={`${inputCls(touched.expiry && errors.expiry)} font-mono tabular-nums`}
          />
          {touched.expiry && errors.expiry && (
            <p className="mt-1 text-[11px] font-semibold text-rose-600">{errors.expiry}</p>
          )}
        </div>

        <div>
          <label className="text-xs font-bold text-slate-700 flex items-center gap-1" htmlFor="te-card-cvv">
            <Lock className="h-3 w-3 text-slate-500" /> CVV
          </label>
          <input
            id="te-card-cvv"
            type="password"
            inputMode="numeric"
            autoComplete="off"
            maxLength={4}
            placeholder="•••"
            value={cvv}
            onChange={(e) => setCvv(e.target.value.replace(/\D/g, '').slice(0, 4))}
            onBlur={() => handleTouch('cvv')}
            className={`${inputCls(touched.cvv && errors.cvv)} font-mono tracking-widest`}
          />
          {touched.cvv && errors.cvv && (
            <p className="mt-1 text-[11px] font-semibold text-rose-600">{errors.cvv}</p>
          )}
        </div>
      </div>

      <div className="flex items-center gap-2 text-[11px] text-slate-500">
        <ShieldCheck className="h-4 w-4 text-emerald-600 shrink-0" />
        <span>Card details are validated securely in memory and are never saved or logged.</span>
      </div>

      <button
        type="submit"
        disabled={!isValid || submitting}
        className="w-full inline-flex items-center justify-center gap-2 rounded-xl bg-blue-600 px-6 py-3 text-sm font-extrabold text-white shadow-sm hover:bg-blue-700 disabled:bg-slate-300 disabled:text-slate-500 disabled:cursor-not-allowed transition-colors cursor-pointer"
      >
        {submitting ? (
          <>
            <Loader2 className="h-4 w-4 animate-spin" /> Processing Payment...
          </>
        ) : (
          `Pay ₹${grandTotal.toLocaleString('en-IN')}`
        )}
      </button>
    </form>
  )
}

