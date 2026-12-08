import { createContext } from 'react'
import type { GoogleSignupProfile } from '../lib/googleSignup'
import type { User, RegisterData } from '../types'
import type { ProfileEditPayload } from '../utils/cadastroAccount'

export interface AuthContextValue {
  user: User | null
  isAuthenticated: boolean
  isLoading: boolean
  login: (email: string, senha: string, remember: boolean) => Promise<void>
  register: (data: RegisterData) => Promise<void>
  registerWithGoogle: (profile: GoogleSignupProfile) => Promise<void>
  updateProfile: (payload: ProfileEditPayload) => Promise<void>
  deleteAccount: () => Promise<void>
  logout: () => void
  setUser: (user: User) => void
}

export const AuthContext = createContext<AuthContextValue | null>(null)