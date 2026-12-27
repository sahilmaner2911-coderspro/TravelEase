import { useEffect, useState } from 'react'
import { User, Camera, Save, Loader2, CheckCircle2, Phone, MapPin } from 'lucide-react'
import { ProfileSectionHeader } from './ProfileSectionHeader'

export function PersonalInfoSection({ profile, dataSource, onSave }) {
  const [form, setForm] = useState(profile || {})
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')

  useEffect(() => {
    setForm(profile || {})
  }, [profile])

  const handlePhotoChange = (e) => {
    const file = e.target.files?.[0]
    if (!file) return
    if (file.size > 1.5 * 1024 * 1024) {
      setError('Profile photo must be smaller than 1.5 MB.')
      return
    }
    setError('')
    const reader = new FileReader()
    reader.onload = () => {
      setForm((prev) => ({ ...prev, avatarUrl: String(reader.result || '') }))
    }
    reader.readAsDataURL(file)
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (!form.fullName?.trim()) {
      setError('Full name is required.')
      return
    }
    if (form.email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email.trim())) {
      setError('Please enter a valid email address.')
      return
    }
    setError('')
    setSaving(true)
    try {
      await onSave(form)
    } catch (err) {
      setError(err.message || 'Unable to save profile changes.')
    } finally {
      setSaving(false)
    }
  }

  const fieldClass =
    'mt-1 w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm font-medium text-slate-900 focus:border-blue-500 focus:ring-2 focus:ring-blue-500/15 focus:outline-none'

  return (
    <form onSubmit={handleSubmit} className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm space-y-6">
      <ProfileSectionHeader
        icon={User}
        title="Personal Information"
        subtitle="Keep your profile details accurate for faster bookings and check-ins."
        dataSource={dataSource}
      />

      {/* Photo Upload Row */}
      <div className="flex flex-wrap items-center gap-5 rounded-2xl border border-slate-100 bg-slate-50 p-4">
        <div className="relative h-20 w-20 shrink-0 overflow-hidden rounded-2xl bg-gradient-to-br from-blue-600 to-indigo-600 flex items-center justify-center text-3xl font-extrabold text-white shadow-md">
          {form.avatarUrl ? (
            <img src={form.avatarUrl} alt="Profile preview" className="h-full w-full object-cover" />
          ) : (
            (form.fullName || 'U').charAt(0).toUpperCase()
          )}
        </div>
        <div className="flex-1 min-w-[180px]">
          <p className="text-sm font-bold text-slate-900">Profile Photo</p>
          <p className="text-xs text-slate-500 mt-0.5">PNG or JPG up to 1.5 MB. Shown across your account menu.</p>
          <div className="mt-2.5 flex flex-wrap items-center gap-2">
            <label className="inline-flex items-center gap-1.5 rounded-xl bg-blue-600 px-3.5 py-1.5 text-xs font-bold text-white hover:bg-blue-700 cursor-pointer">
              <Camera className="h-3.5 w-3.5" /> Upload Photo
              <input type="file" accept="image/png,image/jpeg,image/webp" className="hidden" onChange={handlePhotoChange} />
            </label>
            {form.avatarUrl && (
              <button
                type="button"
                onClick={() => setForm((prev) => ({ ...prev, avatarUrl: '' }))}
                className="rounded-xl border border-slate-300 px-3 py-1.5 text-xs font-semibold text-slate-600 hover:bg-slate-100 cursor-pointer"
              >
                Remove
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Basic Details */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <label className="block">
          <span className="text-xs font-bold text-slate-700">Full Name *</span>
          <input
            type="text"
            value={form.fullName || ''}
            onChange={(e) => setForm((f) => ({ ...f, fullName: e.target.value }))}
            className={fieldClass}
          />
        </label>
        <label className="block">
          <span className="text-xs font-bold text-slate-700">Display Name</span>
          <input
            type="text"
            value={form.displayName || ''}
            onChange={(e) => setForm((f) => ({ ...f, displayName: e.target.value }))}
            placeholder="How should we greet you?"
            className={fieldClass}
          />
        </label>
        <label className="block">
          <span className="flex items-center gap-1.5 text-xs font-bold text-slate-700">
            Email Address
            {form.emailVerified && <CheckCircle2 className="h-3.5 w-3.5 text-emerald-600" />}
          </span>
          <input
            type="email"
            value={form.email || ''}
            onChange={(e) => setForm((f) => ({ ...f, email: e.target.value }))}
            className={fieldClass}
          />
        </label>
        <label className="block">
          <span className="flex items-center gap-1.5 text-xs font-bold text-slate-700">
            <Phone className="h-3.5 w-3.5 text-slate-400" /> Mobile Number
          </span>
          <input
            type="tel"
            value={form.phone || ''}
            onChange={(e) => setForm((f) => ({ ...f, phone: e.target.value }))}
            placeholder="+91 98765 43210"
            className={fieldClass}
          />
        </label>
        <label className="block">
          <span className="text-xs font-bold text-slate-700">Date of Birth</span>
          <input
            type="date"
            value={form.dateOfBirth || ''}
            onChange={(e) => setForm((f) => ({ ...f, dateOfBirth: e.target.value }))}
            className={fieldClass}
          />
        </label>
        <label className="block">
          <span className="text-xs font-bold text-slate-700">Gender</span>
          <select
            value={form.gender || 'Prefer not to say'}
            onChange={(e) => setForm((f) => ({ ...f, gender: e.target.value }))}
            className={fieldClass}
          >
            <option>Prefer not to say</option>
            <option>Female</option>
            <option>Male</option>
            <option>Non-binary</option>
          </select>
        </label>
      </div>

      <label className="block">
        <span className="text-xs font-bold text-slate-700">Traveler Bio</span>
        <textarea
          rows={2}
          value={form.bio || ''}
          onChange={(e) => setForm((f) => ({ ...f, bio: e.target.value }))}
          placeholder="Tell us what kind of trips you enjoy (e.g., coastal cafes, heritage cities, mountain treks)..."
          className={fieldClass}
        />
      </label>

      {/* Address */}
      <div className="border-t border-slate-100 pt-5">
        <h3 className="flex items-center gap-1.5 text-sm font-extrabold text-slate-900 mb-3">
          <MapPin className="h-4 w-4 text-blue-600" /> Address &amp; Emergency Contact
        </h3>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <label className="block sm:col-span-2">
            <span className="text-xs font-bold text-slate-700">Street Address</span>
            <input
              type="text"
              value={form.addressLine || ''}
              onChange={(e) => setForm((f) => ({ ...f, addressLine: e.target.value }))}
              className={fieldClass}
            />
          </label>
          <label className="block">
            <span className="text-xs font-bold text-slate-700">City</span>
            <input
              type="text"
              value={form.city || ''}
              onChange={(e) => setForm((f) => ({ ...f, city: e.target.value }))}
              className={fieldClass}
            />
          </label>
          <label className="block">
            <span className="text-xs font-bold text-slate-700">State / Province</span>
            <input
              type="text"
              value={form.state || ''}
              onChange={(e) => setForm((f) => ({ ...f, state: e.target.value }))}
              className={fieldClass}
            />
          </label>
          <label className="block">
            <span className="text-xs font-bold text-slate-700">Country</span>
            <input
              type="text"
              value={form.country || 'India'}
              onChange={(e) => setForm((f) => ({ ...f, country: e.target.value }))}
              className={fieldClass}
            />
          </label>
          <label className="block">
            <span className="text-xs font-bold text-slate-700">Postal Code</span>
            <input
              type="text"
              value={form.postalCode || ''}
              onChange={(e) => setForm((f) => ({ ...f, postalCode: e.target.value }))}
              className={fieldClass}
            />
          </label>
          <label className="block">
            <span className="text-xs font-bold text-slate-700">Emergency Contact Name</span>
            <input
              type="text"
              value={form.emergencyContactName || ''}
              onChange={(e) => setForm((f) => ({ ...f, emergencyContactName: e.target.value }))}
              className={fieldClass}
            />
          </label>
          <label className="block">
            <span className="text-xs font-bold text-slate-700">Emergency Contact Phone</span>
            <input
              type="tel"
              value={form.emergencyContactPhone || ''}
              onChange={(e) => setForm((f) => ({ ...f, emergencyContactPhone: e.target.value }))}
              className={fieldClass}
            />
          </label>
        </div>
      </div>

      {error && <p className="text-xs font-semibold text-rose-600" role="alert">{error}</p>}

      <div className="flex justify-end border-t border-slate-100 pt-4">
        <button
          type="submit"
          disabled={saving}
          className="inline-flex items-center gap-2 rounded-xl bg-blue-600 px-6 py-2.5 text-sm font-bold text-white shadow-sm hover:bg-blue-700 disabled:opacity-60 cursor-pointer"
        >
          {saving ? <Loader2 className="h-4 w-4 animate-spin" /> : <Save className="h-4 w-4" />}
          {saving ? 'Saving...' : 'Save Changes'}
        </button>
      </div>
    </form>
  )
}

