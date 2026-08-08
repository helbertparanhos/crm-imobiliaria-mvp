import { DATA_SOURCE } from '@/lib/data-source'

import { mockAuthProvider } from './provider.mock'
import { AuthError, type AuthProvider } from './types'

/**
 * Costura para o Supabase Auth.
 *
 * Ainda não implementado — e de propósito. Faltam duas coisas, nenhuma delas
 * escrevível às cegas:
 *  1. `VITE_SUPABASE_URL` e `VITE_SUPABASE_ANON_KEY` (não existem no ambiente);
 *  2. a tabela `profiles`, de onde sai o papel do usuário, que é da Fase 3.
 *
 * O CLAUDE.md também proíbe criar o client Supabase antes da Fase 3. Quando as
 * duas peças existirem, basta preencher este objeto: nem tela, nem guard, nem
 * componente muda.
 */
const supabaseAuthProvider: AuthProvider = {
  getSession: () => {
    throw new AuthError('Supabase Auth entra na Fase 3, junto com a tabela profiles.')
  },
  signIn: () => {
    throw new AuthError('Supabase Auth entra na Fase 3, junto com a tabela profiles.')
  },
  signOut: () => {
    throw new AuthError('Supabase Auth entra na Fase 3, junto com a tabela profiles.')
  },
}

export const authProvider: AuthProvider =
  DATA_SOURCE === 'supabase' ? supabaseAuthProvider : mockAuthProvider
