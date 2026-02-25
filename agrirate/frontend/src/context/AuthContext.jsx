import { createContext, useContext, useState, useEffect } from 'react'
import api from '../api/axios'

const AuthContext = createContext(null)

export const AuthProvider = ({ children }) => {
  const [user, setUser]       = useState(null)
  const [loading, setLoading] = useState(true)
  const [checked, setChecked] = useState(false)

  useEffect(() => {
    // Only run ONCE on app start
    if (checked) return
    setChecked(true)

    // Add timeout to prevent infinite loading
    const timeout = setTimeout(() => {
      setLoading(false)
      setUser(null)
    }, 5000) // 5 second timeout

    api.get('/auth/me')
      .then(res => {
        clearTimeout(timeout)
        setUser(res.data.data)
      })
      .catch(() => {
        clearTimeout(timeout)
        // Clear any stale session data
        setUser(null)
        // Optionally clear any stored tokens
        document.cookie = 'token=; expires=Thu, 01 Jan 1970 00:00:00 UTC; path=/;'
      })
      .finally(() => {
        clearTimeout(timeout)
        setLoading(false)
      })
  }, [checked])

  const login = async (username, password) => {
    const res = await api.post('/auth/login', { username, password })
    setUser(res.data.data)
    return res.data.data
  }

  const logout = async () => {
    try { await api.post('/auth/logout') } catch {}
    setUser(null)
  }

  return (
    <AuthContext.Provider value={{ user, loading, login, logout }}>
      {children}
    </AuthContext.Provider>
  )
}

export const useAuth = () => useContext(AuthContext)