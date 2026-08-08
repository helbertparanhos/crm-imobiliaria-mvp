import type { Profile } from '@/types'

export type Credentials = {
  email: string
  password: string
}

/**
 * Contrato de autenticação. A implementação mockada (Fase 2) e a do Supabase
 * Auth (quando houver projeto e chaves) respeitam a MESMA assinatura — é a
 * mesma ideia da camada de dados do SPEC §4: trocar a implementação não pode
 * exigir mexer em tela nem em guard de rota.
 */
export type AuthProvider = {
  /** Sessão persistida, se houver. Roda uma vez no boot do app. */
  getSession: () => Promise<Profile | null>
  signIn: (credentials: Credentials) => Promise<Profile>
  signOut: () => Promise<void>
}

export class AuthError extends Error {
  constructor(message: string) {
    super(message)
    this.name = 'AuthError'
  }
}
