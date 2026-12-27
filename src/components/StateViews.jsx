import { SearchX, AlertTriangle, RefreshCw } from 'lucide-react'
import travelEaseLogo from '../assets/travelease-logo.png'

export function LoadingState({ message = 'Loading travel options...' }) {
  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-8 shadow-sm">
      <div className="flex flex-col items-center justify-center text-center mb-6">
        <div className="mb-3 flex h-14 w-14 items-center justify-center rounded-2xl bg-blue-50/70 p-2 animate-pulse">
          <img
            src={travelEaseLogo}
            alt="TravelEase"
            className="h-10 w-10 object-contain mix-blend-multiply"
          />
        </div>
        <p className="text-sm font-semibold text-slate-700">{message}</p>
      </div>
      <div className="space-y-3">
        {[1, 2, 3].map((row) => (
          <div
            key={row}
            className="h-24 w-full animate-pulse rounded-xl bg-slate-100 border border-slate-200/60"
          />
        ))}
      </div>
    </div>
  )
}

export function EmptyState({
  title = 'No matching options found',
  description = 'Try changing your cities, dates, or filters to explore more itineraries.',
  actionLabel,
  onAction,
}) {
  return (
    <div className="rounded-2xl border border-dashed border-slate-300 bg-white px-6 py-14 text-center shadow-sm">
      <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-slate-100 text-slate-500">
        <SearchX className="h-7 w-7" />
      </div>
      <h3 className="text-lg font-bold text-slate-900">{title}</h3>
      <p className="mx-auto mt-1.5 max-w-md text-sm text-slate-500">{description}</p>
      {actionLabel && onAction && (
        <button
          onClick={onAction}
          className="mt-5 inline-flex items-center gap-2 rounded-xl bg-blue-600 px-5 py-2.5 text-sm font-semibold text-white shadow-sm hover:bg-blue-700 transition-colors cursor-pointer"
        >
          {actionLabel}
        </button>
      )}
    </div>
  )
}

export function ErrorState({
  title = 'Unable to load results',
  message = 'Something went wrong while fetching data. Please retry.',
  onRetry,
}) {
  return (
    <div className="rounded-2xl border border-rose-200 bg-rose-50/60 px-6 py-12 text-center">
      <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-rose-100 text-rose-600">
        <AlertTriangle className="h-7 w-7" />
      </div>
      <h3 className="text-lg font-bold text-slate-900">{title}</h3>
      <p className="mx-auto mt-1.5 max-w-md text-sm text-rose-800/90">{message}</p>
      {onRetry && (
        <button
          onClick={onRetry}
          className="mt-5 inline-flex items-center gap-2 rounded-xl bg-rose-600 px-5 py-2.5 text-sm font-semibold text-white shadow-sm hover:bg-rose-700 transition-colors cursor-pointer"
        >
          <RefreshCw className="h-4 w-4" />
          Retry Request
        </button>
      )}
    </div>
  )
}

