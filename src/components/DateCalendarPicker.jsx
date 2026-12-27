import { useMemo, useState } from 'react'
import { ChevronLeft, ChevronRight, X, Calendar } from 'lucide-react'

const WEEKDAYS = ['Su', 'Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa']

function toIso(date) {
  const y = date.getFullYear()
  const m = String(date.getMonth() + 1).padStart(2, '0')
  const d = String(date.getDate()).padStart(2, '0')
  return `${y}-${m}-${d}`
}

function parseIso(iso) {
  if (!iso) return null
  const [y, m, d] = iso.split('-').map(Number)
  if (!y || !m || !d) return null
  return new Date(y, m - 1, d)
}

export function formatDisplayDate(iso) {
  const d = parseIso(iso)
  if (!d) return { day: 'Select date', weekday: '' }
  return {
    day: d.toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' }),
    weekday: d.toLocaleDateString('en-IN', { weekday: 'long' }),
  }
}

export function DateCalendarPicker({
  open,
  title = 'Select travel date',
  value = '',
  minDate = '',
  compareDate = '',
  onSelect,
  onClose,
}) {
  const today = useMemo(() => {
    const t = new Date()
    t.setHours(0, 0, 0, 0)
    return t
  }, [])
  const todayIso = toIso(today)
  const effectiveMin = minDate && minDate > todayIso ? minDate : todayIso

  const initialMonth = useMemo(() => {
    const d = parseIso(value) || parseIso(effectiveMin) || today
    return new Date(d.getFullYear(), d.getMonth(), 1)
  }, [value, effectiveMin, today])

  const [viewMonth, setViewMonth] = useState(initialMonth)

  if (!open) return null

  const months = [
    viewMonth,
    new Date(viewMonth.getFullYear(), viewMonth.getMonth() + 1, 1),
  ]

  const canGoPrev =
    viewMonth.getFullYear() > today.getFullYear() ||
    (viewMonth.getFullYear() === today.getFullYear() && viewMonth.getMonth() > today.getMonth())

  const buildDays = (monthStart) => {
    const year = monthStart.getFullYear()
    const month = monthStart.getMonth()
    const firstWeekday = monthStart.getDay()
    const daysInMonth = new Date(year, month + 1, 0).getDate()
    const cells = []
    for (let i = 0; i < firstWeekday; i++) cells.push(null)
    for (let d = 1; d <= daysInMonth; d++) cells.push(new Date(year, month, d))
    return cells
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/55 backdrop-blur-sm p-3 sm:p-5"
      role="dialog"
      aria-modal="true"
      aria-label={title}
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose()
      }}
    >
      <div className="w-full max-w-2xl overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-2xl animate-fade-up">
        <div className="flex items-center justify-between border-b border-slate-100 px-5 py-4">
          <div className="flex items-center gap-2.5">
            <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-blue-50 text-blue-600">
              <Calendar className="h-4.5 w-4.5" />
            </span>
            <div>
              <h2 className="font-display text-lg font-extrabold text-slate-900">{title}</h2>
              <p className="text-xs text-slate-500">
                {value ? `${formatDisplayDate(value).weekday}, ${formatDisplayDate(value).day}` : 'Past dates are disabled automatically'}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-xl p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-700 cursor-pointer"
            aria-label="Close calendar"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="p-5">
          <div className="mb-4 flex items-center justify-between">
            <button
              type="button"
              disabled={!canGoPrev}
              onClick={() => setViewMonth(new Date(viewMonth.getFullYear(), viewMonth.getMonth() - 1, 1))}
              className="inline-flex h-9 w-9 items-center justify-center rounded-xl border border-slate-200 text-slate-700 hover:bg-slate-100 disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer"
              aria-label="Previous month"
            >
              <ChevronLeft className="h-4 w-4" />
            </button>
            <span className="text-xs font-semibold text-slate-500">
              Select a future date · Today highlighted in blue ring
            </span>
            <button
              type="button"
              onClick={() => setViewMonth(new Date(viewMonth.getFullYear(), viewMonth.getMonth() + 1, 1))}
              className="inline-flex h-9 w-9 items-center justify-center rounded-xl border border-slate-200 text-slate-700 hover:bg-slate-100 cursor-pointer"
              aria-label="Next month"
            >
              <ChevronRight className="h-4 w-4" />
            </button>
          </div>

          <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
            {months.map((mStart) => {
              const cells = buildDays(mStart)
              return (
                <div key={mStart.toISOString()}>
                  <h3 className="mb-3 text-center font-display text-sm font-extrabold text-slate-900">
                    {mStart.toLocaleDateString('en-IN', { month: 'long', year: 'numeric' })}
                  </h3>
                  <div className="grid grid-cols-7 gap-1 mb-1">
                    {WEEKDAYS.map((w) => (
                      <span key={w} className="py-1 text-center text-[11px] font-bold text-slate-400">
                        {w}
                      </span>
                    ))}
                  </div>
                  <div className="grid grid-cols-7 gap-1">
                    {cells.map((cell, idx) => {
                      if (!cell) return <span key={`empty-${idx}`} className="h-9" />
                      const iso = toIso(cell)
                      const disabled = iso < effectiveMin
                      const isToday = iso === todayIso
                      const isSelected = iso === value
                      const isInRange =
                        compareDate &&
                        ((compareDate < value && iso > compareDate && iso < value) ||
                          (compareDate > value && iso > value && iso < compareDate))

                      return (
                        <button
                          key={iso}
                          type="button"
                          disabled={disabled}
                          onClick={() => {
                            onSelect(iso)
                            onClose()
                          }}
                          className={`relative flex h-9 items-center justify-center rounded-xl text-xs font-bold tabular-nums transition-all ${
                            disabled
                              ? 'cursor-not-allowed text-slate-300'
                              : isSelected
                              ? 'cursor-pointer bg-blue-600 text-white shadow-md shadow-blue-600/25'
                              : isInRange
                              ? 'cursor-pointer bg-blue-50 text-blue-700'
                              : isToday
                              ? 'cursor-pointer ring-2 ring-blue-400 text-blue-700 bg-blue-50/40'
                              : 'cursor-pointer text-slate-700 hover:bg-slate-100'
                          }`}
                        >
                          {cell.getDate()}
                        </button>
                      )
                    })}
                  </div>
                </div>
              )
            })}
          </div>
        </div>
      </div>
    </div>
  )
}

