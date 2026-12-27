import { Loader2, QrCode, CreditCard, Landmark } from 'lucide-react'
import { CardPaymentForm } from './CardPaymentForm'
import { NetBankingForm } from './NetBankingForm'

const METHODS = [
  { id: 'upi', label: 'UPI / QR Scanner', icon: QrCode, summaryLabel: 'UPI / QR Scanner' },
  { id: 'card', label: 'Credit / Debit Card', icon: CreditCard, summaryLabel: 'Credit / Debit Card' },
  { id: 'netbanking', label: 'Net Banking', icon: Landmark, summaryLabel: 'Net Banking' },
]

/**
 * Shared 3-tab payment selector reused across Flights, Buses, Trains, and Hotels.
 * Emits the human-readable payment method label into `onConfirm(methodLabel)`.
 */
export function PaymentMethodTabs({
  paymentMethod = 'upi',
  onMethodChange,
  grandTotal = 0,
  submitting = false,
  onConfirm,
}) {
  const safeTotal = Math.max(0, Math.round(Number(grandTotal) || 0))
  const activeMeta = METHODS.find((m) => m.id === paymentMethod) || METHODS[0]

  const triggerConfirm = () => {
    onConfirm?.(activeMeta.summaryLabel)
  }

  return (
    <div className="space-y-4">
      {/* Method Tabs */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5" role="tablist" aria-label="Payment methods">
        {METHODS.map((m) => {
          const Icon = m.icon
          const active = paymentMethod === m.id
          return (
            <button
              key={m.id}
              type="button"
              role="tab"
              aria-selected={active}
              onClick={() => onMethodChange?.(m.id)}
              className={`inline-flex items-center justify-center gap-2 rounded-2xl border-2 px-4 py-3 text-sm font-bold transition-all cursor-pointer ${
                active
                  ? 'border-blue-600 bg-blue-50 text-blue-700 shadow-sm'
                  : 'border-slate-200 bg-white text-slate-700 hover:border-blue-300'
              }`}
            >
              <Icon className="h-4 w-4 shrink-0" />
              <span className="truncate">{m.label}</span>
            </button>
          )
        })}
      </div>

      {/* UPI / QR Scanner */}
      {paymentMethod === 'upi' && (
        <div className="flex flex-col items-center justify-center rounded-2xl border border-slate-200 bg-slate-50/70 p-6 text-center space-y-3">
          <img
            src="/payment-qr.jpeg"
            alt="UPI Payment QR Scanner"
            className="w-52 h-52 object-contain rounded-xl p-2 bg-neutral-900 border border-slate-200 shadow-sm"
          />
          <div className="space-y-1">
            <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">
              Total Payable Amount
            </p>
            <p className="font-display text-2xl font-extrabold text-slate-900 tabular-nums">
              ₹{safeTotal.toLocaleString('en-IN')}
            </p>
            <p className="text-xs text-slate-600">
              Scan with any UPI app (GPay / PhonePe / Paytm / BHIM)
            </p>
          </div>
          <button
            type="button"
            disabled={submitting}
            onClick={triggerConfirm}
            className="mt-1 inline-flex items-center justify-center gap-2 rounded-xl bg-blue-600 px-6 py-2.5 text-sm font-bold text-white shadow-sm hover:bg-blue-700 disabled:opacity-60 transition-colors cursor-pointer"
          >
            {submitting ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" /> Confirming...
              </>
            ) : (
              'Confirm Payment'
            )}
          </button>
        </div>
      )}

      {/* Credit / Debit Card */}
      {paymentMethod === 'card' && (
        <CardPaymentForm
          grandTotal={safeTotal}
          submitting={submitting}
          onPay={triggerConfirm}
        />
      )}

      {/* Net Banking */}
      {paymentMethod === 'netbanking' && (
        <NetBankingForm
          grandTotal={safeTotal}
          submitting={submitting}
          onPay={triggerConfirm}
        />
      )}
    </div>
  )
}

