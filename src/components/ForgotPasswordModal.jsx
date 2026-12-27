import { useEffect, useState } from 'react'
import { X, Mail, Info, Loader2, CheckCircle2 } from 'lucide-react'

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

export function ForgotPasswordModal({ open, initialEmail = '', onClose }) {
  const [email, setEmail] = useState(initialEmail)
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)
  const [submitted, setSubmitted] = useState(false)

  useEffect(() => {
    if (open) {
      setEmail(initialEmail)
      setError('')
      setSubmitted(false)
    }
  }, [open, initialEmail])

  useEffect(() => {
    if (!open) return
    const onKeyDown = (e) => {
      if (e.key === 'Escape') onClose()
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [open, onClose])

  if (!open) return null

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (!email.trim()) {
      setError('Please enter your email address.')
      return
    }
    if (!EMAIL_RE.test(email.trim())) {
      setError('Please enter a valid email address.')
      return
    }
    setError('')
    setLoading(true)
    await new Promise((resolve) => setTimeout(resolve, 550))
    setLoading(false)
    setSubmitted(true)
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/45 backdrop-blur-sm p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="forgot-password-title"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose()
      }}
    >
      <div className="w-full max-w-[420px] rounded-[24px] border border-[#dce8f9] bg-white p-6 sm:p-7 shadow-[0_24px_60px_-20px_rgba(15,23,42,0.22)] animate-fade-up">
        <div className="flex items-start justify-between gap-3">
          <div>
            <h2
              id="forgot-password-title"
              className="font-display text-xl font-bold tracking-tight text-slate-900"
            >
              Reset your password
            </h2>
            <p className="mt-1 text-sm text-slate-500">
              Enter your TravelEase account email to request a reset link.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-xl p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-700 transition-colors cursor-pointer"
            aria-label="Close reset password dialog"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {submitted ? (
          <div className="mt-5 space-y-4">
            <div className="flex items-start gap-3 rounded-2xl border border-emerald-200 bg-emerald-50/80 p-4 text-sm text-emerald-900">
              <CheckCircle2 className="h-5 w-5 shrink-0 text-emerald-600 mt-0.5" />
              <div>
                <p className="font-semibold">Demo reset flow completed</p>
                <p className="mt-1 text-xs leading-relaxed text-emerald-800">
                  No email was actually sent because the Spring Boot password-reset endpoint is not connected yet. When configured, a reset link will be sent to <span className="font-semibold">{email.trim()}</span>.
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={onClose}
              className="h-11 w-full rounded-[12px] bg-gradient-to-b from-[#2b374d] to-[#0f172a] text-sm font-semibold text-white hover:from-[#33415a] hover:to-[#111b30] transition-all cursor-pointer"
            >
              Back to Sign In
            </button>
          </div>
        ) : (
          <form onSubmit={handleSubmit} noValidate className="mt-5 space-y-4">
            <div>
              <label htmlFor="reset-email" className="sr-only">
                Email address
              </label>
              <div
                className={`flex h-12 items-center gap-3 rounded-[14px] border bg-[#f4f6f8] px-4 transition-all focus-within:bg-white focus-within:ring-4 ${
                  error
                    ? 'border-rose-400 focus-within:border-rose-500 focus-within:ring-rose-500/10'
                    : 'border-[#e3e7ed] hover:border-slate-300 focus-within:border-blue-500 focus-within:ring-blue-500/10'
                }`}
              >
                <Mail className="h-[18px] w-[18px] shrink-0 text-slate-400" />
                <input
                  id="reset-email"
                  type="email"
                  value={email}
                  onChange={(e) => {
                    setEmail(e.target.value)
                    if (error) setError('')
                  }}
                  placeholder="Email"
                  autoComplete="email"
                  className="w-full bg-transparent text-[15px] text-slate-900 placeholder:text-slate-400 focus:outline-none"
                />
              </div>
              {error && (
                <p className="mt-1.5 text-xs font-medium text-rose-600" role="alert">
                  {error}
                </p>
              )}
            </div>

            <div className="flex items-start gap-2 rounded-xl border border-amber-200/80 bg-amber-50/70 px-3 py-2.5 text-[11.5px] leading-snug text-amber-800">
              <Info className="h-4 w-4 shrink-0 text-amber-600 mt-0.5" />
              <span>
                Frontend demo mode: real reset emails require connecting <code className="font-semibold">POST /api/v1/auth/forgot-password</code>.
              </span>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="flex h-12 w-full items-center justify-center gap-2 rounded-[14px] bg-gradient-to-b from-[#2b374d] via-[#1c2638] to-[#0f172a] text-[15px] font-semibold text-white shadow-[0_10px_20px_-10px_rgba(15,23,42,0.5)] hover:from-[#33415a] hover:to-[#111b30] disabled:opacity-65 transition-all cursor-pointer"
            >
              {loading ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  Sending request...
                </>
              ) : (
                'Send Reset Link'
              )}
            </button>
          </form>
        )}
      </div>
    </div>
  )
}

