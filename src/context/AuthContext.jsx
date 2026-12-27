import { createContext, useCallback, useContext, useState } from 'react'
import { authApi } from '../services/api'

const AuthContext = createContext(null)

function readStoredUser() {
  try {
    const raw = localStorage.getItem('travelease_user')
    return raw ? JSON.parse(raw) : null
  } catch {
    return null
  }
}

export function AuthProvider({ children }) {
  const [user, setUser] = useState(readStoredUser)
  const [authSource, setAuthSource] = useState(null)

  const login = useCallback(async (credentials) => {
    const res = await authApi.login(credentials)
    localStorage.setItem('travelease_token', res.data.token)
    localStorage.setItem('travelease_user', JSON.stringify(res.data.user))
    setUser(res.data.user)
    setAuthSource(res.source)
    return res
  }, [])

  const register = useCallback(async (payload) => {
    const res = await authApi.register(payload)
    localStorage.setItem('travelease_token', res.data.token)
    localStorage.setItem('travelease_user', JSON.stringify(res.data.user))
    setUser(res.data.user)
    setAuthSource(res.source)
    return res
  }, [])

  const logout = useCallback(() => {
    localStorage.removeItem('travelease_token')
    localStorage.removeItem('travelease_user')
    setUser(null)
    setAuthSource(null)
  }, [])

  const updateUser = useCallback((partial) => {
    setUser((prev) => {
      if (!prev) return prev
      const next = { ...prev, ...partial }
      try {
        localStorage.setItem('travelease_user', JSON.stringify(next))
      } catch {
        // ignore storage errors
      }
      return next
    })
  }, [])

  return (
    <AuthContext.Provider value={{ user, authSource, login, register, logout, updateUser, isAuthenticated: Boolean(user) }}>
      {children}
    </AuthContext.Provider>
  )
}

export function useAuth() {
  const ctx = useContext(AuthContext)
  if (!ctx) throw new Error('useAuth must be used inside AuthProvider')
  return ctx
}

