import { useState } from 'react'
import { Sparkles, X, Send, Loader2, ArrowRight, Bot, Info } from 'lucide-react'
import { myraAiApi } from '../services/api'
import { usePreferences } from '../context/PreferencesContext'
import { formatTimeTo12Hour } from '../utils/formatTime'

const SAMPLE_PROMPTS = [
  'Find the cheapest flight',
  'Show non-stop flights',
  'Find morning flights under ₹7,000',
  'Which airline provides extra baggage?',
  'Suggest the best flight for a student',
  'Find flights with flexible cancellation',
]

export function MyraAssistant({
  flights = [],
  from = 'Pune',
  to = 'Goa',
  onApplyFilters,
  onSelectFlight,
}) {
  const [open, setOpen] = useState(false)
  const [input, setInput] = useState('')
  const [loading, setLoading] = useState(false)
  const [messages, setMessages] = useState([
    {
      role: 'assistant',
      text: `Hi! I'm Myra.AI. Ask me anything about ${from} → ${to} flights and I'll filter & recommend matching options.`,
      mode: 'demo',
    },
  ])
  const { formatPrice } = usePreferences()

  const ask = async (rawQuery) => {
    const query = (rawQuery ?? input).trim()
    if (!query || loading) return
    setInput('')
    setMessages((prev) => [...prev, { role: 'user', text: query }])
    setLoading(true)
    try {
      const res = await myraAiApi.ask({ query, flights, from, to })
      const data = res.data
      if (data.appliedFilters && Object.keys(data.appliedFilters).length > 0) {
        onApplyFilters?.(data.appliedFilters)
      }
      setMessages((prev) => [
        ...prev,
        {
          role: 'assistant',
          text: data.summary,
          recommendations: data.recommendations || [],
          mode: res.source === 'api' ? 'live' : 'demo',
        },
      ])
    } catch (err) {
      setMessages((prev) => [
        ...prev,
        {
          role: 'assistant',
          text: err.message || 'Unable to process query right now.',
          mode: 'demo',
        },
      ])
    } finally {
      setLoading(false)
    }
  }

  return (
    <>
      {/* Floating Trigger Button */}
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        className="fixed bottom-5 left-5 z-40 inline-flex items-center gap-2 rounded-full bg-gradient-to-r from-indigo-600 via-blue-600 to-sky-500 px-4 py-3 text-sm font-extrabold text-white shadow-xl shadow-indigo-600/35 hover:scale-105 transition-transform cursor-pointer"
        aria-label="Open Myra.AI travel assistant"
      >
        <Sparkles className="h-4.5 w-4.5 text-amber-300" />
        Myra.AI
      </button>

      {/* Slide-over Assistant Panel */}
      {open && (
        <div
          className="fixed bottom-20 left-4 right-4 sm:right-auto sm:left-5 sm:w-[400px] z-50 flex max-h-[75vh] flex-col overflow-hidden rounded-3xl border border-indigo-200 bg-white shadow-2xl animate-fade-up"
          role="dialog"
          aria-label="Myra.AI travel assistant"
        >
          {/* Header */}
          <div className="flex items-center justify-between bg-gradient-to-r from-navy-950 via-indigo-950 to-blue-900 px-4 py-3.5 text-white">
            <div className="flex items-center gap-2.5">
              <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-white/15">
                <Bot className="h-5 w-5 text-amber-300" />
              </span>
              <div>
                <h3 className="font-display text-sm font-extrabold leading-tight">Myra.AI Assistant</h3>
                <p className="text-[10.5px] text-sky-200">Smart flight recommendations</p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => setOpen(false)}
              className="rounded-lg p-1.5 text-slate-300 hover:bg-white/10 hover:text-white cursor-pointer"
              aria-label="Close Myra.AI"
            >
              <X className="h-4 w-4" />
            </button>
          </div>

          <div className="hidden" />

          {/* Messages */}
          <div className="flex-1 overflow-y-auto p-3.5 space-y-3 bg-slate-50/70">
            {messages.map((msg, i) => (
              <div key={i} className={`flex flex-col ${msg.role === 'user' ? 'items-end' : 'items-start'}`}>
                <div
                  className={`max-w-[90%] rounded-2xl px-3.5 py-2.5 text-xs leading-relaxed ${
                    msg.role === 'user'
                      ? 'bg-blue-600 text-white'
                      : 'border border-slate-200 bg-white text-slate-700 shadow-sm'
                  }`}
                >
                  {msg.text}
                </div>

                {msg.recommendations?.length > 0 && (
                  <div className="mt-2 w-full space-y-2">
                    {msg.recommendations.map(({ flight, reason }) => (
                      <div
                        key={flight.id}
                        className="rounded-xl border border-indigo-100 bg-white p-3 shadow-sm"
                      >
                        <div className="flex items-center justify-between gap-2">
                          <span className="text-xs font-extrabold text-slate-900">
                            {flight.provider} · {flight.code}
                          </span>
                          <span className="text-xs font-extrabold text-blue-700 tabular-nums">
                            {formatPrice(flight.price, { showApprox: true })}
                          </span>
                        </div>
                        <p className="mt-0.5 text-[11px] text-slate-500">
                          {formatTimeTo12Hour(flight.depart)} → {formatTimeTo12Hour(flight.arrive)} · {flight.duration} · {flight.stops}
                        </p>
                        <p className="mt-1 text-[11px] text-indigo-700">{reason}</p>
                        <button
                          type="button"
                          onClick={() => onSelectFlight?.(flight)}
                          className="mt-2 inline-flex items-center gap-1 rounded-lg bg-blue-600 px-2.5 py-1 text-[11px] font-bold text-white hover:bg-blue-700 cursor-pointer"
                        >
                          Select Flight <ArrowRight className="h-3 w-3" />
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            ))}
            {loading && (
              <div className="flex items-center gap-2 text-xs text-slate-500 px-1">
                <Loader2 className="h-3.5 w-3.5 animate-spin text-indigo-600" />
                Myra.AI is finding the best flights...
              </div>
            )}
          </div>

          {/* Quick Prompts */}
          <div className="flex gap-1.5 overflow-x-auto no-scrollbar border-t border-slate-100 bg-white px-3 py-2">
            {SAMPLE_PROMPTS.map((p) => (
              <button
                key={p}
                type="button"
                onClick={() => ask(p)}
                className="shrink-0 rounded-full border border-indigo-200 bg-indigo-50 px-2.5 py-1 text-[10.5px] font-semibold text-indigo-700 hover:bg-indigo-100 cursor-pointer"
              >
                {p}
              </button>
            ))}
          </div>

          {/* Input */}
          <form
            onSubmit={(e) => {
              e.preventDefault()
              ask()
            }}
            className="flex items-center gap-2 border-t border-slate-200 bg-white p-3"
          >
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Ask Myra.AI to filter flights..."
              className="flex-1 rounded-xl border border-slate-300 bg-slate-50 px-3 py-2 text-xs focus:border-blue-500 focus:bg-white focus:outline-none"
            />
            <button
              type="submit"
              disabled={!input.trim() || loading}
              className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-blue-600 text-white hover:bg-blue-700 disabled:opacity-40 cursor-pointer"
              aria-label="Send query"
            >
              <Send className="h-4 w-4" />
            </button>
          </form>
        </div>
      )}
    </>
  )
}

