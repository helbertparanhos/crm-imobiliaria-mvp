/**
 * As etapas guardam um token de cor (`chart-1`, `destructive`...) em vez de um
 * hex, para acompanharem o tema claro/escuro.
 *
 * O Tailwind só inclui classes que aparecem literalmente no código — por isso
 * o mapa abaixo é explícito, e não `bg-${color}`.
 */
const DOT_CLASSES: Record<string, string> = {
  'chart-1': 'bg-chart-1',
  'chart-2': 'bg-chart-2',
  'chart-3': 'bg-chart-3',
  'chart-4': 'bg-chart-4',
  'chart-5': 'bg-chart-5',
  destructive: 'bg-destructive',
}

export function stageDotClass(color: string): string {
  return DOT_CLASSES[color] ?? 'bg-muted-foreground'
}

/** Valor CSS para o Recharts, que precisa de cor de verdade e não de classe. */
export function stageColorVar(color: string): string {
  return `var(--${color})`
}
