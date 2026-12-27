import { Link } from 'react-router-dom'
import travelEaseLogo from '../assets/travelease-logo.png'
import { FloatingTripChatbot } from './FloatingTripChatbot'

export function Footer() {
  return (
    <footer className="bg-navy-950 text-slate-300 border-t border-slate-800">
      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-8 md:grid-cols-2 lg:grid-cols-4">
          <div className="lg:col-span-1">
            <Link to="/" className="inline-flex items-center gap-2.5">
              <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-white p-1 shadow-sm">
                <img
                  src={travelEaseLogo}
                  alt="TravelEase logo"
                  className="h-8 w-8 object-contain"
                />
              </span>
              <span className="font-display text-xl font-extrabold text-white">
                Travel<span className="text-sky-400">Ease</span>
              </span>
            </Link>
            <p className="mt-3 text-sm leading-relaxed text-slate-400">
              Your unified travel companion for comparing flights, trains, buses, hotels, and smart itineraries across India and worldwide.
            </p>
          </div>

          <div>
            <h4 className="text-sm font-bold uppercase tracking-wider text-white">Book Travel</h4>
            <ul className="mt-3 space-y-2 text-sm text-slate-400">
              <li><Link to="/flights" className="hover:text-white transition-colors">Flights</Link></li>
              <li><Link to="/bus" className="hover:text-white transition-colors">Bus Tickets</Link></li>
              <li><Link to="/trains" className="hover:text-white transition-colors">Trains</Link></li>
              <li><Link to="/hotels" className="hover:text-white transition-colors">Hotels &amp; Resorts</Link></li>
            </ul>
          </div>

          <div>
            <h4 className="text-sm font-bold uppercase tracking-wider text-white">Discover</h4>
            <ul className="mt-3 space-y-2 text-sm text-slate-400">
              <li><Link to="/explore" className="hover:text-white transition-colors">Explore Destinations</Link></li>
              <li><Link to="/ai-planner" className="hover:text-white transition-colors">AI Trip Planner</Link></li>
              <li><Link to="/offers" className="hover:text-white transition-colors">Deals &amp; Coupons</Link></li>
              <li><Link to="/my-bookings" className="hover:text-white transition-colors">My Bookings</Link></li>
            </ul>
          </div>

          <div>
            <h4 className="text-sm font-bold uppercase tracking-wider text-white">Account</h4>
            <ul className="mt-3 space-y-2 text-sm text-slate-400">
              <li><Link to="/profile" className="hover:text-white transition-colors">Profile &amp; Preferences</Link></li>
              <li><Link to="/wishlist" className="hover:text-white transition-colors">Wishlist</Link></li>
              <li><Link to="/login" className="hover:text-white transition-colors">Login</Link></li>
              <li><Link to="/register" className="hover:text-white transition-colors">Register</Link></li>
            </ul>
          </div>
        </div>

        <div className="mt-10 flex flex-col items-center justify-between gap-3 border-t border-slate-800/80 pt-6 text-xs text-slate-500 sm:flex-row">
          <p>© {new Date().getFullYear()} TravelEase. All rights reserved.</p>
          <p>Flights · Trains · Buses · Hotels</p>
        </div>
      </div>
      <FloatingTripChatbot />
    </footer>
  )
}
