/**
 * Latência simulada (SPEC §4) — faz os estados de loading do TanStack Query
 * aparecerem de verdade na Fase 1, como apareceriam com o Supabase na Fase 3.
 */
const READ_DELAY_MS = 180
const WRITE_DELAY_MS = 320

function sleep(ms: number): Promise<void> {
  return new Promise((resolve) => {
    setTimeout(resolve, ms)
  })
}

export async function simulateRead<T>(value: T): Promise<T> {
  await sleep(READ_DELAY_MS)
  return value
}

export async function simulateWrite<T>(value: T): Promise<T> {
  await sleep(WRITE_DELAY_MS)
  return value
}
