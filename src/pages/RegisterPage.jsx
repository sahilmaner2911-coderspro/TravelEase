import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import {
  User,
  Mail,
  Phone,
  Lock,
  Eye,
  EyeOff,
  Loader2,
  AlertCircle,
  CheckCircle2,
} from 'lucide-react'
import { useAuth } from '../context/AuthContext'
import { useToast } from '../components/ToastProvider'
import { DemoBadge } from '../components/DemoBadge'
import { MEDIA } from '../assets/media'

function getPasswordStrength(pw) {
  let score = 0
  if (pw.length >= 8) score++
  if (/[A-Z]/.test(pw)) score++
  if (/\d/.test(pw)) score++
  if (/[^A-Za-z0-9]/.test(pw)) score++
  return score
}

export function RegisterPage() {
  const [form, setForm] = useState({
    fullName: '',
    email: '',
    phone: '',
    password: '',
    confirmPassword: '',
    acceptTerms: false,
  })
  const [showPass, setShowPass] = useState(false)
  const [forceError, setForceError] = useState(false)
  const [errors, setErrors] = useState({})
  const [serverError, setServerError] = useState('')
  const [loading, setLoading] = useState(false)

  const { register } = useAuth()
  const { pushToast } = useToast()
  const navigate = useNavigate()

  const strength = getPasswordStrength(form.password)
  const strengthLabel = ['Weak', 'Fair', 'Good', 'Strong'][Math.max(0, strength - 1)] || 'Too short'
  const strengthColor = ['bg-rose-500', 'bg-amber-500', 'bg-sky-500', 'bg-emerald-500'][Math.max(0, strength - 1)] || 'bg-slate-200'

  const updateField = (key, value) => {
    setForm((prev) => ({ ...prev, [key]: value }))
    if (errors[key]) setErrors((prev) => ({ ...prev, [key]: '' }))
  }

  const validate = () => {
    const errs = {}
    if (form.fullName.trim().length < 2) errs.fullName = 'Please enter your full name.'
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email.trim()))
      errs.email = 'Please enter a valid email address.'
    if (!/^[6-9]\d{9}$/.test(form.phone.replace(/\s+/g, '')))
      errs.phone = 'Enter a valid 10-digit Indian mobile number.'
    if (form.password.length < 8)
      errs.password = 'Password must be at least 8 characters.'
    if (form.confirmPassword !== form.password)
      errs.confirmPassword = 'Passwords do not match.'
    if (!form.acceptTerms) errs.acceptTerms = 'Please accept the demo terms to continue.'
    setErrors(errs)
    return Object.keys(errs).length === 0
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    setServerError('')
    if (!validate()) return

    setLoading(true)
    try {
      const res = await register({
        fullName: form.fullName.trim(),
        email: form.email.trim(),
        phone: form.phone.trim(),
        password: form.password,
        forceError,
      })
      pushToast(`Account created for ${res.data.user.name}! (${res.source} auth)`, 'success')
      navigate('/')
    } catch (err) {
      setServerError(err.message || 'Registration failed. Please try again.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-[82vh] bg-slate-50 py-10 px-4 sm:px-6 lg:px-8 flex items-center justify-center">
      <div className="w-full max-w-4xl overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-2xl grid grid-cols-1 md:grid-cols-12">
        {/* Visual Side */}
        <div className="relative hidden md:flex md:col-span-5 flex-col justify-between p-8 text-white overflow-hidden">
          <img
            src={MEDIA.jaipur}
            alt="Jaipur palace golden hour"
            className="absolute inset-0 h-full w-full object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-navy-950/90 via-navy-950/55 to-navy-950/40" />
          <div className="relative">
            <DemoBadge variant="glass" label="Demo Registration" />
            <h2 className="mt-4 font-display text-3xl font-extrabold leading-tight">
              Start planning unforgettable India trips.
            </h2>
          </div>
          <div className="relative space-y-2 text-xs text-slate-200">
            <p className="flex items-center gap-2">
              <CheckCircle2 className="h-4 w-4 text-emerald-400 shrink-0" />
              Save demo bookings & mock itineraries locally
            </p>
            <p className="flex items-center gap-2">
              <CheckCircle2 className="h-4 w-4 text-emerald-400 shrink-0" />
              Ready for POST /api/v1/auth/register
            </p>
          </div>
        </div>

        {/* Form Side */}
        <div className="md:col-span-7 p-6 sm:p-10">
          <h1 className="font-display text-2xl sm:text-3xl font-extrabold text-slate-900">
            Create your account
          </h1>
          <p className="mt-1 text-sm text-slate-500">Join TravelEase demo in under a minute</p>

          {serverError && (
            <div
              role="alert"
              className="mt-4 flex items-start gap-2.5 rounded-xl border border-rose-200 bg-rose-50 p-3.5 text-xs font-medium text-rose-800"
            >
              <AlertCircle className="h-4 w-4 shrink-0 text-rose-600 mt-0.5" />
              <span>{serverError}</span>
            </div>
          )}

          <form onSubmit={handleSubmit} noValidate className="mt-5 space-y-3.5">
            <div>
              <label className="text-xs font-bold text-slate-700">Full Name</label>
              <div className="relative mt-1">
                <User className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                <input
                  type="text"
                  value={form.fullName}
                  onChange={(e) => updateField('fullName', e.target.value)}
                  placeholder="Priya Deshmukh"
                  className={`w-full rounded-xl border py-2.5 pl-10 pr-4 text-sm focus:outline-none focus:ring-2 ${
                    errors.fullName
                      ? 'border-rose-400 focus:ring-rose-500/15'
                      : 'border-slate-300 focus:border-blue-500 focus:ring-blue-500/15'
                  }`}
                />
              </div>
              {errors.fullName && <p className="mt-1 text-xs font-semibold text-rose-600">{errors.fullName}</p>}
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="text-xs font-bold text-slate-700">Email</label>
                <div className="relative mt-1">
                  <Mail className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                  <input
                    type="email"
                    value={form.email}
                    onChange={(e) => updateField('email', e.target.value)}
                    placeholder="priya@example.com"
                    className={`w-full rounded-xl border py-2.5 pl-10 pr-3 text-sm focus:outline-none focus:ring-2 ${
                      errors.email
                        ? 'border-rose-400 focus:ring-rose-500/15'
                        : 'border-slate-300 focus:border-blue-500 focus:ring-blue-500/15'
                    }`}
                  />
                </div>
                {errors.email && <p className="mt-1 text-xs font-semibold text-rose-600">{errors.email}</p>}
              </div>

              <div>
                <label className="text-xs font-bold text-slate-700">Mobile (India)</label>
                <div className="relative mt-1">
                  <Phone className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                  <input
                    type="tel"
                    value={form.phone}
                    onChange={(e) => updateField('phone', e.target.value)}
                    placeholder="9876543210"
                    className={`w-full rounded-xl border py-2.5 pl-10 pr-3 text-sm focus:outline-none focus:ring-2 ${
                      errors.phone
                        ? 'border-rose-400 focus:ring-rose-500/15'
                        : 'border-slate-300 focus:border-blue-500 focus:ring-blue-500/15'
                    }`}
                  />
                </div>
                {errors.phone && <p className="mt-1 text-xs font-semibold text-rose-600">{errors.phone}</p>}
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="text-xs font-bold text-slate-700">Password</label>
                <div className="relative mt-1">
                  <Lock className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                  <input
                    type={showPass ? 'text' : 'password'}
                    value={form.password}
                    onChange={(e) => updateField('password', e.target.value)}
                    placeholder="8+ chars, strong"
                    className={`w-full rounded-xl border py-2.5 pl-10 pr-10 text-sm focus:outline-none focus:ring-2 ${
                      errors.password
                        ? 'border-rose-400 focus:ring-rose-500/15'
                        : 'border-slate-300 focus:border-blue-500 focus:ring-blue-500/15'
                    }`}
                  />
                  <button
                    type="button"
                    onClick={() => setShowPass((v) => !v)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 cursor-pointer"
                  >
                    {showPass ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                  </button>
                </div>
                {form.password && (
                  <div className="mt-1.5 flex items-center gap-2">
                    <div className="h-1.5 flex-1 rounded-full bg-slate-200 overflow-hidden">
                      <div
                        className={`h-full transition-all ${strengthColor}`}
                        style={{ width: `${Math.max(15, strength * 25)}%` }}
                      />
                    </div>
                    <span className="text-[10px] font-bold text-slate-500">{strengthLabel}</span>
                  </div>
                )}
                {errors.password && <p className="mt-1 text-xs font-semibold text-rose-600">{errors.password}</p>}
              </div>

              <div>
                <label className="text-xs font-bold text-slate-700">Confirm Password</label>
                <div className="relative mt-1">
                  <Lock className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                  <input
                    type={showPass ? 'text' : 'password'}
                    value={form.confirmPassword}
                    onChange={(e) => updateField('confirmPassword', e.target.value)}
                    placeholder="Re-enter password"
                    className={`w-full rounded-xl border py-2.5 pl-10 pr-3 text-sm focus:outline-none focus:ring-2 ${
                      errors.confirmPassword
                        ? 'border-rose-400 focus:ring-rose-500/15'
                        : 'border-slate-300 focus:border-blue-500 focus:ring-blue-500/15'
                    }`}
                  />
                </div>
                {errors.confirmPassword && (
                  <p className="mt-1 text-xs font-semibold text-rose-600">{errors.confirmPassword}</p>
                )}
              </div>
            </div>

            <div>
              <label className="flex items-start gap-2 text-xs text-slate-600 cursor-pointer">
                <input
                  type="checkbox"
                  checked={form.acceptTerms}
                  onChange={(e) => updateField('acceptTerms', e.target.checked)}
                  className="mt-0.5 accent-blue-600"
                />
                <span>
                  I understand this is a <strong>demo booking UI</strong> using sample data and local mock fallbacks.
                </span>
              </label>
              {errors.acceptTerms && <p className="mt-1 text-xs font-semibold text-rose-600">{errors.acceptTerms}</p>}
            </div>

            <label className="flex items-center gap-2 rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs text-slate-600 cursor-pointer">
              <input
                type="checkbox"
                checked={forceError}
                onChange={(e) => setForceError(e.target.checked)}
                className="accent-rose-600"
              />
              Simulate API 409 conflict error (for testing error state)
            </label>

            <button
              type="submit"
              disabled={loading}
              className="w-full inline-flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-orange-500 to-coral-500 py-3 text-sm font-extrabold text-white shadow-md hover:from-orange-600 hover:to-rose-600 disabled:opacity-60 cursor-pointer"
            >
              {loading ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  Creating Account...
                </>
              ) : (
                'Create Demo Account'
              )}
            </button>
          </form>

          <p className="mt-5 text-center text-sm text-slate-600">
            Already have an account?{' '}
            <Link to="/login" className="font-bold text-blue-600 hover:underline">
              Sign in here
            </Link>
          </p>
        </div>
      </div>
    </div>
  )
}

