import { useState, useCallback, type ReactNode } from 'react'
import { authService } from '../services/auth.service'
import type { RegisterData, User } from '../types'
import { AuthContext } from './auth-context'

function readSessionUser(): User | null {
  return authService.getSession()?.user ?? null
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(readSessionUser)
  const [isLoading] = useState(false)

  const login = useCallback(async (email: string, senha: string, remember: boolean) => {
    const session = await authService.login({ email, senha, remember })
    setUser(session.user)
  }, [])

  const loginWithGoogle = useCallback(async (credential: string, remember = true) => {
    const session = await authService.loginWithGoogle(credential, remember)
    setUser(session.user)
  }, [])

  const register = useCallback(async (data: RegisterData) => {
    const session = await authService.register(data)
    setUser(session.user)
  }, [])

  const logout = useCallback(() => {
    authService.logout()
    setUser(null)
  }, [])

  return (
    <AuthContext.Provider
      value={{
        user,
        isAuthenticated: user !== null,
        isLoading,
        login,
        loginWithGoogle,
        register,
        logout,
        setUser,
      }}
    >
      {children}
    </AuthContext.Provider>
  )
}