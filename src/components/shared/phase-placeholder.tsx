type PhasePlaceholderProps = {
  /** Fase em que esta tela ganha conteúdo (ver SPEC §10). */
  phase: string
}

export function PhasePlaceholder({ phase }: PhasePlaceholderProps) {
  return (
    <div className="mt-6 rounded-lg border border-dashed p-10 text-center">
      <p className="text-sm text-muted-foreground">
        Tela ainda vazia — o conteúdo entra na{' '}
        <strong className="font-medium text-foreground">{phase}</strong>.
      </p>
    </div>
  )
}
