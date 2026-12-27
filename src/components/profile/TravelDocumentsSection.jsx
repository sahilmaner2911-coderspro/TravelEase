import { useState } from 'react'
import { FileText, Plus, Trash2, Eye, EyeOff, ShieldAlert, X, CheckCircle2, AlertTriangle } from 'lucide-react'
import { EmptyState } from '../StateViews'
import { ProfileSectionHeader } from './ProfileSectionHeader'

const DOC_TYPES = ['Passport', 'Visa', 'National ID / Aadhaar', 'Driving License', 'Travel Insurance']

function maskDocNumber(raw) {
  const clean = String(raw || '').replace(/\s+/g, '')
  if (clean.length <= 4) return clean ? `•••• ${clean}` : '••••'
  return `•••• •••• ${clean.slice(-4).toUpperCase()}`
}

function getExpiryStatus(expiryDate) {
  if (!expiryDate) return { label: 'No expiry', tone: 'bg-slate-100 text-slate-600' }
  const exp = new Date(expiryDate)
  if (Number.isNaN(exp.getTime())) return { label: 'Check date', tone: 'bg-slate-100 text-slate-600' }
  const days = Math.ceil((exp - new Date()) / (1000 * 60 * 60 * 24))
  if (days < 0) return { label: 'Expired', tone: 'bg-rose-50 text-rose-700 border border-rose-200', warn: true }
  if (days <= 180) return { label: `Expiring in ${days}d`, tone: 'bg-amber-50 text-amber-800 border border-amber-200', warn: true }
  return { label: 'Valid', tone: 'bg-emerald-50 text-emerald-700 border border-emerald-200' }
}

export function TravelDocumentsSection({ documents, dataSource, onAdd, onDelete }) {
  const [showForm, setShowForm] = useState(false)
  const [revealedIds, setRevealedIds] = useState(new Set())
  const [form, setForm] = useState({
    docType: 'Passport',
    holderName: '',
    issuingCountry: 'India',
    rawNumber: '',
    expiryDate: '',
  })
  const [error, setError] = useState('')

  const toggleReveal = (id) => {
    setRevealedIds((prev) => {
      const next = new Set(prev)
      if (next.has(id)) next.delete(id)
      else next.add(id)
      return next
    })
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (!form.holderName.trim() || !form.rawNumber.trim()) {
      setError('Holder name and document number are required.')
      return
    }
    setError('')
    await onAdd({
      docType: form.docType,
      holderName: form.holderName.trim(),
      issuingCountry: form.issuingCountry.trim() || 'India',
      maskedNumber: maskDocNumber(form.rawNumber),
      expiryDate: form.expiryDate,
    })
    setForm({ docType: 'Passport', holderName: '', issuingCountry: 'India', rawNumber: '', expiryDate: '' })
    setShowForm(false)
  }

  const inputCls =
    'mt-1 w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm focus:border-blue-500 focus:outline-none'

  return (
    <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm space-y-5">
      <ProfileSectionHeader
        icon={FileText}
        title="Travel Documents"
        subtitle="Track passport, visa, and ID expiry dates before every domestic or international trip."
        dataSource={dataSource}
        actions={
          <button
            type="button"
            onClick={() => setShowForm((v) => !v)}
            className="inline-flex items-center gap-1.5 rounded-xl bg-blue-600 px-3.5 py-2 text-xs font-bold text-white hover:bg-blue-700 cursor-pointer"
          >
            <Plus className="h-3.5 w-3.5" /> Add Document
          </button>
        }
      />

      <div className="flex items-start gap-2 rounded-xl border border-amber-200 bg-amber-50 p-3 text-xs text-amber-900">
        <ShieldAlert className="h-4 w-4 shrink-0 mt-0.5 text-amber-600" />
        <span>
          Only the <strong>masked number (last 4 digits)</strong> is persisted. Full document numbers are never stored in browser storage. Always verify visa rules with official embassy sources before travel.
        </span>
      </div>

      {showForm && (
        <form onSubmit={handleSubmit} className="rounded-2xl border border-blue-200 bg-blue-50/40 p-5 space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="font-display text-base font-extrabold text-slate-900">Add Travel Document</h3>
            <button type="button" onClick={() => setShowForm(false)} className="text-slate-400 hover:text-slate-700 cursor-pointer">
              <X className="h-4 w-4" />
            </button>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <label className="block">
              <span className="text-xs font-bold text-slate-700">Document Type</span>
              <select value={form.docType} onChange={(e) => setForm((f) => ({ ...f, docType: e.target.value }))} className={inputCls}>
                {DOC_TYPES.map((t) => (
                  <option key={t}>{t}</option>
                ))}
              </select>
            </label>
            <label className="block">
              <span className="text-xs font-bold text-slate-700">Holder Name *</span>
              <input value={form.holderName} onChange={(e) => setForm((f) => ({ ...f, holderName: e.target.value }))} className={inputCls} />
            </label>
            <label className="block">
              <span className="text-xs font-bold text-slate-700">Document Number * (stored masked)</span>
              <input value={form.rawNumber} onChange={(e) => setForm((f) => ({ ...f, rawNumber: e.target.value }))} className={inputCls} placeholder="e.g. Z1234567" />
            </label>
            <label className="block">
              <span className="text-xs font-bold text-slate-700">Issuing Country</span>
              <input value={form.issuingCountry} onChange={(e) => setForm((f) => ({ ...f, issuingCountry: e.target.value }))} className={inputCls} />
            </label>
            <label className="block">
              <span className="text-xs font-bold text-slate-700">Expiry Date</span>
              <input type="date" value={form.expiryDate} onChange={(e) => setForm((f) => ({ ...f, expiryDate: e.target.value }))} className={inputCls} />
            </label>
          </div>
          {error && <p className="text-xs font-semibold text-rose-600">{error}</p>}
          <div className="flex justify-end gap-2">
            <button type="button" onClick={() => setShowForm(false)} className="rounded-xl border border-slate-300 px-4 py-2 text-xs font-bold text-slate-700 cursor-pointer">
              Cancel
            </button>
            <button type="submit" className="rounded-xl bg-blue-600 px-4 py-2 text-xs font-bold text-white hover:bg-blue-700 cursor-pointer">
              Save Masked Document
            </button>
          </div>
        </form>
      )}

      {documents.length === 0 ? (
        <EmptyState
          title="No travel documents added"
          description="Keep passport and visa renewal reminders handy without exposing full document numbers."
          actionLabel="Add Document"
          onAction={() => setShowForm(true)}
        />
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {documents.map((doc) => {
            const exp = getExpiryStatus(doc.expiryDate)
            const revealed = revealedIds.has(doc.id)
            return (
              <div key={doc.id} className="rounded-2xl border border-slate-200 bg-slate-50/70 p-4 space-y-3">
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <span className="text-[11px] font-bold uppercase tracking-wider text-blue-700">{doc.docType}</span>
                    <h3 className="font-display text-base font-extrabold text-slate-900">{doc.holderName}</h3>
                    <p className="text-xs text-slate-500">{doc.issuingCountry}</p>
                  </div>
                  <span className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-[10.5px] font-bold ${exp.tone}`}>
                    {exp.warn ? <AlertTriangle className="h-3 w-3" /> : <CheckCircle2 className="h-3 w-3" />}
                    {exp.label}
                  </span>
                </div>
                <div className="flex items-center justify-between rounded-xl bg-white border border-slate-200 px-3 py-2">
                  <span className="font-mono text-xs font-bold text-slate-800">
                    {revealed ? doc.maskedNumber : '•••• •••• ••••'}
                  </span>
                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => toggleReveal(doc.id)}
                      className="text-slate-500 hover:text-blue-600 cursor-pointer"
                      aria-label={revealed ? 'Hide masked number' : 'Show masked number'}
                    >
                      {revealed ? <EyeOff className="h-3.5 w-3.5" /> : <Eye className="h-3.5 w-3.5" />}
                    </button>
                    <button
                      type="button"
                      onClick={() => onDelete(doc.id)}
                      className="text-slate-400 hover:text-rose-600 cursor-pointer"
                      aria-label={`Delete ${doc.docType}`}
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>
                {doc.expiryDate && (
                  <p className="text-[11px] text-slate-500">Expires: <strong>{doc.expiryDate}</strong></p>
                )}
              </div>
            )
          })}
        </div>
      )}
    </div>
  )
}

