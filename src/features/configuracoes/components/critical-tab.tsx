import { ShieldAlert } from 'lucide-react'

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'

/**
 * Billing, chaves e operações cross-conta — só Admin (PRD §4.5).
 * Na Fase 1 a aba existe para provar o recorte por papel; o conteúdo real
 * entra quando houver backend.
 */
export function CriticalTab() {
  return (
    <Card>
      <CardHeader>
        <div className="flex items-center gap-2">
          <ShieldAlert className="size-5 text-muted-foreground" aria-hidden="true" />
          <CardTitle>Configurações críticas</CardTitle>
        </div>
        <CardDescription>
          Visível apenas para o Admin (dono do software). Gestor e Corretor nem enxergam esta aba.
        </CardDescription>
      </CardHeader>
      <CardContent>
        <ul className="divide-y rounded-lg border text-sm">
          {[
            ['Billing e plano da conta', 'Fase 5'],
            ['Chaves de integração (n8n)', 'Fase 4'],
            ['Operações cross-conta', 'Fase 3 — via ferramenta protegida, nunca por RLS aberta'],
          ].map(([item, phase]) => (
            <li key={item} className="flex items-center justify-between gap-4 px-3 py-2.5">
              <span>{item}</span>
              <span className="text-xs text-muted-foreground">{phase}</span>
            </li>
          ))}
        </ul>

        <p className="mt-4 text-xs text-muted-foreground">
          Esconder a aba é UX. Quem garante que um Gestor não alcança estes dados é a RLS
          (SPEC §7), na Fase 3.
        </p>
      </CardContent>
    </Card>
  )
}
