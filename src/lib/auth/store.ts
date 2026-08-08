import { create } from 'zustand'

import type { Profile } from '@/types'

export type AuthStatus = 'loading' | 'authenticated' | 'unauthenticated'

type AuthState = {
  status: AuthStatus
  user: Profile | null
  setUser: (user: Profile | null) => void
}

/**
 * Estado da sessão. Não persiste nada por conta própria — quem guarda a
 * sessão é o provider (localStorage no mock, cookie/JWT no Supabase).
 */
export const useAuthStore = create<AuthState>((set) => ({
  status: 'loading',
  user: null,
  setUser: (user) => {
    set({ user, status: user ? 'authenticated' : 'unauthenticated' })
  },
}))
