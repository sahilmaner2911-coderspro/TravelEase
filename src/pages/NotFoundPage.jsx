import { Link } from 'react-router-dom'
import { Compass, Home } from 'lucide-react'

export function NotFoundPage() {
  return (
    <div className="flex min-h-[70vh] flex-col items-center justify-center px-4 text-center bg-slate-50">
      <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-blue-50 text-blue-600">
        <Compass className="h-8 w-8" />
      </div>
      <h1 className="mt-4 font-display text-4xl font-extrabold text-slate-900">404</h1>
      <p className="mt-2 max-w-md text-sm text-slate-500">
        Looks like this route went off the map. Let&apos;s get you back to planning your trip.
      </p>
      <Link
        to="/"
        className="mt-6 inline-flex items-center gap-2 rounded-xl bg-blue-600 px-5 py-2.5 text-sm font-bold text-white hover:bg-blue-700"
      >
        <Home className="h-4 w-4" />
        Back to Home
      </Link>
    </div>
  )
}

