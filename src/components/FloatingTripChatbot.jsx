import { useEffect, useRef, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { X, Send, Loader2, Sparkles, ArrowRight, Wallet, CalendarDays } from 'lucide-react'
import { tripChatbotApi } from '../services/api'

const QUICK_PROMPTS = [
  '3-day Goa trip under ₹15,000',
  'Pune to Manali itinerary',
  'Weekend family trip near Mumbai',
  'Best budget flights to Dubai',
]

export function FloatingTripChatbot() {
  const [open, setOpen] = useState(false)
  const [input, setInput] = useState('')
  const [loading, setLoading] = useState(false)
  const [messages, setMessages] = useState([])
  const scrollRef = useRef(null)
  const navigate = useNavigate()

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight
    }
  }, [messages, loading, open])

  useEffect(() => {
    const handleOpen = () => setOpen(true)
    window.addEventListener('te:open-trip-chatbot', handleOpen)
    return () => window.removeEventListener('te:open-trip-chatbot', handleOpen)
  }, [])

  const sendMessage = async (rawText) => {
    const text = (rawText ?? input).trim()
    if (!text || loading) return
    setInput('')
    setMessages((prev) => [...prev, { role: 'user', text }])
    setLoading(true)
    try {
      const res = await tripChatbotApi.plan(text)
      setMessages((prev) => [...prev, { role: 'bot', plan: res.data }])
    } catch {
      setMessages((prev) => [
        ...prev,
        {
          role: 'bot',
          text: 'Sorry, I could not generate a plan right now. Please try again with a destination and number of days.',
        },
      ])
    } finally {
      setLoading(false)
    }
  }

  const handleNavigate = (url) => {
    setOpen(false)
    navigate(url)
  }

  return (
    <div className="print:hidden">
      {/* Expandable Chat Window */}
      {open && (
        <div
          role="dialog"
          aria-label="TravelEase AI Trip Planner Chatbot"
          className="fixed z-50 inset-x-3 bottom-24 sm:inset-x-auto sm:right-6 sm:bottom-24 sm:w-[360px] h-[72vh] max-h-[500px] sm:h-[500px] flex flex-col overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-2xl animate-fade-up"
        >
          {/* Header */}
          <div className="flex items-center justify-between bg-gradient-to-r from-navy-950 via-blue-900 to-indigo-900 px-4 py-3 text-white shrink-0">
            <div className="flex items-center gap-2.5">
              <span className="relative flex h-9 w-9 items-center justify-center rounded-full bg-white p-1 shadow-sm">
                <img
                  src="/travelease-logo.png"
                  alt="TravelEase AI"
                  className="h-7 w-7 object-contain"
                />
                <span className="absolute -bottom-0.5 -right-0.5 h-2.5 w-2.5 rounded-full bg-emerald-400 ring-2 ring-navy-950" />
              </span>
              <div>
                <h3 className="font-display text-sm font-extrabold leading-tight">
                  TravelEase AI
                </h3>
                <p className="text-[10.5px] text-sky-200 flex items-center gap-1">
                  <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" />
                  Online · Trip Planner
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => setOpen(false)}
              aria-label="Close AI Trip Planner chat"
              className="rounded-lg p-1.5 text-slate-200 hover:bg-white/15 hover:text-white transition-colors cursor-pointer"
            >
              <X className="h-4 w-4" />
            </button>
          </div>

          {/* Messages / Empty Quick-Start Prompts */}
          <div ref={scrollRef} className="flex-1 overflow-y-auto bg-slate-50/80 p-3.5 space-y-3">
            {messages.length === 0 ? (
              <div className="space-y-3 py-2">
                <div className="rounded-2xl border border-slate-200 bg-white p-3.5 text-xs text-slate-700 leading-relaxed shadow-sm">
                  <p className="font-bold text-slate-900 flex items-center gap-1.5">
                    <Sparkles className="h-3.5 w-3.5 text-blue-600" />
                    Hi! Where would you like to go?
                  </p>
                  <p className="mt-1 text-slate-500">
                    Tell me your destination, days, budget in ₹, travel mode, or travellers — I&apos;ll draft a day-by-day plan with cost estimates.
                  </p>
                </div>

                <div className="space-y-1.5">
                  <p className="px-1 text-[10.5px] font-bold uppercase tracking-wider text-slate-400">
                    Quick-start prompts
                  </p>
                  <div className="flex flex-wrap gap-1.5">
                    {QUICK_PROMPTS.map((prompt) => (
                      <button
                        key={prompt}
                        type="button"
                        onClick={() => sendMessage(prompt)}
                        className="rounded-full border border-blue-200 bg-white px-3 py-1.5 text-left text-[11px] font-semibold text-blue-700 hover:bg-blue-50 transition-colors cursor-pointer"
                      >
                        {prompt}
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            ) : (
              messages.map((msg, idx) =>
                msg.role === 'user' ? (
                  <div key={idx} className="flex justify-end">
                    <div className="max-w-[85%] rounded-2xl rounded-br-sm bg-blue-600 px-3.5 py-2 text-xs font-medium text-white shadow-sm">
                      {msg.text}
                    </div>
                  </div>
                ) : msg.plan ? (
                  <div key={idx} className="flex justify-start">
                    <div className="w-full rounded-2xl rounded-bl-sm border border-slate-200 bg-white p-3.5 shadow-sm space-y-2.5 text-xs text-slate-700">
                      <p className="leading-relaxed font-medium text-slate-800">{msg.plan.summary}</p>

                      {/* Meta pill */}
                      <div className="flex flex-wrap items-center gap-1.5 text-[10.5px] font-bold">
                        <span className="inline-flex items-center gap-1 rounded-full bg-blue-50 px-2 py-0.5 text-blue-700">
                          <CalendarDays className="h-3 w-3" /> {msg.plan.days} Days
                        </span>
                        <span className="rounded-full bg-slate-100 px-2 py-0.5 text-slate-700">
                          {msg.plan.passengers} Pax
                        </span>
                        <span className="rounded-full bg-indigo-50 px-2 py-0.5 text-indigo-700">
                          Best Mode: {msg.plan.suggestedModeLabel}
                        </span>
                      </div>

                      {/* Day-by-Day Itinerary */}
                      <div className="space-y-1.5 border-t border-slate-100 pt-2">
                        {msg.plan.itinerary.map((item) => (
                          <div key={item.day} className="flex items-start gap-2 rounded-xl bg-slate-50 px-2.5 py-1.5">
                            <span className="shrink-0 rounded-md bg-blue-600 px-1.5 py-0.5 text-[10px] font-extrabold text-white">
                              D{item.day}
                            </span>
                            <span className="text-[11px] leading-snug text-slate-700">{item.plan}</span>
                          </div>
                        ))}
                      </div>

                      {/* Budget Breakdown */}
                      <div className="rounded-xl border border-emerald-100 bg-emerald-50/60 p-2.5 space-y-1 text-[11px]">
                        <p className="flex items-center gap-1 font-extrabold text-emerald-900">
                          <Wallet className="h-3 w-3 text-emerald-600" />
                          Est. Budget Breakdown
                        </p>
                        <div className="flex justify-between text-slate-700">
                          <span>Transport ({msg.plan.suggestedModeLabel})</span>
                          <span className="font-semibold tabular-nums">₹{msg.plan.budget.transport.toLocaleString('en-IN')}</span>
                        </div>
                        <div className="flex justify-between text-slate-700">
                          <span>Hotel Stay</span>
                          <span className="font-semibold tabular-nums">₹{msg.plan.budget.hotel.toLocaleString('en-IN')}</span>
                        </div>
                        <div className="flex justify-between text-slate-700">
                          <span>Food &amp; Activities</span>
                          <span className="font-semibold tabular-nums">₹{msg.plan.budget.foodAndActivities.toLocaleString('en-IN')}</span>
                        </div>
                        <div className="flex justify-between border-t border-emerald-200 pt-1 font-extrabold text-slate-900">
                          <span>Total Estimate</span>
                          <span className="tabular-nums text-emerald-800">₹{msg.plan.budget.total.toLocaleString('en-IN')}</span>
                        </div>
                      </div>

                      {/* Action Buttons */}
                      <div className="flex flex-wrap gap-1.5 pt-1">
                        <button
                          type="button"
                          onClick={() => handleNavigate(msg.plan.actionUrl)}
                          className="flex-1 inline-flex items-center justify-center gap-1 rounded-xl bg-blue-600 px-3 py-2 text-[11px] font-bold text-white hover:bg-blue-700 transition-colors cursor-pointer"
                        >
                          Search {msg.plan.suggestedModeLabel}s <ArrowRight className="h-3 w-3" />
                        </button>
                        {msg.plan.suggestedMode !== 'hotels' && (
                          <button
                            type="button"
                            onClick={() => handleNavigate(msg.plan.hotelsUrl)}
                            className="inline-flex items-center justify-center rounded-xl border border-slate-300 bg-white px-3 py-2 text-[11px] font-bold text-slate-700 hover:bg-slate-50 transition-colors cursor-pointer"
                          >
                            Hotels
                          </button>
                        )}
                      </div>
                    </div>
                  </div>
                ) : (
                  <div key={idx} className="flex justify-start">
                    <div className="max-w-[85%] rounded-2xl border border-slate-200 bg-white px-3.5 py-2 text-xs text-slate-700 shadow-sm">
                      {msg.text}
                    </div>
                  </div>
                )
              )
            )}

            {loading && (
              <div className="flex justify-start">
                <div className="inline-flex items-center gap-2 rounded-2xl border border-slate-200 bg-white px-3.5 py-2 text-xs text-slate-500 shadow-sm">
                  <Loader2 className="h-3.5 w-3.5 animate-spin text-blue-600" />
                  Planning your itinerary...
                </div>
              </div>
            )}
          </div>

          {/* Input Bar */}
          <form
            onSubmit={(e) => {
              e.preventDefault()
              sendMessage()
            }}
            className="flex items-center gap-2 border-t border-slate-200 bg-white p-3 shrink-0"
          >
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="e.g. 4-day Jaipur trip under ₹20k"
              className="flex-1 rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs font-medium text-slate-900 placeholder:text-slate-400 focus:border-blue-500 focus:bg-white focus:outline-none"
            />
            <button
              type="submit"
              disabled={!input.trim() || loading}
              aria-label="Send message"
              className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-blue-600 text-white hover:bg-blue-700 disabled:bg-slate-200 disabled:text-slate-400 transition-colors cursor-pointer"
            >
              <Send className="h-4 w-4" />
            </button>
          </form>
        </div>
      )}

      {/* Floating Logo-Only Circular Launcher (Bottom-Right) */}
      <div className="fixed bottom-6 right-6 z-50 group">
        {/* Subtle hover-only tooltip */}
        {!open && (
          <span className="pointer-events-none absolute right-16 top-1/2 -translate-y-1/2 whitespace-nowrap rounded-lg bg-slate-900 px-2.5 py-1 text-[11px] font-semibold text-white opacity-0 shadow-md transition-opacity duration-200 group-hover:opacity-100">
            Plan your trip with AI
          </span>
        )}

        {/* Gentle pulse ring when closed */}
        {!open && (
          <span
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 rounded-full bg-blue-500/25 animate-ping motion-reduce:hidden"
          />
        )}

        <button
          type="button"
          onClick={() => setOpen((v) => !v)}
          aria-label="Plan your trip with AI"
          title="Plan your trip with AI"
          className="relative flex w-14 h-14 items-center justify-center rounded-full bg-white border border-slate-200 shadow-lg hover:scale-105 hover:shadow-xl transition-all duration-200 cursor-pointer"
        >
          {open ? (
            <X className="h-6 w-6 text-slate-700" />
          ) : (
            <>
              <img
                src="/travelease-logo.png"
                alt="TravelEase AI"
                className="h-9 w-9 object-contain"
              />
              <span className="absolute -top-0.5 -right-0.5 flex h-5 w-5 items-center justify-center rounded-full bg-blue-600 text-white shadow-sm ring-2 ring-white">
                <Sparkles className="h-2.5 w-2.5" />
              </span>
            </>
          )}
        </button>
      </div>
    </div>
  )
}

