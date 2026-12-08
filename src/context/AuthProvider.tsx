import { useState, useCallback, useEffect, type ReactNode } from 'react'
import type { GoogleSignupProfile } from '../lib/googleSignup'
import { authService } from '../services/auth.service'
import type { RegisterData, User } from '../types'
import type { ProfileEditPayload } from '../utils/cadastroAccount'
import { AuthContext } from './auth-context'

function readSessionUser(): User | null {
  return authService.getSession()?.user ?? null
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(readSessionUser)
  const [isLoading, setIsLoading] = useState(() => readSessionUser() !== null)

  useEffect(() => {
    const session = authService.getSession()
    if (!session) {
      setIsLoading(false)
      return
    }
    let cancelled = false
    void authService.refreshSession().then((next) => {
      if (cancelled) return
      setUser(next?.user ?? null)
      setIsLoading(false)
    })
    return () => {
      cancelled = true
    }
  }, [])

  const login = useCallback(async (email: string, senha: string, remember: boolean) => {
    const session = await authService.login({ email, senha, remember })
    setUser(session.user)
  }, [])

  const register = useCallback(async (data: RegisterData) => {
    const session = await authService.register(data)
    setUser(session.user)
  }, [])

  const registerWithGoogle = useCallback(async (profile: GoogleSignupProfile) => {
    const session = await authService.registerWithGoogle(profile)
    setUser(session.user)
  }, [])

  const updateProfile = useCallback(async (payload: ProfileEditPayload) => {
    const session = await authService.updateProfile(payload)
    setUser(session.user)
  }, [])

  const deleteAccount = useCallback(async () => {
    await authService.deleteAccount()
    setUser(null)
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
        register,
        registerWithGoogle,
        updateProfile,
        deleteAccount,
        logout,
        setUser,
      }}
    >
      {children}
    </AuthContext.Provider>
  )
}