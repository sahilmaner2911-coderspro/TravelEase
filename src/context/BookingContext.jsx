import { createContext, useCallback, useContext, useEffect, useState } from 'react'
import { bookingsApi } from '../services/api'

const BookingContext = createContext(null)

export function BookingProvider({ children }) {
  const [bookings, setBookings] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const [dataSource, setDataSource] = useState('mock')

  const refreshBookings = useCallback(async () => {
    setLoading(true)
    setError(null)
    try {
      const res = await bookingsApi.list()
      setBookings(res.data)
      setDataSource(res.source)
    } catch (err) {
      setError(err.message || 'Could not load bookings.')
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    refreshBookings()
  }, [refreshBookings])

  const persist = (next) => {
    localStorage.setItem('travelease_demo_bookings', JSON.stringify(next))
  }

  const addBooking = useCallback(async (payload) => {
    const res = await bookingsApi.create(payload)
    setBookings((prev) => {
      const next = [res.data, ...prev]
      persist(next)
      return next
    })
    return res
  }, [])

  const cancelBooking = useCallback(async (id) => {
    await bookingsApi.cancel(id)
    setBookings((prev) => {
      const next = prev.map((b) => (b.id === id ? { ...b, status: 'Cancelled' } : b))
      persist(next)
      return next
    })
  }, [])

  const removeBooking = useCallback((id) => {
    setBookings((prev) => {
      const next = prev.filter((b) => b.id !== id)
      persist(next)
      return next
    })
  }, [])

  return (
    <BookingContext.Provider
      value={{
        bookings,
        loading,
        error,
        dataSource,
        refreshBookings,
        addBooking,
        cancelBooking,
        removeBooking,
      }}
    >
      {children}
    </BookingContext.Provider>
  )
}

export function useBookings() {
  const ctx = useContext(BookingContext)
  if (!ctx) throw new Error('useBookings must be used inside BookingProvider')
  return ctx
}

