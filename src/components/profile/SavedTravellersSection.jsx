import { useState } from 'react'
import { Users, Plus, Trash2, Edit2, X, Save, ShieldCheck } from 'lucide-react'
import { EmptyState } from '../StateViews'
import { ProfileSectionHeader } from './ProfileSectionHeader'

const EMPTY_FORM = {
  firstName: '',
  lastName: '',
  relation: 'Family',
  dateOfBirth: '',
  gender: 'Prefer not to say',
  nationality: 'India',
  passportLast4: '',
  passportExpiry: '',
  seatPreference: 'Window',
  mealPreference: 'Vegetarian',
}

export function SavedTravellersSection({ travellers, dataSource, onAdd, onUpdate, onDelete }) {
  const [showForm, setShowForm] = useState(false)
  const [editingId, setEditingId] = useState(null)
  const [form, setForm] = useState(EMPTY_FORM)
  const [error, setError] = useState('')

  const openAdd = () => {
    setEditingId(null)
    setForm(EMPTY_FORM)
    setError('')
    setShowForm(true)
  }

  const openEdit = (t) => {
    setEditingId(t.id)
    setForm({ ...EMPTY_FORM, ...t })
    setError('')
    setShowForm(true)
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (!form.firstName.trim() || !form.lastName.trim()) {
      setError('First name and last name are required.')
      return
    }
    const sanitized = {
      ...form,
      passportLast4: form.passportLast4 ? form.passportLast4.slice(-4).toUpperCase() : '',
    }
    if (editingId) {
      await onUpdate(editingId, sanitized)
    } else {
      await onAdd(sanitized)
    }
    setShowForm(false)
    setEditingId(null)
    setForm(EMPTY_FORM)
  }

  const inputCls =
    'mt-1 w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm focus:border-blue-500 focus:outline-none'

  return (
    <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm space-y-5">
      <ProfileSectionHeader
        icon={Users}
        title="Saved Travellers"
        subtitle="Store passenger details securely for one-tap autofill at checkout."
        dataSource={dataSource}
        actions={
          <button
            type="button"
            onClick={openAdd}
            className="inline-flex items-center gap-1.5 rounded-xl bg-blue-600 px-3.5 py-2 text-xs font-bold text-white hover:bg-blue-700 cursor-pointer"
          >
            <Plus className="h-3.5 w-3.5" /> Add Traveller
          </button>
        }
      />

      <div className="flex items-center gap-2 rounded-xl bg-emerald-50 border border-emerald-200 px-3.5 py-2.5 text-xs text-emerald-800">
        <ShieldCheck className="h-4 w-4 shrink-0 text-emerald-600" />
        <span>For privacy, we only store the last 4 characters of any passport number.</span>
      </div>

      {showForm && (
        <form onSubmit={handleSubmit} className="rounded-2xl border border-blue-200 bg-blue-50/40 p-5 space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="font-display text-base font-extrabold text-slate-900">
              {editingId ? 'Edit Traveller' : 'Add New Traveller'}
            </h3>
            <button type="button" onClick={() => setShowForm(false)} className="text-slate-400 hover:text-slate-700 cursor-pointer">
              <X className="h-4 w-4" />
            </button>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <label className="block">
              <span className="text-xs font-bold text-slate-700">First Name *</span>
              <input value={form.firstName} onChange={(e) => setForm((f) => ({ ...f, firstName: e.target.value }))} className={inputCls} />
            </label>
            <label className="block">
              <span className="text-xs font-bold text-slate-700">Last Name *</span>
              <input value={form.lastName} onChange={(e) => setForm((f) => ({ ...f, lastName: e.target.value }))} className={inputCls} />
            </label>
            <label className="block">
              <span className="text-xs font-bold text-slate-700">Relation</span>
              <select value={form.relation} onChange={(e) => setForm((f) => ({ ...f, relation: e.target.value }))} className={inputCls}>
                <option>Family</option>
                <option>Spouse</option>
                <option>Child</option>
                <option>Friend</option>
                <option>Colleague</option>
              </select>
            </label>
            <label className="block">
              <span className="text-xs font-bold text-slate-700">Date of Birth</span>
              <input type="date" value={form.dateOfBirth} onChange={(e) => setForm((f) => ({ ...f, dateOfBirth: e.target.value }))} className={inputCls} />
            </label>
            <label className="block">
              <span className="text-xs font-bold text-slate-700">Gender</span>
              <select value={form.gender} onChange={(e) => setForm((f) => ({ ...f, gender: e.target.value }))} className={inputCls}>
                <option>Prefer not to say</option>
                <option>Female</option>
                <option>Male</option>
                <option>Non-binary</option>
              </select>
            </label>
            <label className="block">
              <span className="text-xs font-bold text-slate-700">Nationality</span>
              <input value={form.nationality} onChange={(e) => setForm((f) => ({ ...f, nationality: e.target.value }))} className={inputCls} />
            </label>
            <label className="block">
              <span className="text-xs font-bold text-slate-700">Passport (Last 4 only)</span>
              <input
                maxLength={4}
                placeholder="e.g. 4821"
                value={form.passportLast4}
                onChange={(e) => setForm((f) => ({ ...f, passportLast4: e.target.value }))}
                className={inputCls}
              />
            </label>
            <label className="block">
              <span className="text-xs font-bold text-slate-700">Seat Preference</span>
              <select value={form.seatPreference} onChange={(e) => setForm((f) => ({ ...f, seatPreference: e.target.value }))} className={inputCls}>
                <option>Window</option>
                <option>Aisle</option>
                <option>Middle</option>
                <option>Any</option>
              </select>
            </label>
            <label className="block">
              <span className="text-xs font-bold text-slate-700">Meal Preference</span>
              <select value={form.mealPreference} onChange={(e) => setForm((f) => ({ ...f, mealPreference: e.target.value }))} className={inputCls}>
                <option>Vegetarian</option>
                <option>Non-Vegetarian</option>
                <option>Vegan</option>
                <option>Jain</option>
                <option>No Preference</option>
              </select>
            </label>
          </div>
          {error && <p className="text-xs font-semibold text-rose-600">{error}</p>}
          <div className="flex justify-end gap-2">
            <button type="button" onClick={() => setShowForm(false)} className="rounded-xl border border-slate-300 px-4 py-2 text-xs font-bold text-slate-700 cursor-pointer">
              Cancel
            </button>
            <button type="submit" className="inline-flex items-center gap-1.5 rounded-xl bg-blue-600 px-4 py-2 text-xs font-bold text-white hover:bg-blue-700 cursor-pointer">
              <Save className="h-3.5 w-3.5" /> Save Traveller
            </button>
          </div>
        </form>
      )}

      {travellers.length === 0 ? (
        <EmptyState
          title="No saved travellers yet"
          description="Add family members, friends, or colleagues to breeze through future flight, train, and bus checkouts."
          actionLabel="Add First Traveller"
          onAction={openAdd}
        />
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {travellers.map((t) => (
            <div key={t.id} className="rounded-2xl border border-slate-200 p-4 flex items-start justify-between gap-3">
              <div className="flex items-start gap-3">
                <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-indigo-50 text-indigo-700 font-extrabold text-sm">
                  {(t.firstName || 'T').charAt(0).toUpperCase()}
                </span>
                <div>
                  <div className="flex items-center gap-2">
                    <h3 className="font-bold text-sm text-slate-900">{t.firstName} {t.lastName}</h3>
                    <span className="rounded-full bg-slate-100 px-2 py-0.5 text-[10px] font-bold text-slate-600">{t.relation}</span>
                  </div>
                  <p className="text-xs text-slate-500 mt-0.5">
                    {t.nationality || 'India'} · Seat: {t.seatPreference} · Meal: {t.mealPreference}
                  </p>
                  {t.passportLast4 && (
                    <p className="text-[11px] font-mono text-slate-500 mt-1">Passport: •••• {t.passportLast4}</p>
                  )}
                </div>
              </div>
              <div className="flex items-center gap-1">
                <button
                  type="button"
                  onClick={() => openEdit(t)}
                  aria-label={`Edit ${t.firstName}`}
                  className="rounded-lg p-1.5 text-slate-400 hover:bg-blue-50 hover:text-blue-600 cursor-pointer"
                >
                  <Edit2 className="h-3.5 w-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() => onDelete(t.id)}
                  aria-label={`Remove ${t.firstName}`}
                  className="rounded-lg p-1.5 text-slate-400 hover:bg-rose-50 hover:text-rose-600 cursor-pointer"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}

