import { createContext, useCallback, useContext, useEffect, useState } from 'react'
import api from '../services/api'

const AuthContext = createContext(null)

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null)
  const [loading, setLoading] = useState(true)

  const refreshUser = useCallback(async () => {
    const token = localStorage.getItem('smartshop_token')
    if (!token) {
      setUser(null)
      setLoading(false)
      return null
    }

    try {
      const { data } = await api.get('/me')
      setUser(data.data)
      return data.data
    } catch {
      localStorage.removeItem('smartshop_token')
      setUser(null)
      return null
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    refreshUser()
  }, [refreshUser])

  const login = async (credentials) => {
    const { data } = await api.post('/login', credentials)
    localStorage.setItem('smartshop_token', data.data.token)
    setUser(data.data.user)
    return data.data.user
  }

  const register = async (payload) => {
    const { data } = await api.post('/register', payload)
    localStorage.setItem('smartshop_token', data.data.token)
    setUser(data.data.user)
    return data.data.user
  }

  const logout = async () => {
    try {
      await api.post('/logout')
    } catch {
      // Ignore network errors during logout
    }
    localStorage.removeItem('smartshop_token')
    setUser(null)
  }

  const isAdmin = user?.role?.slug === 'admin' || user?.role?.slug === 'super_admin'

  return (
    <AuthContext.Provider value={{ user, loading, isAdmin, login, register, logout, refreshUser }}>
      {children}
    </AuthContext.Provider>
  )
}

export const useAuth = () => useContext(AuthContext)
