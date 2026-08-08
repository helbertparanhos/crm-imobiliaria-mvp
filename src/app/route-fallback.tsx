import { Loader2 } from 'lucide-react'

/**
 * Exibido enquanto o módulo de uma rota `lazy` é baixado. Sem isto o React
 * Router avisa que falta um `HydrateFallback` na carga inicial.
 */
export function RouteFallback() {
  return (
    <div className="flex min-h-svh items-center justify-center" role="status" aria-live="polite">
      <Loader2 className="size-6 animate-spin text-muted-foreground" aria-hidden="true" />
      <span className="sr-only">Carregando...</span>
    </div>
  )
}
