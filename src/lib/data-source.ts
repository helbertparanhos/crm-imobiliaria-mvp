/**
 * Decide qual implementação de `repo` cada feature usa (SPEC §4).
 *
 * Fase 1 → `mock` (lê de `src/mocks`).
 * Fase 3 → `supabase`, com a MESMA assinatura de repo. Nenhum componente muda.
 */
export type DataSource = 'mock' | 'supabase'

export const DATA_SOURCE: DataSource =
  import.meta.env.VITE_DATA_SOURCE === 'supabase' ? 'supabase' : 'mock'

export const isMockDataSource = DATA_SOURCE === 'mock'
