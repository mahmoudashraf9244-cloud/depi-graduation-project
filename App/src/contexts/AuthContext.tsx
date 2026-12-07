import { createContext, useContext, useMemo, useState, type ReactNode } from 'react'
import type { AuthUser } from '../services/authService'

type AuthContextValue = {
  user: AuthUser | null
  token: string | null
  setSession: (token: string, user: AuthUser) => void
  logout: () => void
}
const AuthContext = createContext<AuthContextValue | null>(null)

export function AuthProvider({ children }: { children: ReactNode }) {
  const [token, setToken] = useState(() => localStorage.getItem('nova_space_token'))
  const [user, setUser] = useState<AuthUser | null>(() => {
    const stored = localStorage.getItem('nova_space_user')
    if (!stored) return null
    try {
      return JSON.parse(stored) as AuthUser
    } catch {
      localStorage.removeItem('nova_space_user')
      localStorage.removeItem('nova_space_token')
      return null
    }
  })
  const value = useMemo(
    () => ({
      user,
      token,
      setSession: (nextToken: string, nextUser: AuthUser) => {
        localStorage.setItem('nova_space_token', nextToken)
        localStorage.setItem('nova_space_user', JSON.stringify(nextUser))
        setToken(nextToken)
        setUser(nextUser)
      },
      logout: () => {
        localStorage.removeItem('nova_space_token')
        localStorage.removeItem('nova_space_user')
        setToken(null)
        setUser(null)
      },
    }),
    [token, user],
  )
  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

export function useAuth() {
  const context = useContext(AuthContext)
  if (!context) throw new Error('useAuth must be used inside AuthProvider')
  return context
}
