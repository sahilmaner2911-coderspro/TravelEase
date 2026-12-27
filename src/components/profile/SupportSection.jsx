import { useState } from 'react'
import { HelpCircle, ChevronDown, ChevronUp, Send, MessageSquare, CheckCircle2 } from 'lucide-react'
import { ProfileSectionHeader } from './ProfileSectionHeader'

const FAQS = [
  {
    q: 'How do I download my e-ticket or booking summary?',
    a: 'Open the My Bookings section in your Profile Dashboard and click the Ticket button next to any reservation to download a summary file.',
  },
  {
    q: 'Can I change my preferred currency and country?',
    a: 'Yes. Visit Country, Currency & Language in the sidebar (or use the top header bar). All displayed prices update immediately across TravelEase.',
  },
  {
    q: 'How does TravelEase protect my passport and ID details?',
    a: 'We only persist the masked last 4 characters of any travel document or passenger passport number in your browser. Full document encryption belongs on the backend vault.',
  },
]

export function SupportSection({ tickets, dataSource, onCreateTicket }) {
  const [openIdx, setOpenIdx] = useState(0)
  const [form, setForm] = useState({ category: 'Booking Issue', priority: 'Normal', subject: '', description: '' })
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState('')

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (!form.subject.trim() || !form.description.trim()) {
      setError('Please enter both a subject and message.')
      return
    }
    setError('')
    setSubmitting(true)
    try {
      await onCreateTicket(form)
      setForm({ category: 'Booking Issue', priority: 'Normal', subject: '', description: '' })
    } finally {
      setSubmitting(false)
    }
  }

  const inputCls =
    'mt-1 w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm focus:border-blue-500 focus:outline-none'

  return (
    <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm space-y-6">
      <ProfileSectionHeader
        icon={HelpCircle}
        title="Help & Support"
        subtitle="Browse common travel FAQs or raise a support ticket tracked in your account."
        dataSource={dataSource}
      />

      {/* FAQ Accordion */}
      <div className="space-y-2.5">
        <h3 className="text-sm font-extrabold text-slate-900">Frequently Asked Questions</h3>
        {FAQS.map((faq, idx) => {
          const open = openIdx === idx
          return (
            <div key={faq.q} className="rounded-2xl border border-slate-200 overflow-hidden">
              <button
                type="button"
                onClick={() => setOpenIdx(open ? -1 : idx)}
                className="flex w-full items-center justify-between gap-3 px-4 py-3.5 text-left text-sm font-bold text-slate-900 hover:bg-slate-50 cursor-pointer"
              >
                <span>{faq.q}</span>
                {open ? <ChevronUp className="h-4 w-4 text-slate-400 shrink-0" /> : <ChevronDown className="h-4 w-4 text-slate-400 shrink-0" />}
              </button>
              {open && (
                <div className="border-t border-slate-100 bg-slate-50 px-4 py-3 text-xs leading-relaxed text-slate-600">
                  {faq.a}
                </div>
              )}
            </div>
          )
        })}
      </div>

      {/* Raise Ticket Form */}
      <form onSubmit={handleSubmit} className="border-t border-slate-100 pt-5 space-y-4">
        <h3 className="flex items-center gap-1.5 text-sm font-extrabold text-slate-900">
          <MessageSquare className="h-4 w-4 text-blue-600" /> Contact TravelEase Support
        </h3>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <label className="block">
            <span className="text-xs font-bold text-slate-700">Category</span>
            <select value={form.category} onChange={(e) => setForm((f) => ({ ...f, category: e.target.value }))} className={inputCls}>
              <option>Booking Issue</option>
              <option>Refund / Cancellation</option>
              <option>Account &amp; Security</option>
              <option>Technical Feedback</option>
            </select>
          </label>
          <label className="block">
            <span className="text-xs font-bold text-slate-700">Priority</span>
            <select value={form.priority} onChange={(e) => setForm((f) => ({ ...f, priority: e.target.value }))} className={inputCls}>
              <option>Low</option>
              <option>Normal</option>
              <option>High</option>
            </select>
          </label>
        </div>
        <label className="block">
          <span className="text-xs font-bold text-slate-700">Subject *</span>
          <input value={form.subject} onChange={(e) => setForm((f) => ({ ...f, subject: e.target.value }))} placeholder="Brief summary of your issue" className={inputCls} />
        </label>
        <label className="block">
          <span className="text-xs font-bold text-slate-700">Message *</span>
          <textarea rows={3} value={form.description} onChange={(e) => setForm((f) => ({ ...f, description: e.target.value }))} placeholder="Include booking ID or route details if applicable..." className={inputCls} />
        </label>
        {error && <p className="text-xs font-semibold text-rose-600">{error}</p>}
        <button
          type="submit"
          disabled={submitting}
          className="inline-flex items-center gap-1.5 rounded-xl bg-blue-600 px-5 py-2.5 text-xs font-bold text-white hover:bg-blue-700 disabled:opacity-60 cursor-pointer"
        >
          <Send className="h-3.5 w-3.5" /> {submitting ? 'Submitting...' : 'Submit Ticket'}
        </button>
      </form>

      {/* Submitted Tickets */}
      {tickets.length > 0 && (
        <div className="border-t border-slate-100 pt-5 space-y-2.5">
          <h3 className="text-sm font-extrabold text-slate-900">Your Support Tickets ({tickets.length})</h3>
          {tickets.map((t) => (
            <div key={t.id} className="rounded-2xl border border-slate-200 bg-slate-50 p-4 flex flex-wrap items-center justify-between gap-2">
              <div>
                <div className="flex items-center gap-2">
                  <span className="font-mono text-[11px] font-bold text-slate-500">{t.id}</span>
                  <span className="rounded-full bg-blue-50 px-2 py-0.5 text-[10px] font-bold text-blue-700">{t.category}</span>
                  <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2 py-0.5 text-[10px] font-bold text-emerald-700">
                    <CheckCircle2 className="h-3 w-3" /> {t.status}
                  </span>
                </div>
                <p className="text-sm font-bold text-slate-900 mt-1">{t.subject}</p>
                <p className="text-xs text-slate-500 mt-0.5">{t.description}</p>
              </div>
              <span className="text-[11px] text-slate-400">
                {t.createdAt ? new Date(t.createdAt).toLocaleDateString() : 'Today'}
              </span>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}

