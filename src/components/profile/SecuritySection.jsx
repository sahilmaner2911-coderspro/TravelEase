import { useState } from 'react'
import { Shield, Lock, Smartphone, Laptop, CheckCircle2, LogOut, AlertTriangle } from 'lucide-react'
import { ProfileSectionHeader } from './ProfileSectionHeader'

export function SecuritySection({ profile, onToggle2FA, onLogout, pushToast }) {
  const [pwForm, setPwForm] = useState({ current: '', next: '', confirm: '' })
  const [pwError, setPwError] = useState('')
  const [sessions, setSessions] = useState([
    { id: 'sess-current', device: 'This browser session', location: 'Current device', lastActive: 'Active now', current: true },
    { id: 'sess-mobile', device: 'TravelEase Mobile Web', location: 'India', lastActive: '2 days ago', current: false },
  ])

  const handlePasswordSubmit = (e) => {
    e.preventDefault()
    if (!pwForm.current || !pwForm.next) {
      setPwError('Please fill in current and new password fields.')
      return
    }
    if (pwForm.next.length < 8) {
      setPwError('New password must be at least 8 characters long.')
      return
    }
    if (pwForm.next !== pwForm.confirm) {
      setPwError('New passwords do not match.')
      return
    }
    setPwError('')
    setPwForm({ current: '', next: '', confirm: '' })
    pushToast?.('Password change validated (connect Spring Security backend to persist).', 'success')
  }

  const revokeSession = (id) => {
    setSessions((prev) => prev.filter((s) => s.id !== id))
    pushToast?.('Session revoked locally.', 'info')
  }

  const inputCls =
    'mt-1 w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm focus:border-blue-500 focus:outline-none'

  return (
    <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm space-y-6">
      <ProfileSectionHeader
        icon={Shield}
        title="Login & Security"
        subtitle="Protect your account with password updates, two-factor authentication, and session control."
      />

      {/* 2FA Toggle */}
      <div className="rounded-2xl border border-slate-200 bg-slate-50 p-4 flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-start gap-3">
          <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-indigo-50 text-indigo-600">
            <Smartphone className="h-5 w-5" />
          </span>
          <div>
            <div className="flex items-center gap-2">
              <h3 className="text-sm font-extrabold text-slate-900">Two-Factor Authentication (2FA)</h3>
              <span className={`rounded-full px-2 py-0.5 text-[10px] font-bold ${
                profile?.twoFactorEnabled ? 'bg-emerald-100 text-emerald-700' : 'bg-slate-200 text-slate-600'
              }`}>
                {profile?.twoFactorEnabled ? 'Enabled' : 'Disabled'}
              </span>
            </div>
            <p className="text-xs text-slate-500 mt-0.5">
              Require a verification code on new sign-ins (UI preference stored; SMS/TOTP activates with Spring Security).
            </p>
          </div>
        </div>
        <button
          type="button"
          onClick={onToggle2FA}
          className={`rounded-xl px-4 py-2 text-xs font-bold transition-colors cursor-pointer ${
            profile?.twoFactorEnabled
              ? 'border border-rose-200 bg-rose-50 text-rose-700 hover:bg-rose-100'
              : 'bg-indigo-600 text-white hover:bg-indigo-700'
          }`}
        >
          {profile?.twoFactorEnabled ? 'Disable 2FA' : 'Enable 2FA'}
        </button>
      </div>

      {/* Password Form */}
      <form onSubmit={handlePasswordSubmit} className="border-t border-slate-100 pt-5 space-y-4">
        <h3 className="flex items-center gap-1.5 text-sm font-extrabold text-slate-900">
          <Lock className="h-4 w-4 text-blue-600" /> Change Password
        </h3>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          <label className="block">
            <span className="text-xs font-bold text-slate-700">Current Password</span>
            <input type="password" value={pwForm.current} onChange={(e) => setPwForm((f) => ({ ...f, current: e.target.value }))} className={inputCls} />
          </label>
          <label className="block">
            <span className="text-xs font-bold text-slate-700">New Password</span>
            <input type="password" value={pwForm.next} onChange={(e) => setPwForm((f) => ({ ...f, next: e.target.value }))} className={inputCls} />
          </label>
          <label className="block">
            <span className="text-xs font-bold text-slate-700">Confirm Password</span>
            <input type="password" value={pwForm.confirm} onChange={(e) => setPwForm((f) => ({ ...f, confirm: e.target.value }))} className={inputCls} />
          </label>
        </div>
        {pwError && <p className="text-xs font-semibold text-rose-600">{pwError}</p>}
        <button type="submit" className="rounded-xl bg-blue-600 px-5 py-2 text-xs font-bold text-white hover:bg-blue-700 cursor-pointer">
          Update Password
        </button>
      </form>

      {/* Active Sessions */}
      <div className="border-t border-slate-100 pt-5 space-y-3">
        <div className="flex items-center justify-between">
          <h3 className="flex items-center gap-1.5 text-sm font-extrabold text-slate-900">
            <Laptop className="h-4 w-4 text-slate-600" /> Active Sessions
          </h3>
          <span className="text-[11px] text-slate-400">Preview list</span>
        </div>
        {sessions.map((sess) => (
          <div key={sess.id} className="rounded-2xl border border-slate-200 p-3.5 flex flex-wrap items-center justify-between gap-2">
            <div>
              <p className="text-sm font-bold text-slate-900 flex items-center gap-2">
                {sess.device}
                {sess.current && (
                  <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2 py-0.5 text-[10px] font-bold text-emerald-700">
                    <CheckCircle2 className="h-3 w-3" /> Current
                  </span>
                )}
              </p>
              <p className="text-xs text-slate-500">{sess.location} · {sess.lastActive}</p>
            </div>
            {!sess.current && (
              <button
                type="button"
                onClick={() => revokeSession(sess.id)}
                className="rounded-lg border border-rose-200 bg-rose-50 px-3 py-1.5 text-xs font-bold text-rose-700 hover:bg-rose-100 cursor-pointer"
              >
                Revoke
              </button>
            )}
          </div>
        ))}
      </div>

      {/* Sign out */}
      <div className="border-t border-slate-100 pt-5 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2 text-xs text-slate-500">
          <AlertTriangle className="h-4 w-4 text-amber-500" />
          <span>Always sign out when using a shared computer.</span>
        </div>
        <button
          type="button"
          onClick={onLogout}
          className="inline-flex items-center gap-1.5 rounded-xl border border-rose-200 bg-rose-50 px-4 py-2 text-xs font-bold text-rose-700 hover:bg-rose-100 cursor-pointer"
        >
          <LogOut className="h-3.5 w-3.5" /> Sign Out Now
        </button>
      </div>
    </div>
  )
}

