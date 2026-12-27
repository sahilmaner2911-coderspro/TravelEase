import { useEffect, useRef, useState } from 'react'
import { Link, NavLink, useNavigate } from 'react-router-dom'
import {
  Plane,
  Bus,
  TrainFront,
  Building2,
  Compass,
  Sparkles,
  Tag,
  Briefcase,
  User,
  Menu,
  X,
  LogOut,
  Home,
  Heart,
  ChevronDown,
  Search,
  Settings,
} from 'lucide-react'
import { useAuth } from '../context/AuthContext'
import { usePreferences } from '../context/PreferencesContext'
import { useWishlist } from '../context/WishlistContext'
import { useToast } from './ToastProvider'
import travelEaseLogo from '../assets/travelease-logo.png'

const PRIMARY_LINKS = [
  { to: '/', label: 'Home', icon: Home, end: true },
  { to: '/bus', label: 'Bus', icon: Bus },
  { to: '/flights', label: 'Flights', icon: Plane },
  { to: '/trains', label: 'Trains', icon: TrainFront },
  { to: '/hotels', label: 'Hotels', icon: Building2 },
  { to: '/explore', label: 'Explore', icon: Compass },
  { to: '/ai-planner', label: 'AI Trip Planner', icon: Sparkles },
  { to: '/offers', label: 'Offers', icon: Tag },
]

export function Navbar() {
  const [mobileOpen, setMobileOpen] = useState(false)
  const [countryOpen, setCountryOpen] = useState(false)
  const [countrySearch, setCountrySearch] = useState('')
  const [profileOpen, setProfileOpen] = useState(false)
  const countryRef = useRef(null)
  const profileRef = useRef(null)

  const { user, logout, isAuthenticated } = useAuth()
  const { country, currency, countries, currencies, setCountry, setCurrency } = usePreferences()
  const { count: wishlistCount } = useWishlist()
  const { pushToast } = useToast()
  const navigate = useNavigate()

  useEffect(() => {
    const handleOutside = (e) => {
      if (countryRef.current && !countryRef.current.contains(e.target)) setCountryOpen(false)
      if (profileRef.current && !profileRef.current.contains(e.target)) setProfileOpen(false)
    }
    document.addEventListener('mousedown', handleOutside)
    return () => document.removeEventListener('mousedown', handleOutside)
  }, [])

  const filteredCountries = countries.filter((c) => {
    const q = countrySearch.trim().toLowerCase()
    if (!q) return true
    return c.name.toLowerCase().includes(q) || c.code.toLowerCase().includes(q) || c.currency.toLowerCase().includes(q)
  })

  const handleLogout = () => {
    logout()
    setMobileOpen(false)
    setProfileOpen(false)
    pushToast('Signed out successfully.', 'info')
    navigate('/')
  }

  return (
    <header className="sticky top-0 z-40 border-b border-slate-200/80 bg-white/90 backdrop-blur-lg">
      {/* Top Utility Bar — Global Country / Currency / Wishlist Controls */}
      <div className="bg-navy-950 text-slate-200 text-[11px] sm:text-xs">
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-3 px-4 py-1.5 sm:px-6 lg:px-8">
          <div className="flex items-center gap-2 min-w-0">
            <span className="truncate text-slate-300 font-medium">
              Book Flights, Trains, Buses &amp; Hotels across India &amp; Worldwide
            </span>
          </div>

          <div className="flex items-center gap-2 sm:gap-3 shrink-0">
            {/* Searchable Country Dropdown */}
            <div className="relative" ref={countryRef}>
              <button
                type="button"
                onClick={() => setCountryOpen((v) => !v)}
                className="inline-flex items-center gap-1 rounded-md border border-white/15 bg-white/5 px-2 py-0.5 text-[11px] font-semibold text-white hover:bg-white/15 transition-colors cursor-pointer"
                aria-expanded={countryOpen}
                aria-label="Select country"
              >
                <span>{country.flag}</span>
                <span className="hidden sm:inline">{country.code}</span>
                <ChevronDown className="h-3 w-3 text-slate-300" />
              </button>
              {countryOpen && (
                <div className="absolute right-0 mt-2 w-60 overflow-hidden rounded-2xl border border-slate-200 bg-white text-slate-900 shadow-xl z-50">
                  <div className="border-b border-slate-100 p-2">
                    <div className="flex items-center gap-1.5 rounded-lg bg-slate-100 px-2.5 py-1.5">
                      <Search className="h-3.5 w-3.5 text-slate-400" />
                      <input
                        type="text"
                        value={countrySearch}
                        onChange={(e) => setCountrySearch(e.target.value)}
                        placeholder="Search country..."
                        className="w-full bg-transparent text-xs focus:outline-none"
                        autoFocus
                      />
                    </div>
                  </div>
                  <div className="max-h-56 overflow-y-auto p-1">
                    {filteredCountries.map((c) => (
                      <button
                        key={c.code}
                        type="button"
                        onClick={() => {
                          setCountry(c.code, true)
                          setCountryOpen(false)
                          setCountrySearch('')
                          pushToast(`Region set to ${c.flag} ${c.name} (${c.currency})`, 'info')
                        }}
                        className={`flex w-full items-center justify-between rounded-lg px-2.5 py-1.5 text-xs transition-colors cursor-pointer ${
                          c.code === country.code ? 'bg-blue-50 font-bold text-blue-700' : 'hover:bg-slate-100'
                        }`}
                      >
                        <span className="flex items-center gap-2 truncate">
                          <span>{c.flag}</span>
                          <span className="truncate">{c.name}</span>
                        </span>
                        <span className="text-[10px] font-mono text-slate-500">{c.currency}</span>
                      </button>
                    ))}
                    {filteredCountries.length === 0 && (
                      <p className="py-3 text-center text-xs text-slate-400">No country found</p>
                    )}
                  </div>
                </div>
              )}
            </div>

            {/* Currency Selector */}
            <select
              value={currency.code}
              onChange={(e) => {
                setCurrency(e.target.value)
                pushToast(`Currency switched to ${e.target.value}.`, 'info')
              }}
              aria-label="Select currency"
              className="rounded-md border border-white/15 bg-navy-900 px-1.5 py-0.5 text-[11px] font-bold text-white focus:outline-none cursor-pointer"
            >
              {currencies.map((cur) => (
                <option key={cur.code} value={cur.code} className="bg-white text-slate-900">
                  {cur.code} ({cur.symbol.trim()})
                </option>
              ))}
            </select>

            {/* Wishlist Link */}
            <Link
              to="/wishlist"
              className="relative inline-flex items-center gap-1 rounded-md border border-white/15 bg-white/5 px-2 py-0.5 text-[11px] font-semibold text-white hover:bg-white/15 transition-colors"
              aria-label={`Wishlist (${wishlistCount} saved)`}
            >
              <Heart className={`h-3 w-3 ${wishlistCount > 0 ? 'fill-rose-400 text-rose-400' : 'text-slate-200'}`} />
              <span className="hidden sm:inline">Wishlist</span>
              {wishlistCount > 0 && (
                <span className="rounded-full bg-rose-500 px-1.5 text-[10px] font-bold text-white tabular-nums leading-tight">
                  {wishlistCount}
                </span>
              )}
            </Link>
          </div>
        </div>
      </div>

      {/* Main Nav */}
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-3 px-4 sm:px-6 lg:px-8">
        {/* Brand */}
        <Link
          to="/"
          onClick={() => setMobileOpen(false)}
          className="flex items-center gap-2.5 shrink-0 group"
        >
          <img
            src={travelEaseLogo}
            alt="TravelEase logo"
            className="h-9 w-9 shrink-0 object-contain mix-blend-multiply transition-transform group-hover:scale-105"
          />
          <span className="font-display text-xl font-extrabold tracking-tight text-slate-900">
            Travel<span className="text-blue-600">Ease</span>
          </span>
        </Link>

        {/* Desktop Links */}
        <nav className="hidden xl:flex items-center gap-0.5" aria-label="Main navigation">
          {PRIMARY_LINKS.map((item) => {
            const Icon = item.icon
            return (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.end}
                className={({ isActive }) =>
                  `inline-flex items-center gap-1 rounded-lg px-2 py-2 text-[12.5px] font-semibold whitespace-nowrap transition-colors ${
                    isActive
                      ? 'bg-blue-50 text-blue-700'
                      : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
                  }`
                }
              >
                <Icon className="h-3.5 w-3.5 shrink-0" />
                {item.label}
              </NavLink>
            )
          })}
        </nav>

        {/* Right Actions */}
        <div className="hidden md:flex items-center gap-1.5 shrink-0">
          <NavLink
            to="/my-bookings"
            className={({ isActive }) =>
              `inline-flex items-center gap-1.5 rounded-lg px-2.5 py-2 text-[12.5px] font-semibold whitespace-nowrap transition-colors ${
                isActive
                  ? 'bg-blue-50 text-blue-700'
                  : 'text-slate-700 hover:bg-slate-100'
              }`
            }
          >
            <Briefcase className="h-3.5 w-3.5" />
            My Bookings
          </NavLink>

          {isAuthenticated ? (
            <div className="relative pl-1" ref={profileRef}>
              <button
                type="button"
                onClick={() => setProfileOpen((v) => !v)}
                className="flex items-center gap-2 rounded-full border border-slate-200 bg-slate-50 px-2.5 py-1.5 text-xs font-semibold text-slate-800 hover:bg-slate-100 transition-colors cursor-pointer"
                aria-expanded={profileOpen}
              >
                <span className="flex h-6 w-6 items-center justify-center rounded-full bg-blue-600 text-[11px] font-bold text-white">
                  {user.name?.charAt(0).toUpperCase() || 'U'}
                </span>
                <span className="max-w-[90px] truncate">{user.name}</span>
                <ChevronDown className="h-3.5 w-3.5 text-slate-400" />
              </button>
              {profileOpen && (
                <div className="absolute right-0 mt-2 w-52 overflow-hidden rounded-2xl border border-slate-200 bg-white py-1.5 shadow-xl z-50">
                  <div className="border-b border-slate-100 px-3.5 py-2">
                    <p className="truncate text-xs font-bold text-slate-900">{user.name}</p>
                    <p className="truncate text-[11px] text-slate-500">{user.email}</p>
                  </div>
                  <Link to="/profile" onClick={() => setProfileOpen(false)} className="flex items-center gap-2 px-3.5 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50">
                    <User className="h-3.5 w-3.5 text-slate-400" /> Profile
                  </Link>
                  <Link to="/my-bookings" onClick={() => setProfileOpen(false)} className="flex items-center gap-2 px-3.5 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50">
                    <Briefcase className="h-3.5 w-3.5 text-slate-400" /> My Bookings
                  </Link>
                  <Link to="/wishlist" onClick={() => setProfileOpen(false)} className="flex items-center gap-2 px-3.5 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50">
                    <Heart className="h-3.5 w-3.5 text-rose-400" /> Wishlist ({wishlistCount})
                  </Link>
                  <Link to="/profile?tab=preferences" onClick={() => setProfileOpen(false)} className="flex items-center gap-2 px-3.5 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50">
                    <Settings className="h-3.5 w-3.5 text-slate-400" /> Preferences
                  </Link>
                  <button
                    type="button"
                    onClick={handleLogout}
                    className="mt-1 flex w-full items-center gap-2 border-t border-slate-100 px-3.5 py-2 text-xs font-semibold text-rose-600 hover:bg-rose-50 cursor-pointer"
                  >
                    <LogOut className="h-3.5 w-3.5" /> Sign Out
                  </button>
                </div>
              )}
            </div>
          ) : (
            <div className="flex items-center gap-1.5">
              <Link
                to="/login"
                className="inline-flex items-center gap-1.5 rounded-xl bg-gradient-to-r from-blue-600 to-indigo-600 px-3.5 py-2 text-[13px] font-semibold text-white shadow-sm shadow-blue-600/20 hover:from-blue-700 hover:to-indigo-700 whitespace-nowrap transition-all"
              >
                <User className="h-3.5 w-3.5" />
                Login / Register
              </Link>
            </div>
          )}
        </div>

        {/* Tablet/Mobile Toggle */}
        <button
          type="button"
          onClick={() => setMobileOpen((v) => !v)}
          className="inline-flex xl:hidden h-10 w-10 items-center justify-center rounded-xl border border-slate-200 text-slate-700 hover:bg-slate-100 transition-colors cursor-pointer"
          aria-label="Toggle navigation menu"
          aria-expanded={mobileOpen}
        >
          {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </button>
      </div>

      {/* Mobile / Tablet Drawer */}
      {mobileOpen && (
        <div className="xl:hidden border-t border-slate-200 bg-white px-4 pb-5 pt-3 shadow-xl animate-fade-up">
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-1.5">
            {[
              ...PRIMARY_LINKS,
              { to: '/my-bookings', label: 'My Bookings', icon: Briefcase },
            ].map((item) => {
              const Icon = item.icon
              return (
                <NavLink
                  key={item.to}
                  to={item.to}
                  end={item.end}
                  onClick={() => setMobileOpen(false)}
                  className={({ isActive }) =>
                    `flex items-center gap-2 rounded-xl px-3 py-2.5 text-sm font-semibold transition-colors ${
                      isActive
                        ? 'bg-blue-50 text-blue-700 border border-blue-100'
                        : 'text-slate-700 hover:bg-slate-100 border border-transparent'
                    }`
                  }
                >
                  <Icon className="h-4 w-4 shrink-0" />
                  <span className="truncate">{item.label}</span>
                </NavLink>
              )
            })}
          </div>

          <div className="mt-4 flex flex-col sm:flex-row gap-2 border-t border-slate-100 pt-3">
            {isAuthenticated ? (
              <div className="flex w-full items-center justify-between rounded-xl bg-slate-50 px-3 py-2.5 border border-slate-200">
                <div className="flex items-center gap-2.5">
                  <span className="flex h-8 w-8 items-center justify-center rounded-full bg-blue-600 text-xs font-bold text-white">
                    {user.name?.charAt(0).toUpperCase() || 'U'}
                  </span>
                  <div className="text-left">
                    <p className="text-sm font-bold text-slate-900 leading-tight">{user.name}</p>
                    <p className="text-xs text-slate-500">{user.email}</p>
                  </div>
                </div>
                <button
                  onClick={handleLogout}
                  className="inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold text-rose-600 hover:bg-rose-50 cursor-pointer"
                >
                  <LogOut className="h-3.5 w-3.5" />
                  Logout
                </button>
              </div>
            ) : (
              <>
                <Link
                  to="/login"
                  onClick={() => setMobileOpen(false)}
                  className="flex-1 inline-flex items-center justify-center gap-2 rounded-xl bg-blue-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-blue-700"
                >
                  <User className="h-4 w-4" />
                  Login
                </Link>
                <Link
                  to="/register"
                  onClick={() => setMobileOpen(false)}
                  className="flex-1 inline-flex items-center justify-center gap-2 rounded-xl border border-slate-300 bg-white px-4 py-2.5 text-sm font-semibold text-slate-800 hover:bg-slate-50"
                >
                  Create Account
                </Link>
              </>
            )}
          </div>
        </div>
      )}
    </header>
  )
}

