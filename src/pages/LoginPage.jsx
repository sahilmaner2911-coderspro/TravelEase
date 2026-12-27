import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import {
  LogIn,
  Mail,
  Lock,
  Eye,
  EyeOff,
  Loader2,
  AlertCircle,
  Info,
  X,
} from 'lucide-react'
import { useAuth } from '../context/AuthContext'
import { useToast } from '../components/ToastProvider'
import { GoogleIcon, FacebookIcon, AppleIcon } from '../components/SocialAuthIcons'
import { ForgotPasswordModal } from '../components/ForgotPasswordModal'

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

const SOCIAL_PROVIDERS = [
  { id: 'google', name: 'Google', icon: GoogleIcon },
  { id: 'facebook', name: 'Facebook', icon: FacebookIcon },
  { id: 'apple', name: 'Apple', icon: AppleIcon },
]

export function LoginPage() {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [fieldErrors, setFieldErrors] = useState({})
  const [submitError, setSubmitError] = useState('')
  const [socialNotice, setSocialNotice] = useState('')
  const [loading, setLoading] = useState(false)
  const [forgotOpen, setForgotOpen] = useState(false)

  const { login } = useAuth()
  const { pushToast } = useToast()
  const navigate = useNavigate()

  const validate = () => {
    const errs = {}
    const trimmedEmail = email.trim()

    if (!trimmedEmail) {
      errs.email = 'Please enter your email address.'
    } else if (!EMAIL_REGEX.test(trimmedEmail)) {
      errs.email = 'Please enter a valid email address.'
    }

    if (!password.trim()) {
      errs.password = 'Please enter your password.'
    }

    setFieldErrors(errs)
    return Object.keys(errs).length === 0
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    setSubmitError('')
    setSocialNotice('')

    if (!validate()) return

    setLoading(true)
    try {
      const res = await login({ email: email.trim(), password })
      const modeLabel = res.source === 'api' ? 'connected API' : 'demo mode'
      pushToast(`Welcome back, ${res.data.user.name}! (Signed in via ${modeLabel})`, 'success')
      navigate('/')
    } catch (err) {
      setSubmitError(err.message || 'Unable to sign in. Please try again.')
    } finally {
      setLoading(false)
    }
  }

  const handleSocialClick = (providerName) => {
    setSubmitError('')
    setSocialNotice(
      `${providerName} sign-in requires OAuth client credentials configured on your backend. No account was signed in.`
    )
    pushToast(`${providerName} OAuth is not configured in demo mode.`, 'info')
  }

  const handleDemoAutofill = () => {
    setEmail('demo.traveler@travelease.in')
    setPassword('Travel@2027')
    setFieldErrors({})
    setSubmitError('')
    setSocialNotice('')
  }

  return (
    <section
      className="relative flex min-h-[calc(100vh-112px)] w-full flex-col items-center justify-center overflow-hidden bg-gradient-to-b from-[#eef4fc] via-[#f7fafe] to-white px-4 py-10 sm:px-6 sm:py-14"
      aria-label="Sign in"
    >
      {/* Subtle ambient background glow matching the light airy reference */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute left-1/2 top-1/2 h-[540px] w-[540px] -translate-x-1/2 -translate-y-1/2 rounded-full bg-sky-200/25 blur-3xl"
      />

      {/* Centered Sign-In Card */}
      <div className="relative w-full max-w-[480px] rounded-[28px] border border-[#dce8f9] bg-gradient-to-b from-[#edf4fe] via-[#fafcff] to-white px-6 pb-8 pt-9 shadow-[0_24px_60px_-24px_rgba(37,99,235,0.16),0_10px_28px_-16px_rgba(15,23,42,0.08)] sm:px-10 sm:pb-10 sm:pt-10 animate-fade-up">
        {/* Top Icon Container */}
        <div className="mx-auto flex h-[68px] w-[68px] items-center justify-center rounded-[20px] border border-slate-100 bg-white shadow-[0_14px_30px_-10px_rgba(15,23,42,0.14),0_4px_10px_-4px_rgba(15,23,42,0.06)]">
          <LogIn className="h-7 w-7 text-[#0f172a]" strokeWidth={2.25} aria-hidden="true" />
        </div>

        {/* Heading & Subtitle */}
        <div className="mt-7 text-center">
          <h1 className="font-display text-[26px] font-bold tracking-[-0.025em] text-[#0b1220] sm:text-[28px]">
            Sign in with email
          </h1>
          <p className="mx-auto mt-2.5 max-w-[340px] text-[15px] leading-[1.5] text-slate-500">
            Welcome back to TravelEase. Sign in to continue your journey.
          </p>
        </div>

        {/* Error / OAuth Placeholder Notices */}
        {submitError && (
          <div
            role="alert"
            className="mt-5 flex items-start gap-2.5 rounded-[14px] border border-rose-200 bg-rose-50 px-3.5 py-3 text-[13px] leading-snug text-rose-800"
          >
            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-rose-600" />
            <span className="flex-1">{submitError}</span>
            <button
              type="button"
              onClick={() => setSubmitError('')}
              className="text-rose-400 hover:text-rose-600 cursor-pointer"
              aria-label="Dismiss error"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        )}

        {socialNotice && (
          <div
            role="status"
            className="mt-5 flex items-start gap-2.5 rounded-[14px] border border-blue-200 bg-blue-50/80 px-3.5 py-3 text-[13px] leading-snug text-slate-700"
          >
            <Info className="mt-0.5 h-4 w-4 shrink-0 text-blue-600" />
            <span className="flex-1">{socialNotice}</span>
            <button
              type="button"
              onClick={() => setSocialNotice('')}
              className="text-slate-400 hover:text-slate-600 cursor-pointer"
              aria-label="Dismiss notice"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        )}

        {/* Form */}
        <form onSubmit={handleSubmit} noValidate className="mt-7">
          <div className="space-y-3.5">
            {/* Email Field */}
            <div>
              <label htmlFor="signin-email" className="sr-only">
                Email address
              </label>
              <div
                className={`flex h-[52px] items-center gap-3 rounded-[14px] border bg-[#f3f5f8] px-4 transition-all duration-200 focus-within:bg-white focus-within:ring-4 ${
                  fieldErrors.email
                    ? 'border-rose-400 focus-within:border-rose-500 focus-within:ring-rose-500/10'
                    : 'border-[#e3e7ed] hover:border-slate-300 focus-within:border-[#3b82f6] focus-within:ring-blue-500/10'
                }`}
              >
                <Mail className="h-[18px] w-[18px] shrink-0 text-slate-400" strokeWidth={1.8} />
                <input
                  id="signin-email"
                  type="email"
                  name="email"
                  autoComplete="email"
                  value={email}
                  onChange={(e) => {
                    setEmail(e.target.value)
                    if (fieldErrors.email) setFieldErrors((prev) => ({ ...prev, email: '' }))
                  }}
                  placeholder="Email"
                  aria-invalid={Boolean(fieldErrors.email)}
                  aria-describedby={fieldErrors.email ? 'signin-email-error' : undefined}
                  className="w-full bg-transparent text-[15px] text-slate-900 placeholder:text-slate-400 focus:outline-none"
                />
              </div>
              {fieldErrors.email && (
                <p id="signin-email-error" className="mt-1.5 pl-1 text-xs font-medium text-rose-600" role="alert">
                  {fieldErrors.email}
                </p>
              )}
            </div>

            {/* Password Field */}
            <div>
              <label htmlFor="signin-password" className="sr-only">
                Password
              </label>
              <div
                className={`flex h-[52px] items-center gap-3 rounded-[14px] border bg-[#f3f5f8] px-4 transition-all duration-200 focus-within:bg-white focus-within:ring-4 ${
                  fieldErrors.password
                    ? 'border-rose-400 focus-within:border-rose-500 focus-within:ring-rose-500/10'
                    : 'border-[#e3e7ed] hover:border-slate-300 focus-within:border-[#3b82f6] focus-within:ring-blue-500/10'
                }`}
              >
                <Lock className="h-[18px] w-[18px] shrink-0 text-slate-400" strokeWidth={1.8} />
                <input
                  id="signin-password"
                  type={showPassword ? 'text' : 'password'}
                  name="password"
                  autoComplete="current-password"
                  value={password}
                  onChange={(e) => {
                    setPassword(e.target.value)
                    if (fieldErrors.password) setFieldErrors((prev) => ({ ...prev, password: '' }))
                  }}
                  placeholder="Password"
                  aria-invalid={Boolean(fieldErrors.password)}
                  aria-describedby={fieldErrors.password ? 'signin-password-error' : undefined}
                  className="w-full bg-transparent text-[15px] text-slate-900 placeholder:text-slate-400 focus:outline-none"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((prev) => !prev)}
                  className="rounded-lg p-1 text-slate-400 transition-colors hover:text-slate-700 cursor-pointer"
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                >
                  {showPassword ? (
                    <EyeOff className="h-[18px] w-[18px]" strokeWidth={1.8} />
                  ) : (
                    <Eye className="h-[18px] w-[18px]" strokeWidth={1.8} />
                  )}
                </button>
              </div>
              {fieldErrors.password && (
                <p id="signin-password-error" className="mt-1.5 pl-1 text-xs font-medium text-rose-600" role="alert">
                  {fieldErrors.password}
                </p>
              )}
            </div>
          </div>

          {/* Forgot Password */}
          <div className="mt-2.5 flex justify-end">
            <button
              type="button"
              onClick={() => setForgotOpen(true)}
              className="text-[13.5px] font-semibold text-[#0b1220] transition-colors hover:text-blue-600 cursor-pointer"
            >
              Forgot password?
            </button>
          </div>

          {/* Primary Submit Button */}
          <button
            type="submit"
            disabled={loading}
            className="mt-5 flex h-[52px] w-full items-center justify-center gap-2 rounded-[14px] bg-gradient-to-b from-[#2c384e] via-[#1c2638] to-[#0f172a] text-[15.5px] font-semibold text-white shadow-[0_14px_24px_-12px_rgba(15,23,42,0.55)] transition-all duration-200 hover:from-[#36445f] hover:via-[#232f45] hover:to-[#121c33] hover:shadow-[0_16px_28px_-12px_rgba(15,23,42,0.6)] active:scale-[0.99] disabled:cursor-not-allowed disabled:opacity-70 cursor-pointer"
          >
            {loading ? (
              <>
                <Loader2 className="h-4.5 w-4.5 animate-spin" />
                Signing in...
              </>
            ) : (
              'Get Started'
            )}
          </button>
        </form>

        {/* Dotted Divider */}
        <div className="my-6 flex items-center gap-3" aria-hidden="true">
          <span className="flex-1 border-t border-dotted border-slate-300" />
          <span className="text-[13px] font-medium text-slate-400 whitespace-nowrap">
            Or sign in with
          </span>
          <span className="flex-1 border-t border-dotted border-slate-300" />
        </div>

        {/* Social Login Buttons */}
        <div className="grid grid-cols-3 gap-3.5">
          {SOCIAL_PROVIDERS.map(({ id, name, icon: Icon }) => (
            <button
              key={id}
              type="button"
              onClick={() => handleSocialClick(name)}
              aria-label={`Sign in with ${name}`}
              title={`${name} OAuth (requires configuration)`}
              className="flex h-[52px] items-center justify-center rounded-[14px] border border-slate-200/90 bg-white shadow-[0_2px_8px_-4px_rgba(15,23,42,0.08)] transition-all duration-200 hover:-translate-y-0.5 hover:border-slate-300 hover:bg-slate-50/80 hover:shadow-[0_6px_14px_-6px_rgba(15,23,42,0.12)] active:translate-y-0 cursor-pointer"
            >
              <Icon className="h-[22px] w-[22px]" />
            </button>
          ))}
        </div>
      </div>

      {/* Unobtrusive Footer Links Outside Card to Preserve Screenshot Fidelity */}
      <div className="relative mt-6 flex flex-wrap items-center justify-center gap-x-4 gap-y-2 text-xs text-slate-500">
        <span>
          New to TravelEase?{' '}
          <Link to="/register" className="font-semibold text-blue-600 hover:underline">
            Create an account
          </Link>
        </span>
        <span className="hidden sm:inline text-slate-300">•</span>
        <button
          type="button"
          onClick={handleDemoAutofill}
          className="font-medium text-slate-600 underline decoration-slate-300 underline-offset-2 transition-colors hover:text-blue-600 hover:decoration-blue-400 cursor-pointer"
        >
          Fill demo credentials
        </button>
        <span className="hidden sm:inline text-slate-300">•</span>
        <span className="inline-flex items-center rounded-full border border-amber-200/80 bg-amber-50 px-2 py-0.5 text-[11px] font-medium text-amber-800">
          Demo fallback active
        </span>
      </div>

      <ForgotPasswordModal
        open={forgotOpen}
        initialEmail={email}
        onClose={() => setForgotOpen(false)}
      />
    </section>
  )
}
