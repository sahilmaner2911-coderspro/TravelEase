import { useCallback, useEffect, useState } from 'react'
import { Link, useNavigate, useSearchParams } from 'react-router-dom'
import {
  LayoutDashboard,
  User,
  Briefcase,
  Compass,
  Heart,
  Users,
  FileText,
  SlidersHorizontal,
  Globe,
  Award,
  Bell,
  Shield,
  HelpCircle,
  LogOut,
  LogIn,
} from 'lucide-react'
import { useAuth } from '../context/AuthContext'
import { useBookings } from '../context/BookingContext'
import { useWishlist } from '../context/WishlistContext'
import { useToast } from '../components/ToastProvider'
import { profileApi } from '../services/api'
import { LoadingState, ErrorState } from '../components/StateViews'
import { OverviewSection } from '../components/profile/OverviewSection'
import { PersonalInfoSection } from '../components/profile/PersonalInfoSection'
import { BookingsSection } from '../components/profile/BookingsSection'
import { TripsSection } from '../components/profile/TripsSection'
import { WishlistSection } from '../components/profile/WishlistSection'
import { SavedTravellersSection } from '../components/profile/SavedTravellersSection'
import { TravelDocumentsSection } from '../components/profile/TravelDocumentsSection'
import { TravelPreferencesSection } from '../components/profile/TravelPreferencesSection'
import { RegionalSettingsSection } from '../components/profile/RegionalSettingsSection'
import { RewardsSection } from '../components/profile/RewardsSection'
import { NotificationsSection } from '../components/profile/NotificationsSection'
import { SecuritySection } from '../components/profile/SecuritySection'
import { SupportSection } from '../components/profile/SupportSection'

const NAV_ITEMS = [
  { id: 'overview', label: 'Overview', icon: LayoutDashboard },
  { id: 'personal', label: 'Personal Information', icon: User },
  { id: 'bookings', label: 'My Bookings', icon: Briefcase },
  { id: 'trips', label: 'My Trips', icon: Compass },
  { id: 'wishlist', label: 'My Wishlist', icon: Heart },
  { id: 'travellers', label: 'Saved Travellers', icon: Users },
  { id: 'documents', label: 'Travel Documents', icon: FileText },
  { id: 'preferences', label: 'Travel Preferences', icon: SlidersHorizontal },
  { id: 'regional', label: 'Country, Currency & Language', icon: Globe },
  { id: 'rewards', label: 'Rewards & Coupons', icon: Award },
  { id: 'notifications', label: 'Notification Centre', icon: Bell },
  { id: 'security', label: 'Login & Security', icon: Shield },
  { id: 'support', label: 'Help & Support', icon: HelpCircle },
]

export function ProfilePage() {
  const [searchParams, setSearchParams] = useSearchParams()
  const navigate = useNavigate()
  const { user, isAuthenticated, logout, updateUser } = useAuth()
  const {
    bookings,
    loading: bookingsLoading,
    error: bookingsError,
    dataSource: bookingsSource,
    refreshBookings,
    cancelBooking,
  } = useBookings()
  const { items: wishlistItems, count: wishlistCount, removeFromWishlist } = useWishlist()
  const { pushToast } = useToast()

  const requestedTab = searchParams.get('tab') || 'overview'
  const activeTab = NAV_ITEMS.some((i) => i.id === requestedTab) ? requestedTab : 'overview'

  const setActiveTab = (tabId) => {
    const next = new URLSearchParams(searchParams)
    next.set('tab', tabId)
    setSearchParams(next, { replace: true })
  }

  const userId = user?.id || 'guest'

  const scopedBookings = bookings.filter((b) => {
    if (!isAuthenticated) return bookingsSource === 'mock'
    if (b.userId) return b.userId === user.id
    return bookingsSource === 'mock'
  })

  const [profile, setProfile] = useState(null)
  const [preferences, setPreferences] = useState(null)
  const [travellers, setTravellers] = useState([])
  const [documents, setDocuments] = useState([])
  const [notifications, setNotifications] = useState([])
  const [tickets, setTickets] = useState([])
  const [sources, setSources] = useState({
    profile: 'mock',
    prefs: 'mock',
    travellers: 'mock',
    documents: 'mock',
    notifications: 'mock',
    tickets: 'mock',
  })
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)

  const loadDashboard = useCallback(async () => {
    setLoading(true)
    setError(null)
    try {
      const [profRes, prefRes, trvRes, docRes, notifRes, tktRes] = await Promise.all([
        profileApi.getProfile(user),
        profileApi.getPreferences(userId),
        profileApi.getTravellers(userId),
        profileApi.getDocuments(userId),
        profileApi.getNotifications(user?.id || null),
        profileApi.getSupportTickets(userId),
      ])
      setProfile(profRes.data)
      setPreferences(prefRes.data)
      setTravellers(trvRes.data)
      setDocuments(docRes.data)
      setNotifications(notifRes.data)
      setTickets(tktRes.data)
      setSources({
        profile: profRes.source,
        prefs: prefRes.source,
        travellers: trvRes.source,
        documents: docRes.source,
        notifications: notifRes.source,
        tickets: tktRes.source,
      })
    } catch (err) {
      setError(err.message || 'Unable to load your profile dashboard.')
    } finally {
      setLoading(false)
    }
  }, [user, userId])

  useEffect(() => {
    loadDashboard()
  }, [loadDashboard])

  const unreadCount = notifications.filter((n) => !n.read).length

  const handleSaveProfile = async (nextProfile) => {
    const res = await profileApi.updateProfile(user, nextProfile)
    setProfile(res.data)
    setSources((s) => ({ ...s, profile: res.source }))
    if (isAuthenticated) {
      updateUser({ name: res.data.fullName, email: res.data.email, phone: res.data.phone })
    }
    pushToast('Profile changes saved successfully.', 'success')
  }

  const handleSavePreferences = async (nextPrefs) => {
    const merged = { ...preferences, ...nextPrefs }
    const res = await profileApi.updatePreferences(userId, merged)
    setPreferences(res.data)
    setSources((s) => ({ ...s, prefs: res.source }))
    pushToast('Travel preferences saved successfully.', 'success')
  }

  const handleAddTraveller = async (payload) => {
    const res = await profileApi.addTraveller(userId, payload)
    setTravellers((prev) => [res.data, ...prev])
    pushToast('Saved traveller added.', 'success')
  }

  const handleUpdateTraveller = async (id, payload) => {
    const res = await profileApi.updateTraveller(userId, id, payload)
    setTravellers((prev) => prev.map((t) => (t.id === id ? res.data : t)))
    pushToast('Traveller updated.', 'success')
  }

  const handleDeleteTraveller = async (id) => {
    await profileApi.deleteTraveller(userId, id)
    setTravellers((prev) => prev.filter((t) => t.id !== id))
    pushToast('Traveller removed.', 'info')
  }

  const handleAddDocument = async (payload) => {
    const res = await profileApi.addDocument(userId, payload)
    setDocuments((prev) => [res.data, ...prev])
    pushToast('Document saved securely.', 'success')
  }

  const handleDeleteDocument = async (id) => {
    await profileApi.deleteDocument(userId, id)
    setDocuments((prev) => prev.filter((d) => d.id !== id))
    pushToast('Document deleted.', 'info')
  }

  const handleMarkNotificationRead = async (id) => {
    await profileApi.markNotificationRead(userId, id)
    setNotifications((prev) => prev.map((n) => (n.id === id ? { ...n, read: true } : n)))
  }

  const handleMarkAllRead = async () => {
    const next = notifications.map((n) => ({ ...n, read: true }))
    setNotifications(next)
    profileApi.saveNotificationsLocal(userId, next)
    pushToast('All notifications marked as read.', 'info')
  }

  const handleDeleteNotification = (id) => {
    const next = notifications.filter((n) => n.id !== id)
    setNotifications(next)
    profileApi.saveNotificationsLocal(userId, next)
  }

  const handleToggle2FA = async () => {
    const nextVal = !profile?.twoFactorEnabled
    const res = await profileApi.updateProfile(user, { ...profile, twoFactorEnabled: nextVal })
    setProfile(res.data)
    pushToast(nextVal ? 'Two-factor preference enabled.' : 'Two-factor preference disabled.', 'info')
  }

  const handleCreateTicket = async (payload) => {
    const res = await profileApi.createSupportTicket(userId, payload)
    setTickets((prev) => [res.data, ...prev])
    pushToast(`Support ticket ${res.data.id} submitted.`, 'success')
  }

  const handleCancelBooking = async (id) => {
    await cancelBooking(id)
    pushToast(`Booking ${id} marked as cancelled.`, 'info')
  }

  const handleLogout = () => {
    logout()
    pushToast('Signed out successfully.', 'info')
    navigate('/')
  }

  const getBadgeCount = (id) => {
    if (id === 'bookings') return scopedBookings.length
    if (id === 'documents') return documents.length
    if (id === 'notifications') return unreadCount
    return 0
  }

  const userName = profile?.displayName || profile?.fullName || user?.name || 'Guest Traveler'
  const userEmail = profile?.email || user?.email || 'Not signed in'

  return (
    <div className="bg-[#F8FAFC] min-h-[85vh]">
      {/* Subtle Light Guest Strip */}
      {!isAuthenticated && (
        <div className="border-b border-blue-100 bg-blue-50/70">
          <div className="mx-auto max-w-7xl px-4 py-2 sm:px-6 lg:px-8 flex flex-wrap items-center justify-between gap-2 text-xs text-blue-900">
            <span className="font-medium">
              Sign in to access your private TravelEase profile, bookings, saved travellers, and preferences.
            </span>
            <Link
              to="/login"
              className="inline-flex items-center gap-1.5 rounded-lg bg-blue-600 px-3 py-1 font-bold text-white hover:bg-blue-700"
            >
              <LogIn className="h-3.5 w-3.5" /> Sign In
            </Link>
          </div>
        </div>
      )}

      <div className="mx-auto max-w-7xl px-4 py-6 sm:px-6 lg:px-8">
        {/* Mobile Horizontal Tab Bar */}
        <div className="mb-5 flex lg:hidden gap-2 overflow-x-auto pb-2 no-scrollbar">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon
            const active = activeTab === item.id
            const count = getBadgeCount(item.id)
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setActiveTab(item.id)}
                className={`inline-flex shrink-0 items-center gap-1.5 rounded-xl border px-3 py-2 text-xs font-bold transition-colors cursor-pointer ${
                  active
                    ? 'border-blue-600 bg-blue-50 text-blue-700'
                    : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
                }`}
              >
                <Icon className="h-3.5 w-3.5" />
                <span className="whitespace-nowrap">{item.label}</span>
                {count > 0 && (
                  <span
                    className={`rounded-full px-1.5 text-[10px] tabular-nums ${
                      item.id === 'notifications' && unreadCount > 0
                        ? 'bg-rose-500 text-white'
                        : 'bg-slate-100 text-slate-600'
                    }`}
                  >
                    {count}
                  </span>
                )}
              </button>
            )
          })}
        </div>

        <div className="flex flex-col lg:flex-row gap-6 items-start">
          {/* Desktop Fixed White Left Sidebar */}
          <aside className="hidden lg:flex lg:w-64 xl:w-[272px] shrink-0 flex-col rounded-2xl border border-slate-200 bg-white sticky top-24 overflow-hidden">
            {/* Top User Header */}
            <div className="flex items-center gap-3 border-b border-slate-100 p-4">
              <div className="h-10 w-10 shrink-0 overflow-hidden rounded-full bg-blue-100 text-blue-700 flex items-center justify-center text-sm font-extrabold">
                {profile?.avatarUrl ? (
                  <img src={profile.avatarUrl} alt={userName} className="h-full w-full object-cover" />
                ) : (
                  userName.charAt(0).toUpperCase()
                )}
              </div>
              <div className="min-w-0">
                <p className="truncate text-sm font-extrabold text-slate-900">{userName}</p>
                <p className="truncate text-[11px] text-slate-500">{userEmail}</p>
              </div>
            </div>

            {/* Navigation List */}
            <nav className="p-2 space-y-0.5 flex-1" aria-label="Profile dashboard sections">
              {NAV_ITEMS.map((item) => {
                const Icon = item.icon
                const active = activeTab === item.id
                const count = getBadgeCount(item.id)
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => setActiveTab(item.id)}
                    className={`relative flex w-full items-center justify-between gap-2 rounded-lg px-3 py-2 text-left text-[13px] font-semibold transition-colors cursor-pointer ${
                      active
                        ? 'bg-blue-50 text-blue-700'
                        : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900'
                    }`}
                  >
                    {active && (
                      <span
                        aria-hidden="true"
                        className="absolute left-0 top-1.5 bottom-1.5 w-[3px] rounded-r-full bg-blue-600"
                      />
                    )}
                    <span className="flex items-center gap-2.5 min-w-0">
                      <Icon className={`h-4 w-4 shrink-0 ${active ? 'text-blue-600' : 'text-slate-400'}`} />
                      <span className="truncate">{item.label}</span>
                    </span>
                    {count > 0 && (
                      <span
                        className={`rounded-full px-2 py-0.5 text-[10.5px] font-bold tabular-nums shrink-0 ${
                          item.id === 'notifications' && unreadCount > 0
                            ? 'bg-rose-500 text-white'
                            : 'bg-slate-100 text-slate-600'
                        }`}
                      >
                        {count}
                      </span>
                    )}
                  </button>
                )
              })}
            </nav>

            {/* Bottom Pinned Sign Out */}
            <div className="border-t border-slate-100 p-2.5">
              {isAuthenticated ? (
                <button
                  type="button"
                  onClick={handleLogout}
                  className="flex w-full items-center gap-2.5 rounded-lg px-3 py-2 text-[13px] font-semibold text-rose-600 hover:bg-rose-50 transition-colors cursor-pointer"
                >
                  <LogOut className="h-4 w-4" /> Sign Out
                </button>
              ) : (
                <Link
                  to="/login"
                  className="flex w-full items-center justify-center gap-1.5 rounded-lg bg-blue-600 px-3 py-2 text-xs font-bold text-white hover:bg-blue-700"
                >
                  <LogIn className="h-3.5 w-3.5" /> Sign In / Register
                </Link>
              )}
            </div>
          </aside>

          {/* Main Content Area */}
          <section className="flex-1 min-w-0 w-full">
            {loading ? (
              <div className="rounded-2xl border border-slate-200 bg-white p-10">
                <LoadingState message="Loading your TravelEase Profile Dashboard..." />
              </div>
            ) : error ? (
              <ErrorState title="Could not load dashboard" message={error} onRetry={loadDashboard} />
            ) : (
              <>
                {activeTab === 'overview' && (
                  <OverviewSection
                    user={user}
                    profile={profile}
                    bookings={scopedBookings}
                    wishlistCount={wishlistCount}
                    travellersCount={travellers.length}
                    documentsCount={documents.length}
                    unreadNotifications={unreadCount}
                    onNavigateTab={setActiveTab}
                  />
                )}
                {activeTab === 'personal' && (
                  <PersonalInfoSection
                    profile={profile}
                    dataSource={sources.profile}
                    onSave={handleSaveProfile}
                  />
                )}
                {activeTab === 'bookings' && (
                  <BookingsSection
                    bookings={scopedBookings}
                    loading={bookingsLoading}
                    error={bookingsError}
                    dataSource={bookingsSource}
                    onRefresh={refreshBookings}
                    onCancel={handleCancelBooking}
                  />
                )}
                {activeTab === 'trips' && (
                  <TripsSection bookings={scopedBookings} dataSource={bookingsSource} />
                )}
                {activeTab === 'wishlist' && (
                  <WishlistSection
                    items={wishlistItems}
                    onRemove={(item) => {
                      removeFromWishlist(item.id)
                      pushToast(`Removed ${item.title} from wishlist.`, 'info')
                    }}
                  />
                )}
                {activeTab === 'travellers' && (
                  <SavedTravellersSection
                    travellers={travellers}
                    dataSource={sources.travellers}
                    onAdd={handleAddTraveller}
                    onUpdate={handleUpdateTraveller}
                    onDelete={handleDeleteTraveller}
                  />
                )}
                {activeTab === 'documents' && (
                  <TravelDocumentsSection
                    documents={documents}
                    dataSource={sources.documents}
                    onAdd={handleAddDocument}
                    onDelete={handleDeleteDocument}
                  />
                )}
                {activeTab === 'preferences' && (
                  <TravelPreferencesSection
                    preferences={preferences}
                    dataSource={sources.prefs}
                    onSave={handleSavePreferences}
                  />
                )}
                {activeTab === 'regional' && (
                  <RegionalSettingsSection
                    onSyncPreferences={(patch) => handleSavePreferences(patch)}
                    pushToast={pushToast}
                  />
                )}
                {activeTab === 'rewards' && (
                  <RewardsSection
                    profile={profile}
                    bookingsCount={scopedBookings.length}
                    dataSource={sources.profile}
                    pushToast={pushToast}
                  />
                )}
                {activeTab === 'notifications' && (
                  <NotificationsSection
                    notifications={notifications}
                    dataSource={sources.notifications}
                    onMarkRead={handleMarkNotificationRead}
                    onMarkAllRead={handleMarkAllRead}
                    onDelete={handleDeleteNotification}
                  />
                )}
                {activeTab === 'security' && (
                  <SecuritySection
                    profile={profile}
                    onToggle2FA={handleToggle2FA}
                    onLogout={handleLogout}
                    pushToast={pushToast}
                  />
                )}
                {activeTab === 'support' && (
                  <SupportSection
                    tickets={tickets}
                    dataSource={sources.tickets}
                    onCreateTicket={handleCreateTicket}
                  />
                )}
              </>
            )}
          </section>
        </div>
      </div>
    </div>
  )
}
