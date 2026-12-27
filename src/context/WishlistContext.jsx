import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react'
import { useAuth } from './AuthContext'

const WishlistContext = createContext(null)

function getStorageKey(user) {
  return user?.id ? `travelease_wishlist_${user.id}` : 'travelease_wishlist_guest'
}

function readItems(key) {
  try {
    const raw = localStorage.getItem(key)
    return raw ? JSON.parse(raw) : []
  } catch {
    return []
  }
}

export function WishlistProvider({ children }) {
  const { user } = useAuth()
  const storageKey = getStorageKey(user)
  const [items, setItems] = useState(() => readItems(storageKey))

  useEffect(() => {
    setItems(readItems(storageKey))
  }, [storageKey])

  const persist = useCallback(
    (next) => {
      setItems(next)
      try {
        localStorage.setItem(storageKey, JSON.stringify(next))
      } catch {
        // ignore
      }
    },
    [storageKey]
  )

  const isWishlisted = useCallback(
    (id) => items.some((item) => item.id === id),
    [items]
  )

  const toggleWishlist = useCallback(
    (entry) => {
      if (!entry?.id) return false
      const exists = items.some((item) => item.id === entry.id)
      if (exists) {
        persist(items.filter((item) => item.id !== entry.id))
        return false
      }
      persist([
        {
          ...entry,
          savedAt: new Date().toISOString(),
        },
        ...items,
      ])
      return true
    },
    [items, persist]
  )

  const removeFromWishlist = useCallback(
    (id) => {
      persist(items.filter((item) => item.id !== id))
    },
    [items, persist]
  )

  const clearWishlist = useCallback(() => {
    persist([])
  }, [persist])

  const value = useMemo(
    () => ({
      items,
      count: items.length,
      isWishlisted,
      toggleWishlist,
      removeFromWishlist,
      clearWishlist,
    }),
    [items, isWishlisted, toggleWishlist, removeFromWishlist, clearWishlist]
  )

  return (
    <WishlistContext.Provider value={value}>
      {children}
    </WishlistContext.Provider>
  )
}

export function useWishlist() {
  const ctx = useContext(WishlistContext)
  if (!ctx) throw new Error('useWishlist must be used inside WishlistProvider')
  return ctx
}

