import { db } from '@/mocks/db'
import { simulateWrite } from '@/mocks/latency'
import type { Profile } from '@/types'

import { AuthError, type AuthProvider, type Credentials } from './types'

const SESSION_KEY = 'crm-auth-session'

/**
 * Senha única de desenvolvimento. Vive aqui, e não em `Profile`, porque
 * credencial e perfil são coisas separadas — no Supabase a senha fica em
 * `auth.users` e o papel em `profiles` (SPEC §5).
 */
export const DEV_PASSWORD = 'senha123'

function readStoredId(): string | null {
  try {
    return window.localStorage.getItem(SESSION_KEY)
  } catch {
    return null
  }
}

function writeStoredId(id: string | null): void {
  try {
    if (id === null) {
      window.localStorage.removeItem(SESSION_KEY)
    } else {
      window.localStorage.setItem(SESSION_KEY, id)
    }
  } catch {
    // Sem localStorage a sessão simplesmente não persiste entre recargas.
  }
}

async function getSession(): Promise<Profile | null> {
  const id = readStoredId()

  if (id === null) {
    return null
  }

  const profile = db.profiles.find((p) => p.id === id && p.active)

  // Usuário desativado depois do login perde a sessão na próxima carga.
  if (!profile) {
    writeStoredId(null)
    return null
  }

  return profile
}

async function signIn({ email, password }: Credentials): Promise<Profile> {
  await simulateWrite(null)

  const profile = db.profiles.find(
    (p) => p.email.toLowerCase() === email.trim().toLowerCase(),
  )

  // Mensagem genérica de propósito: não revela se o e-mail existe.
  if (!profile || password !== DEV_PASSWORD) {
    throw new AuthError('E-mail ou senha inválidos.')
  }

  if (!profile.active) {
    throw new AuthError('Esta conta está desativada. Fale com o gestor.')
  }

  writeStoredId(profile.id)

  return profile
}

async function signOut(): Promise<void> {
  writeStoredId(null)
  await simulateWrite(null)
}

export const mockAuthProvider: AuthProvider = { getSession, signIn, signOut }
