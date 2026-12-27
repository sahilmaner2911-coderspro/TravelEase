import { useEffect, useRef, useState } from 'react'
import {
  Landmark,
  Search,
  CheckCircle2,
  ChevronDown,
  Loader2,
  Eye,
  EyeOff,
  ShieldCheck,
  KeyRound,
} from 'lucide-react'

const POPULAR_BANKS = [
  { id: 'sbi', code: 'SBI', name: 'State Bank of India', accent: 'bg-sky-50 text-sky-800 border-sky-200' },
  { id: 'hdfc', code: 'HDFC', name: 'HDFC Bank', accent: 'bg-blue-50 text-blue-800 border-blue-200' },
  { id: 'icici', code: 'ICICI', name: 'ICICI Bank', accent: 'bg-orange-50 text-orange-800 border-orange-200' },
  { id: 'axis', code: 'AXIS', name: 'Axis Bank', accent: 'bg-rose-50 text-rose-800 border-rose-200' },
  { id: 'kotak', code: 'KMB', name: 'Kotak Mahindra Bank', accent: 'bg-red-50 text-red-800 border-red-200' },
  { id: 'pnb', code: 'PNB', name: 'Punjab National Bank', accent: 'bg-amber-50 text-amber-800 border-amber-200' },
  { id: 'bob', code: 'BOB', name: 'Bank of Baroda', accent: 'bg-orange-50 text-orange-700 border-orange-200' },
]

const OTHER_BANKS = [
  { id: 'canara', code: 'CNB', name: 'Canara Bank' },
  { id: 'union', code: 'UBI', name: 'Union Bank of India' },
  { id: 'indusind', code: 'IIB', name: 'IndusInd Bank' },
  { id: 'idfc', code: 'IDFC', name: 'IDFC First Bank' },
  { id: 'yes', code: 'YES', name: 'Yes Bank' },
  { id: 'federal', code: 'FED', name: 'Federal Bank' },
  { id: 'boi', code: 'BOI', name: 'Bank of India' },
  { id: 'indian', code: 'IND', name: 'Indian Bank' },
  { id: 'central', code: 'CBI', name: 'Central Bank of India' },
  { id: 'rbl', code: 'RBL', name: 'RBL Bank' },
  { id: 'bandhan', code: 'BND', name: 'Bandhan Bank' },
  { id: 'sib', code: 'SIB', name: 'South Indian Bank' },
]

const EMPTY_BANK_FORM = {
  accountHolder: '',
  accountNumber: '',
  ifsc: '',
  mobile: '',
  otp: '',
}

/**
 * Ephemeral in-memory Net Banking selection & verification form.
 * Raw account numbers, IFSC codes, mobile numbers, and OTPs are NEVER stored or logged.
 */
export function NetBankingForm({ grandTotal = 0, submitting = false, onPay }) {
  const [selectedBank, setSelectedBank] = useState(null)
  const [dropdownOpen, setDropdownOpen] = useState(false)
  const [bankQuery, setBankQuery] = useState('')
  const [form, setForm] = useState(EMPTY_BANK_FORM)
  const [touched, setTouched] = useState({})
  const [showAcct, setShowAcct] = useState(false)
  const [otpSent, setOtpSent] = useState(false)
  const dropdownRef = useRef(null)

  useEffect(() => {
    const handleOutside = (e) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target)) {
        setDropdownOpen(false)
      }
    }
    document.addEventListener('mousedown', handleOutside)
    return () => document.removeEventListener('mousedown', handleOutside)
  }, [])

  const filteredOtherBanks = OTHER_BANKS.filter((bank) => {
    const q = bankQuery.trim().toLowerCase()
    if (!q) return true
    return bank.name.toLowerCase().includes(q) || bank.code.toLowerCase().includes(q)
  })

  const isOtherSelected = selectedBank && OTHER_BANKS.some((b) => b.id === selectedBank.id)

  const selectBank = (bank) => {
    setSelectedBank(bank)
    setDropdownOpen(false)
    setBankQuery('')
    setOtpSent(false)
    setForm((prev) => ({ ...prev, otp: '' }))
  }

  const handleChangeBank = () => {
    setSelectedBank(null)
    setForm(EMPTY_BANK_FORM)
    setTouched({})
    setOtpSent(false)
  }

  const handleTouch = (field) => setTouched((prev) => ({ ...prev, [field]: true }))

  const errors = {
    accountHolder: /^[A-Za-z][A-Za-z ]{1,}$/.test(form.accountHolder.trim())
      ? ''
      : 'Enter account holder name (alphabets & spaces only).',
    accountNumber: /^[A-Za-z0-9]{8,20}$/.test(form.accountNumber.trim())
      ? ''
      : 'Enter at least 8 digits or alphanumeric characters.',
    ifsc: /^[A-Z]{4}0[A-Z0-9]{6}$/.test(form.ifsc.trim())
      ? ''
      : 'Enter a valid 11-character IFSC code (e.g. SBIN0001234).',
    mobile: /^[6-9]\d{9}$/.test(form.mobile.trim())
      ? ''
      : 'Enter a valid 10-digit Indian mobile number.',
    otp: /^\d{6}$/.test(form.otp) ? '' : 'Enter the 6-digit OTP.',
  }

  const accountDetailsValid =
    !errors.accountHolder && !errors.accountNumber && !errors.ifsc && !errors.mobile
  const canPay = Boolean(selectedBank) && accountDetailsValid && otpSent && !errors.otp

  const handleSendOtp = () => {
    setTouched((prev) => ({
      ...prev,
      accountHolder: true,
      accountNumber: true,
      ifsc: true,
      mobile: true,
    }))
    if (!accountDetailsValid) return
    setOtpSent(true)
    setForm((prev) => ({ ...prev, otp: '' }))
  }

  const handleSubmit = (e) => {
    e.preventDefault()
    setTouched({
      accountHolder: true,
      accountNumber: true,
      ifsc: true,
      mobile: true,
      otp: true,
    })
    if (!canPay || submitting) return
    onPay?.()
  }

  const inputCls = (hasErr) =>
    `mt-1 w-full rounded-xl border bg-white px-3.5 py-2.5 text-sm font-medium text-slate-900 focus:outline-none focus:ring-2 transition-colors ${
      hasErr
        ? 'border-rose-400 focus:border-rose-500 focus:ring-rose-500/15'
        : 'border-slate-300 focus:border-blue-500 focus:ring-blue-500/15'
    }`

  return (
    <div className="rounded-2xl border border-slate-200 bg-slate-50/70 p-5 sm:p-6 space-y-5">
      {!selectedBank ? (
        <>
          <div className="flex items-center gap-2 text-xs font-bold text-slate-700">
            <Landmark className="h-4 w-4 text-blue-600" />
            <span>Select Your Bank</span>
          </div>

          {/* Popular Indian Banks Grid */}
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-2.5">
            {POPULAR_BANKS.map((bank) => (
              <button
                key={bank.id}
                type="button"
                onClick={() => selectBank(bank)}
                className="relative flex flex-col items-start rounded-xl border-2 border-slate-200 bg-white p-3 text-left transition-all hover:border-blue-400 hover:shadow-sm cursor-pointer"
              >
                <span className={`inline-flex items-center rounded-md border px-2 py-0.5 text-[10px] font-extrabold ${bank.accent}`}>
                  {bank.code}
                </span>
                <span className="mt-2 text-xs font-bold text-slate-900 leading-tight">
                  {bank.name}
                </span>
              </button>
            ))}
          </div>

          {/* Searchable Other Banks Dropdown */}
          <div className="relative" ref={dropdownRef}>
            <label className="text-xs font-bold text-slate-700 block mb-1.5">
              Other Banks
            </label>
            <button
              type="button"
              onClick={() => setDropdownOpen((v) => !v)}
              className={`flex w-full items-center justify-between rounded-xl border bg-white px-3.5 py-2.5 text-sm font-medium transition-colors cursor-pointer ${
                isOtherSelected ? 'border-blue-600 text-blue-700' : 'border-slate-300 text-slate-700 hover:border-blue-400'
              }`}
              aria-expanded={dropdownOpen}
            >
              <span className="truncate">Select another Indian bank...</span>
              <ChevronDown className={`h-4 w-4 text-slate-400 transition-transform ${dropdownOpen ? 'rotate-180' : ''}`} />
            </button>

            {dropdownOpen && (
              <div className="absolute left-0 right-0 z-20 mt-2 overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-xl">
                <div className="border-b border-slate-100 p-2">
                  <div className="flex items-center gap-2 rounded-lg bg-slate-100 px-3 py-2">
                    <Search className="h-3.5 w-3.5 text-slate-400" />
                    <input
                      type="text"
                      value={bankQuery}
                      onChange={(e) => setBankQuery(e.target.value)}
                      placeholder="Search bank name..."
                      className="w-full bg-transparent text-xs text-slate-800 focus:outline-none"
                      autoFocus
                    />
                  </div>
                </div>
                <div className="max-h-52 overflow-y-auto p-1">
                  {filteredOtherBanks.map((bank) => (
                    <button
                      key={bank.id}
                      type="button"
                      onClick={() => selectBank(bank)}
                      className="flex w-full items-center justify-between rounded-lg px-3 py-2 text-xs font-semibold text-slate-700 hover:bg-blue-50 hover:text-blue-700 transition-colors cursor-pointer"
                    >
                      <span>{bank.name}</span>
                      <span className="font-mono text-[10px] text-slate-400">{bank.code}</span>
                    </button>
                  ))}
                  {filteredOtherBanks.length === 0 && (
                    <p className="py-3 text-center text-xs text-slate-400">No matching bank found</p>
                  )}
                </div>
              </div>
            )}
          </div>
        </>
      ) : (
        <form onSubmit={handleSubmit} autoComplete="off" className="space-y-4">
          {/* Selected Bank Card Header */}
          <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-blue-200 bg-white px-4 py-3 shadow-sm">
            <div className="flex items-center gap-3">
              <span className={`inline-flex items-center rounded-md border px-2.5 py-1 text-[11px] font-extrabold ${
                selectedBank.accent || 'bg-blue-50 text-blue-700 border-blue-200'
              }`}>
                {selectedBank.code}
              </span>
              <div>
                <p className="text-sm font-extrabold text-slate-900">{selectedBank.name}</p>
                <p className="text-[11px] text-slate-500">Net Banking Account Verification</p>
              </div>
            </div>
            <button
              type="button"
              onClick={handleChangeBank}
              className="text-xs font-bold text-blue-600 hover:text-blue-700 hover:underline cursor-pointer"
            >
              Change Bank
            </button>
          </div>

          {/* Bank Account Fields */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="sm:col-span-2">
              <label className="text-xs font-bold text-slate-700" htmlFor="te-nb-holder">
                Account Holder Name
              </label>
              <input
                id="te-nb-holder"
                type="text"
                autoComplete="off"
                placeholder="e.g. Aarav Kulkarni"
                value={form.accountHolder}
                onChange={(e) =>
                  setForm((prev) => ({
                    ...prev,
                    accountHolder: e.target.value.replace(/[^A-Za-z ]/g, ''),
                  }))
                }
                onBlur={() => handleTouch('accountHolder')}
                className={inputCls(touched.accountHolder && errors.accountHolder)}
              />
              {touched.accountHolder && errors.accountHolder && (
                <p className="mt-1 text-[11px] font-semibold text-rose-600">{errors.accountHolder}</p>
              )}
            </div>

            <div>
              <label className="text-xs font-bold text-slate-700" htmlFor="te-nb-acct">
                Account Number / Customer ID
              </label>
              <div className="relative">
                <input
                  id="te-nb-acct"
                  type={showAcct ? 'text' : 'password'}
                  autoComplete="off"
                  maxLength={20}
                  placeholder="Min 8 digits / chars"
                  value={form.accountNumber}
                  onChange={(e) =>
                    setForm((prev) => ({
                      ...prev,
                      accountNumber: e.target.value.replace(/[^A-Za-z0-9]/g, ''),
                    }))
                  }
                  onBlur={() => handleTouch('accountNumber')}
                  className={`${inputCls(touched.accountNumber && errors.accountNumber)} font-mono pr-10`}
                />
                <button
                  type="button"
                  onClick={() => setShowAcct((v) => !v)}
                  aria-label={showAcct ? 'Hide account number' : 'Show account number'}
                  className="absolute right-3 top-[54%] -translate-y-1/2 text-slate-400 hover:text-slate-700 cursor-pointer"
                >
                  {showAcct ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                </button>
              </div>
              {touched.accountNumber && errors.accountNumber && (
                <p className="mt-1 text-[11px] font-semibold text-rose-600">{errors.accountNumber}</p>
              )}
            </div>

            <div>
              <label className="text-xs font-bold text-slate-700" htmlFor="te-nb-ifsc">
                IFSC Code
              </label>
              <input
                id="te-nb-ifsc"
                type="text"
                autoComplete="off"
                maxLength={11}
                placeholder="SBIN0001234"
                value={form.ifsc}
                onChange={(e) =>
                  setForm((prev) => ({
                    ...prev,
                    ifsc: e.target.value.toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 11),
                  }))
                }
                onBlur={() => handleTouch('ifsc')}
                className={`${inputCls(touched.ifsc && errors.ifsc)} font-mono uppercase`}
              />
              {touched.ifsc && errors.ifsc && (
                <p className="mt-1 text-[11px] font-semibold text-rose-600">{errors.ifsc}</p>
              )}
            </div>

            <div className="sm:col-span-2">
              <label className="text-xs font-bold text-slate-700" htmlFor="te-nb-mobile">
                Registered Mobile Number
              </label>
              <div className="flex flex-col sm:flex-row gap-2.5 mt-1">
                <div className="relative flex-1">
                  <span className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-xs font-bold text-slate-500">
                    +91
                  </span>
                  <input
                    id="te-nb-mobile"
                    type="tel"
                    inputMode="numeric"
                    autoComplete="off"
                    maxLength={10}
                    placeholder="9876543210"
                    value={form.mobile}
                    onChange={(e) =>
                      setForm((prev) => ({
                        ...prev,
                        mobile: e.target.value.replace(/\D/g, '').slice(0, 10),
                      }))
                    }
                    onBlur={() => handleTouch('mobile')}
                    className={`w-full rounded-xl border bg-white pl-11 pr-3.5 py-2.5 text-sm font-medium text-slate-900 font-mono tabular-nums focus:outline-none focus:ring-2 transition-colors ${
                      touched.mobile && errors.mobile
                        ? 'border-rose-400 focus:border-rose-500 focus:ring-rose-500/15'
                        : 'border-slate-300 focus:border-blue-500 focus:ring-blue-500/15'
                    }`}
                  />
                </div>
                <button
                  type="button"
                  onClick={handleSendOtp}
                  disabled={!accountDetailsValid}
                  className="inline-flex shrink-0 items-center justify-center gap-1.5 rounded-xl border border-blue-600 bg-blue-50 px-4 py-2.5 text-xs font-extrabold text-blue-700 hover:bg-blue-100 disabled:border-slate-200 disabled:bg-slate-100 disabled:text-slate-400 disabled:cursor-not-allowed transition-colors cursor-pointer"
                >
                  <KeyRound className="h-3.5 w-3.5" />
                  {otpSent ? 'Resend OTP' : 'Send OTP'}
                </button>
              </div>
              {touched.mobile && errors.mobile && (
                <p className="mt-1 text-[11px] font-semibold text-rose-600">{errors.mobile}</p>
              )}
            </div>
          </div>

          {/* OTP Verification Step */}
          {otpSent && (
            <div className="rounded-xl border border-emerald-200 bg-emerald-50/70 p-4 space-y-2">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <label className="inline-flex items-center gap-1.5 text-xs font-bold text-emerald-900" htmlFor="te-nb-otp">
                  <CheckCircle2 className="h-4 w-4 text-emerald-600" />
                  Enter 6-Digit Verification OTP
                </label>
                <span className="text-[11px] font-semibold text-emerald-700">
                  Demo OTP: enter any 6 digits (e.g. 123456)
                </span>
              </div>
              <input
                id="te-nb-otp"
                type="text"
                inputMode="numeric"
                autoComplete="one-time-code"
                maxLength={6}
                placeholder="••••••"
                value={form.otp}
                onChange={(e) =>
                  setForm((prev) => ({
                    ...prev,
                    otp: e.target.value.replace(/\D/g, '').slice(0, 6),
                  }))
                }
                onBlur={() => handleTouch('otp')}
                className="w-full sm:w-52 rounded-xl border border-emerald-300 bg-white px-4 py-2 text-center font-mono text-base font-extrabold tracking-[0.4em] text-slate-900 focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/20 focus:outline-none"
              />
              {touched.otp && errors.otp && (
                <p className="text-[11px] font-semibold text-rose-600">{errors.otp}</p>
              )}
            </div>
          )}

          {/* Final Pay Button */}
          <button
            type="submit"
            disabled={!canPay || submitting}
            className="w-full inline-flex items-center justify-center gap-2 rounded-xl bg-blue-600 px-6 py-3 text-sm font-extrabold text-white shadow-sm hover:bg-blue-700 disabled:bg-slate-300 disabled:text-slate-500 disabled:cursor-not-allowed transition-colors cursor-pointer"
          >
            {submitting ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" /> Verifying with {selectedBank.code}...
              </>
            ) : (
              `Pay ₹${grandTotal.toLocaleString('en-IN')}`
            )}
          </button>

          <p className="flex items-center justify-center gap-1.5 text-[11px] text-slate-500">
            <ShieldCheck className="h-3.5 w-3.5 text-emerald-600 shrink-0" />
            <span>Simulated bank portal for TravelEase booking flow.</span>
          </p>
        </form>
      )}
    </div>
  )
}
