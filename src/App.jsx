import { BrowserRouter, Routes, Route, useLocation } from 'react-router-dom'
import { useEffect } from 'react'
import { Navbar } from './components/Navbar'
import { Footer } from './components/Footer'
import { ToastProvider } from './components/ToastProvider'
import { AuthProvider } from './context/AuthContext'
import { BookingProvider } from './context/BookingContext'
import { PreferencesProvider } from './context/PreferencesContext'
import { WishlistProvider } from './context/WishlistContext'
import { HomePage } from './pages/HomePage'
import { SearchResultsPage } from './pages/SearchResultsPage'
import { FlightMapExplorerPage } from './pages/FlightMapExplorerPage'
import { FlightBookingPage } from './pages/FlightBookingPage'
import { ExplorePage } from './pages/ExplorePage'
import { AiPlannerPage } from './pages/AiPlannerPage'
import { OffersPage } from './pages/OffersPage'
import { MyBookingsPage } from './pages/MyBookingsPage'
import { WishlistPage } from './pages/WishlistPage'
import { ProfilePage } from './pages/ProfilePage'
import { LoginPage } from './pages/LoginPage'
import { RegisterPage } from './pages/RegisterPage'
import { NotFoundPage } from './pages/NotFoundPage'

function ScrollToTop() {
  const { pathname } = useLocation()
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'instant' })
  }, [pathname])
  return null
}

function AppShell() {
  return (
    <div className="flex min-h-screen flex-col bg-slate-50">
      <ScrollToTop />
      <Navbar />
      <main className="flex-1">
        <Routes>
          <Route path="/" element={<HomePage />} />
          <Route path="/bus" element={<SearchResultsPage key="bus" mode="bus" />} />
          <Route path="/flights" element={<SearchResultsPage key="flights" mode="flights" />} />
          <Route path="/flights/international" element={<FlightMapExplorerPage initialScope="INTERNATIONAL" />} />
          <Route path="/flights/domestic" element={<FlightMapExplorerPage initialScope="DOMESTIC" />} />
          <Route path="/flights/book" element={<FlightBookingPage />} />
          <Route path="/trains" element={<SearchResultsPage key="trains" mode="trains" />} />
          <Route path="/hotels" element={<SearchResultsPage key="hotels" mode="hotels" />} />
          <Route path="/explore" element={<ExplorePage />} />
          <Route path="/ai-planner" element={<AiPlannerPage />} />
          <Route path="/offers" element={<OffersPage />} />
          <Route path="/my-bookings" element={<MyBookingsPage />} />
          <Route path="/wishlist" element={<WishlistPage />} />
          <Route path="/profile" element={<ProfilePage />} />
          <Route path="/login" element={<LoginPage />} />
          <Route path="/register" element={<RegisterPage />} />
          <Route path="*" element={<NotFoundPage />} />
        </Routes>
      </main>
      <Footer />
    </div>
  )
}

export default function App() {
  return (
    <BrowserRouter>
      <ToastProvider>
        <PreferencesProvider>
          <AuthProvider>
            <WishlistProvider>
              <BookingProvider>
                <AppShell />
              </BookingProvider>
            </WishlistProvider>
          </AuthProvider>
        </PreferencesProvider>
      </ToastProvider>
    </BrowserRouter>
  )
}

